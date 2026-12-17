/* ================= Receipt scan: on-device OCR (Tesseract), nothing is uploaded ================= */
const OCR_DIR = 'ocr/';
let OCRW = null,
  OCRA = null,
  OCRP = null,
  OCRT = null;
function loadScript(src) {
  return new Promise((res, rej) => {
    const x = document.createElement('script');
    x.src = src;
    x.onload = res;
    x.onerror = () => {
      x.remove();
      rej(new Error('NA'));
    };
    document.head.appendChild(x);
  });
}
function simdOK() {
  try {
    return WebAssembly.validate(
      new Uint8Array([
        0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11
      ])
    );
  } catch (e) {
    return false;
  }
}
async function ocrWorker() {
  clearTimeout(OCRT);
  if (OCRW) return OCRW;
  if (!window.Tesseract) await loadScript(OCR_DIR + 'tesseract.min.js');
  const base = new URL(OCR_DIR, location.href).href;
  try {
    OCRW = await Tesseract.createWorker(['eng', 'ara'], 1, {
      workerPath: base + 'worker.min.js',
      corePath: base + (simdOK() ? 'tesseract-core-simd-lstm.wasm.js' : 'tesseract-core-lstm.wasm.js'),
      langPath: base + 'lang',
      gzip: !(location.protocol === 'file:' && window.AndroidBridge),
      workerBlobURL: location.protocol !== 'file:',
      logger: m => OCRP && OCRP(m),
      errorHandler: () => {}
    });
  } catch (e) {
    OCRW = null;
    throw new Error(
      location.protocol === 'file:' && !window.AndroidBridge ? 'NA' : String((e && e.message) || e || 'fail')
    );
  }
  try {
    await OCRW.setParameters({preserve_interword_spaces: '1', user_defined_dpi: '300'});
  } catch (e) {}
  return OCRW;
}
function ocrIdle() {
  clearTimeout(OCRT);
  OCRT = setTimeout(() => {
    if (OCRW) {
      OCRW.terminate();
      OCRW = null;
    }
    if (OCRA) {
      OCRA.terminate();
      OCRA = null;
    }
    if (OCRF) {
      OCRF.then(
        f => f.remove(),
        () => {}
      );
      OCRF = null;
    }
  }, 300000);
}
/* Android app: the reader runs in a frame served by the app at a secure internal address (file:// blocks its downloads) */
let OCRF = null,
  OCRFN = 0;
const OCRFQ = {};
function ocrFrameURL() {
  try {
    return (window.AndroidBridge && AndroidBridge.ocrUrl && AndroidBridge.ocrUrl()) || '';
  } catch (e) {
    return '';
  }
}
function ocrFrame() {
  if (OCRF) return OCRF;
  const u = ocrFrameURL(),
    org = new URL(u).origin;
  OCRF = new Promise((res, rej) => {
    const f = document.createElement('iframe');
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.style.cssText = 'position:fixed;width:1px;height:1px;border:0;left:-10px;top:-10px;opacity:0;pointer-events:none';
    const to = setTimeout(() => {
      OCRF = null;
      f.remove();
      rej(new Error('reader frame did not start'));
    }, 20000);
    const on = e => {
      const m = e.data;
      if (!m || m.pl !== 'ocr' || e.source !== f.contentWindow) return;
      if (m.ready) {
        clearTimeout(to);
        res(f);
      } else if (m.prog) {
        OCRP && OCRP(m.prog);
      } else if (m.id && OCRFQ[m.id]) {
        const q = OCRFQ[m.id];
        delete OCRFQ[m.id];
        m.error ? q[1](new Error(m.error)) : q[0]({text: m.text || '', conf: m.conf || 0, lines: m.lines || []});
      }
    };
    window.addEventListener('message', on);
    f.src = u;
    document.body.appendChild(f);
  });
  OCRF.catch(() => {});
  OCRF.org = org;
  return OCRF;
}
async function ocrRun(kind, c) {
  if (ocrFrameURL()) {
    const org = new URL(ocrFrameURL()).origin,
      f = await ocrFrame();
    const img = await new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('image'))), 'image/png'));
    return new Promise((res, rej) => {
      const id = ++OCRFN;
      OCRFQ[id] = [res, rej];
      setTimeout(() => {
        if (OCRFQ[id]) {
          delete OCRFQ[id];
          rej(new Error('timeout'));
        }
      }, 180000);
      f.contentWindow.postMessage({pl: 'ocr', id, kind, img}, org);
    });
  }
  if (kind === 'ara') {
    if (!OCRA) {
      const base = new URL(OCR_DIR, location.href).href;
      OCRA = await Tesseract.createWorker('ara', 1, {
        workerPath: base + 'worker.min.js',
        corePath: base + (simdOK() ? 'tesseract-core-simd-lstm.wasm.js' : 'tesseract-core-lstm.wasm.js'),
        langPath: base + 'lang',
        gzip: !(location.protocol === 'file:' && window.AndroidBridge),
        workerBlobURL: location.protocol !== 'file:',
        errorHandler: () => {}
      });
      await OCRA.setParameters({tessedit_pageseg_mode: '6'});
    }
    return ocrOut((await OCRA.recognize(c, {}, {text: true, blocks: true})).data);
  }
  return ocrOut((await (await ocrWorker()).recognize(c, {}, {text: true, blocks: true})).data);
}
function ocrOut(d) {
  const lines = [];
  (d.blocks || []).forEach(b =>
    (b.paragraphs || []).forEach(p =>
      (p.lines || []).forEach(l => lines.push({text: (l.text || '').trim(), conf: l.confidence || 0, bb: l.bbox}))
    )
  );
  return {text: d.text || '', conf: d.confidence || 0, lines};
}
async function rcImg(file) {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('image could not be opened'));
      i.src = url;
    });
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
/* the receipt paper = the largest bright area; returns its box in image pixels (null = use the whole photo) */
function rcPaper(img) {
  try {
    const W0 = img.naturalWidth || img.width,
      H0 = img.naturalHeight || img.height,
      k = 300 / Math.max(W0, H0),
      W = Math.max(1, Math.round(W0 * k)),
      H = Math.max(1, Math.round(H0 * k));
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d', {willReadFrequently: true});
    g.drawImage(img, 0, 0, W, H);
    const q = g.getImageData(0, 0, W, H).data,
      n = W * H,
      y = new Uint8Array(n),
      h = new Uint32Array(256);
    for (let i = 0; i < n; i++) {
      const v = ((q[i * 4] * 299 + q[i * 4 + 1] * 587 + q[i * 4 + 2] * 114) / 1000) | 0;
      y[i] = v;
      h[v]++;
    }
    let p = 255,
      acc = 0;
    while (p > 0 && (acc += h[p]) < n * 0.02) p--;
    const t = p - 30;
    const lab = new Int32Array(n),
      st = new Int32Array(n);
    let best = null,
      id = 0;
    for (let s0 = 0; s0 < n; s0++) {
      if (lab[s0] || y[s0] <= t) continue;
      id++;
      let sp = 0,
        cnt = 0;
      st[sp++] = s0;
      lab[s0] = id;
      while (sp) {
        const i = st[--sp],
          xx = i % W,
          yy = (i / W) | 0;
        cnt++;
        const nb = [xx > 0 ? i - 1 : -1, xx < W - 1 ? i + 1 : -1, yy > 0 ? i - W : -1, yy < H - 1 ? i + W : -1];
        for (const j of nb)
          if (j >= 0 && !lab[j] && y[j] > t) {
            lab[j] = id;
            st[sp++] = j;
          }
      }
      if (!best || cnt > best.cnt) best = {cnt, id};
    }
    if (!best) return null;
    /* a shadow over part of the paper: keep spreading from the bright part while the brightness changes smoothly */
    const m = new Uint8Array(n);
    let sp = 0;
    for (let i = 0; i < n; i++)
      if (lab[i] === best.id) {
        m[i] = 1;
        st[sp++] = i;
      }
    const fl = Math.max(70, t - 80);
    let cnt = 0,
      x0 = W,
      x1 = 0,
      y0 = H,
      y1 = 0;
    while (sp) {
      const i = st[--sp],
        xx = i % W,
        yy = (i / W) | 0;
      cnt++;
      if (xx < x0) x0 = xx;
      if (xx > x1) x1 = xx;
      if (yy < y0) y0 = yy;
      if (yy > y1) y1 = yy;
      const nb = [xx > 0 ? i - 1 : -1, xx < W - 1 ? i + 1 : -1, yy > 0 ? i - W : -1, yy < H - 1 ? i + W : -1];
      for (const j of nb)
        if (j >= 0 && !m[j] && y[j] > fl && Math.abs(y[j] - y[i]) <= 4) {
          m[j] = 1;
          st[sp++] = j;
        }
    }
    if (cnt < n * 0.06) return null;
    /* text and lines inside the paper are dark: fill the box from the paper's outline, not only its bright pixels */
    if ((x1 - x0) * (y1 - y0) > n * 0.97) return null;
    const px = W * 0.04,
      py = H * 0.04;
    const X0 = Math.max(0, x0 - px) / k,
      Y0 = Math.max(0, y0 - py) / k,
      X1 = Math.min(W, x1 + px) / k,
      Y1 = Math.min(H, y1 + py) / k;
    return {x: X0, y: Y0, w: X1 - X0, h: Y1 - Y0};
  } catch (e) {
    return null;
  }
}
/* crop to the paper, turn it (0/90/180/270° clockwise), scale and clean up for reading */
function rcCanvas(img, box, rot, ang) {
  const W0 = img.naturalWidth || img.width,
    H0 = img.naturalHeight || img.height;
  box = box || {x: 0, y: 0, w: W0, h: H0};
  const side = rot === 90 || rot === 270,
    bw = side ? box.h : box.w,
    bh = side ? box.w : box.h,
    long = Math.max(bw, bh),
    short = Math.min(bw, bh);
  let k = Math.min(1, 2400 / long);
  if (long * k < 1400) k = 1400 / long;
  if (short * k < 1000) k = Math.min(1000 / short, 3200 / long, 2.5);
  const c = document.createElement('canvas');
  c.width = Math.round(bw * k);
  c.height = Math.round(bh * k);
  const g = c.getContext('2d', {willReadFrequently: true});
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.translate(c.width / 2, c.height / 2);
  g.rotate(((rot + (ang || 0)) * Math.PI) / 180);
  g.drawImage(img, box.x, box.y, box.w, box.h, (-box.w * k) / 2, (-box.h * k) / 2, box.w * k, box.h * k);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height),
    q = d.data,
    h = new Uint32Array(256);
  for (let i = 0; i < q.length; i += 4) {
    const y = ((q[i] * 299 + q[i + 1] * 587 + q[i + 2] * 114) / 1000) | 0;
    q[i] = y;
    h[y]++;
  }
  const n = q.length / 4;
  let lo = 0,
    hi = 255,
    a = 0;
  while (lo < 255 && (a += h[lo]) < n * 0.01) lo++;
  a = 0;
  while (hi > 0 && (a += h[hi]) < n * 0.01) hi--;
  const sp = Math.max(1, hi - lo);
  for (let i = 0; i < q.length; i += 4) {
    let v = ((q[i] - lo) * 255) / sp;
    v = v < 0 ? 0 : v > 255 ? 255 : v;
    q[i] = q[i + 1] = q[i + 2] = v;
  }
  g.putImageData(d, 0, 0);
  return c;
}
/* binarize a canvas at small size: ink=1 where darker than the local mean */
function rcBin(c, maxS) {
  const k = Math.min(1, maxS / Math.max(c.width, c.height)),
    W = Math.max(8, Math.round(c.width * k)),
    H = Math.max(8, Math.round(c.height * k));
  const d = document.createElement('canvas');
  d.width = W;
  d.height = H;
  const g = d.getContext('2d', {willReadFrequently: true});
  g.drawImage(c, 0, 0, W, H);
  const q = g.getImageData(0, 0, W, H).data,
    n = W * H,
    y = new Float32Array(n);
  for (let i = 0; i < n; i++) y[i] = (q[i * 4] * 299 + q[i * 4 + 1] * 587 + q[i * 4 + 2] * 114) / 1000;
  const R = Math.max(4, Math.round(Math.max(W, H) / 50)),
    ii = new Float64Array((W + 1) * (H + 1));
  for (let yy = 0; yy < H; yy++) {
    let s = 0;
    for (let x = 0; x < W; x++) {
      s += y[yy * W + x];
      ii[(yy + 1) * (W + 1) + x + 1] = ii[yy * (W + 1) + x + 1] + s;
    }
  }
  const b = new Uint8Array(n);
  let ink = 0;
  for (let yy = 0; yy < H; yy++) {
    const ya = Math.max(0, yy - R),
      yb = Math.min(H, yy + R + 1);
    for (let x = 0; x < W; x++) {
      const xa = Math.max(0, x - R),
        xb = Math.min(W, x + R + 1);
      const m =
        (ii[yb * (W + 1) + xb] - ii[ya * (W + 1) + xb] - ii[yb * (W + 1) + xa] + ii[ya * (W + 1) + xa]) /
        ((xb - xa) * (yb - ya));
      const v = y[yy * W + x];
      if (v < m * 0.8 && v < m - 15) {
        b[yy * W + x] = 1;
        ink++;
      }
    }
  }
  /* keep only glyph-sized blobs: paper edges, shadows, rules and photo background are not text */
  const lab = new Int32Array(n),
    st = new Int32Array(n),
    keep = new Uint8Array(n);
  ink = 0;
  let id = 0;
  const px = [];
  for (let s0 = 0; s0 < n; s0++) {
    if (!b[s0] || lab[s0]) continue;
    id++;
    let sp = 0,
      x0 = W,
      x1 = 0,
      y0 = H,
      y1 = 0;
    px.length = 0;
    st[sp++] = s0;
    lab[s0] = id;
    while (sp) {
      const i = st[--sp],
        xx = i % W,
        yy = (i / W) | 0;
      px.push(i);
      if (xx < x0) x0 = xx;
      if (xx > x1) x1 = xx;
      if (yy < y0) y0 = yy;
      if (yy > y1) y1 = yy;
      if (xx > 0 && b[i - 1] && !lab[i - 1]) {
        lab[i - 1] = id;
        st[sp++] = i - 1;
      }
      if (xx < W - 1 && b[i + 1] && !lab[i + 1]) {
        lab[i + 1] = id;
        st[sp++] = i + 1;
      }
      if (yy > 0 && b[i - W] && !lab[i - W]) {
        lab[i - W] = id;
        st[sp++] = i - W;
      }
      if (yy < H - 1 && b[i + W] && !lab[i + W]) {
        lab[i + W] = id;
        st[sp++] = i + W;
      }
    }
    const bw = x1 - x0 + 1,
      bh = y1 - y0 + 1;
    if (
      px.length >= 3 &&
      bh <= H * 0.06 &&
      bh >= 2 &&
      bw <= W * 0.25 &&
      x0 > 0 &&
      y0 > 0 &&
      x1 < W - 1 &&
      y1 < H - 1 &&
      !(bw > bh * 8)
    ) {
      for (const i of px) keep[i] = 1;
      ink += px.length;
    }
  }
  return {W, H, b: keep, k, ink};
}
/* text lines make the row profile spiky: the angle with the spikiest profile is the right one */
function rcProfVar(P, a) {
  const {W, H, b} = P,
    ca = Math.cos(a),
    sa = Math.sin(a),
    off = W * Math.abs(sa) + 2,
    N = Math.ceil(H * ca + W * Math.abs(sa)) + 4,
    h = new Float64Array(N);
  for (let y = 0; y < H; y += 1)
    for (let x = 0; x < W; x++)
      if (b[y * W + x]) {
        const v = y * ca - x * sa + off;
        h[v | 0]++;
      }
  let s = 0,
    s2 = 0;
  for (let i = 0; i < N; i++) {
    s += h[i];
    s2 += h[i] * h[i];
  }
  return s ? s2 / s : 0;
}
function rcSkew(P) {
  let best = 0,
    bv = -1;
  for (let a = -12; a <= 12; a += 0.75) {
    const v = rcProfVar(P, (a * Math.PI) / 180);
    if (v > bv) {
      bv = v;
      best = a;
    }
  }
  let b2 = best;
  for (let a = best - 0.75; a <= best + 0.75; a += 0.15) {
    const v = rcProfVar(P, (a * Math.PI) / 180);
    if (v > bv) {
      bv = v;
      b2 = a;
    }
  }
  return b2;
}
/* upright text: capitals, digits and tall letters stick up out of each line much more than letters hang below it */
function rcUpright(P) {
  const {W, H, b} = P,
    r = new Float64Array(H);
  for (let y = 0; y < H; y++) {
    let s = 0;
    for (let x = 0; x < W; x++) s += b[y * W + x];
    r[y] = s;
  }
  const mx = Math.max(...r);
  if (!mx) return 0;
  let up = 0,
    dn = 0,
    lines = 0;
  let y = 0;
  while (y < H) {
    if (r[y] < mx * 0.04) {
      y++;
      continue;
    }
    let y0 = y;
    while (y < H && r[y] >= mx * 0.04) y++;
    const y1 = y - 1;
    if (y1 - y0 < 4) continue;
    let lm = 0,
      pk = y0;
    for (let k = y0; k <= y1; k++)
      if (r[k] > lm) {
        lm = r[k];
        pk = k;
      }
    let ct = pk,
      cb = pk;
    while (ct > y0 && r[ct - 1] >= lm * 0.45) ct--;
    while (cb < y1 && r[cb + 1] >= lm * 0.45) cb++;
    let a = 0,
      d = 0;
    for (let k = y0; k < ct; k++) a += r[k];
    for (let k = cb + 1; k <= y1; k++) d += r[k];
    const tot = a + d;
    if (tot < 4) continue;
    up += a;
    dn += d;
    lines++;
  }
  return lines ? (up - dn) / Math.max(1, up + dn) : 0;
}
/* the paper, drawn small and turned, for the quick checks below */
function rcSmall(img, box, rot, max) {
  const W0 = img.naturalWidth || img.videoWidth || img.width,
    H0 = img.naturalHeight || img.videoHeight || img.height;
  box = box || {x: 0, y: 0, w: W0, h: H0};
  const side = rot % 180 !== 0,
    bw = side ? box.h : box.w,
    bh = side ? box.w : box.h,
    k = Math.min(1, max / Math.max(bw, bh));
  const c = document.createElement('canvas');
  c.width = Math.max(8, Math.round(bw * k));
  c.height = Math.max(8, Math.round(bh * k));
  const g = c.getContext('2d');
  g.translate(c.width / 2, c.height / 2);
  g.rotate((rot * Math.PI) / 180);
  g.drawImage(img, box.x, box.y, box.w, box.h, (-box.w * k) / 2, (-box.h * k) / 2, box.w * k, box.h * k);
  return c;
}
const rcFlip = P => ({...P, b: P.b.slice().reverse()});
/* which way up? 1) text lines run along the axis with the spikiest line profile; 2) letters stick up from their line (when the shape is clear);
   3) otherwise read a thin strip both ways and keep the surer reading. Also measures the small tilt to straighten. */
async function rcOrient(img, box) {
  const W0 = img.naturalWidth || img.width,
    H0 = img.naturalHeight || img.height,
    bw = box ? box.w : W0,
    bh = box ? box.h : H0;
  const bin = rot => rcBin(rcCanvas(img, box, rot), 700);
  let ax, P;
  if (bw > bh * 1.5) ax = 90;
  else if (bh > bw * 1.5) ax = 0;
  else {
    const P0 = bin(0),
      P9 = bin(90),
      v = P => {
        const a = rcSkew(P);
        return rcProfVar(P, (a * Math.PI) / 180) / Math.max(1e-9, P.ink / P.H);
      };
    ax = v(P0) >= v(P9) ? 0 : 90;
    P = ax ? P9 : P0;
  }
  P = P || bin(ax);
  const sk = P.ink >= 200 ? rcSkew(P) : 0;
  const ang = window.RC_NOSKEW ? 0 : Math.abs(sk) >= 1 ? -sk : 0;
  const strip = (rot, an) => {
    const c = rcCanvas(img, box, rot, an);
    const h = Math.round(c.height * 0.16),
      d = document.createElement('canvas');
    d.width = c.width;
    d.height = h;
    d.getContext('2d').drawImage(c, 0, Math.round(c.height * 0.4), c.width, h, 0, 0, c.width, h);
    return ocrRun('main', d);
  };
  try {
    const a = await strip(ax, ang),
      b = await strip(ax + 180, ang);
    const rot = a.conf >= b.conf ? ax : ax + 180;
    let use = ang;
    /* straightening helps most photos, but not all: keep it only if that strip reads better */
    if (ang) {
      const z = await strip(rot, 0);
      if (z.conf > Math.max(a.conf, b.conf)) use = 0;
    }
    return {rot, ang: use, how: Math.abs(a.conf - b.conf) < 4 ? 'close' : 'strip'};
  } catch (e) {
    return {rot: ax, ang, how: 'none'};
  }
}
/* how sharp a picture is (blur makes the reader guess): variance of the edges */
function rcSharp(src, max) {
  const c = rcSmall(src, null, 0, max || 480),
    W = c.width,
    H = c.height,
    q = c.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, W, H).data,
    y = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) y[i] = (q[i * 4] * 299 + q[i * 4 + 1] * 587 + q[i * 4 + 2] * 114) / 1000;
  let s = 0,
    s2 = 0,
    n = 0;
  for (let yy = 1; yy < H - 1; yy++)
    for (let x = 1; x < W - 1; x++) {
      const i = yy * W + x,
        v = 4 * y[i] - y[i - 1] - y[i + 1] - y[i - W] - y[i + W];
      s += v;
      s2 += v * v;
      n++;
    }
  return n ? s2 / n - (s / n) ** 2 : 0;
}

/* ---- v4.0 scanner: one photo ---- */
const RC_STEPS = {
  'loading tesseract core': [0, 0.15],
  'initializing tesseract': [0.15, 0.2],
  'loading language traineddata': [0.2, 0.45],
  'initializing api': [0.45, 0.5],
  'recognizing text': [0.5, 1]
};
/* numbers on one receipt line, the way the total reader sees them */
function rcLineNums(l, cur) {
  l = rcDig(l).replace(/[‎‏‪-‮⁦-⁩]/g, '');
  const g = l
    .replace(/\b\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}:\d{2}(:\d{2})?\b/g, ' ')
    .replace(/(\d{4,})(?=,\d{3}(?!\d))/g, x => (x.startsWith('100') ? x.slice(3) : x.slice(-3)));
  return (g.match(RC_NUM) || []).map(t => rcNum(t, cur)).filter(v => v > 0 && v < 1e10);
}
const rcLbl = l =>
  arNorm(rcDig(l))
    .replace(/[^\p{L}]/gu, '')
    .slice(0, 24);
const rcSimS = (a, b) => {
  if (!a || !b) return 0;
  const m = Math.max(a.length, b.length);
  return 1 - levD(a, b) / m;
};
/* the shop's key: its phone number (best), else its name as read */
function rcShopKey(r) {
  const tl = telLearn(r.phone);
  if (tl) return tl.k;
  if (r.phone) return 'tel:' + r.phone;
  const mk = arNorm(r.merchantRaw || r.merchant || '')
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .trim();
  return mk.length >= 3 ? mk : '';
}
function rcTplOf(r) {
  const T = S.settings.rcptTpl || {};
  const k = rcShopKey(r);
  if (k && T[k]) return {k, ...T[k]};
  const mk = arNorm(r.merchantRaw || r.merchant || '')
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .trim();
  if (mk.length >= 5)
    for (const key of Object.keys(T))
      if (!key.startsWith('tel:') && Math.abs(key.length - mk.length) <= 2 && levD(key, mk) <= (mk.length >= 8 ? 2 : 1))
        return {k: key, ...T[key]};
  return null;
}
/* 2. a known shop: read the total from the line it was on last time, and its receipt number by its pattern */
function rcTplApply(r, lines, tp) {
  if (!tp) return;
  r.tpl = tp.k;
  const txt = (lines || []).map(l => l.text);
  const cur = r.cur || tp.cur || '';
  if (tp.tot && tp.tot.length) {
    let hit = null;
    txt.forEach((l, i) => {
      const lb = rcLbl(l);
      if (lb.length < 3) return;
      for (const t of tp.tot) {
        if (rcSimS(lb, t) >= 0.8 || (t.length >= 5 && lb.includes(t))) {
          const ns = rcLineNums(l, cur).filter(v => v >= 250 || cur === 'USD' || cur === 'EUR');
          const v = ns.length ? Math.max(...ns) : 0;
          if (v) hit = {v, i};
          break;
        }
      }
    });
    if (hit && hit.v !== r.amount) {
      r.amount0 = r.amount;
      r.amount = cur === 'IQD' || !cur ? Math.round(hit.v) : hit.v;
      r.tplAmt = 1;
    }
  }
  if (tp.no && tp.no.len >= 5) {
    const all = rcDig(txt.join(' ')).replace(/[‎‏]/g, '').replace(/\s+/g, '');
    const re = new RegExp(
      '(?<![A-Z0-9])' + (tp.no.pre || '') + '[0-9OoIlSB]{' + (tp.no.len - (tp.no.pre || '').length) + '}(?![0-9])'
    );
    const m = all.match(re);
    if (m) {
      const no =
        (tp.no.pre || '') +
        m[0]
          .slice((tp.no.pre || '').length)
          .replace(/[Oo]/g, '0')
          .replace(/[Il]/g, '1')
          .replace(/S/g, '5')
          .replace(/B/g, '8');
      r.no = no;
    }
  }
  if (!r.cur && tp.cur) r.cur = tp.cur;
}
async function scanOne(file, prog) {
  prog = prog || (() => {});
  const t0 = Date.now();
  OCRP = m => {
    const s = RC_STEPS[m.status];
    if (s)
      prog(s[0] + (s[1] - s[0]) * (m.progress || 0), m.status === 'recognizing text' ? T('scanRead') : T('scanLoad'));
  };
  prog(0.02, T('scanLoad'));
  const img = await rcImg(file),
    box = rcPaper(img);
  if (!ocrFrameURL()) await ocrWorker();
  /* 5. which way up, and how tilted: decided before the long read, so it reads once */
  prog(0.08, T('scanTurn'));
  let ori;
  try {
    ori = await rcOrient(img, box);
  } catch (e) {
    ori = {rot: box && box.w > box.h * 1.5 ? 90 : 0, ang: 0, how: 'none'};
  }
  const ang = ori.ang || 0;
  let rot = ori.rot,
    c = rcCanvas(img, box, rot, ang),
    o = await ocrRun('main', c);
  if (o.conf < (ori.how === 'strip' ? 45 : 60)) {
    prog(0.5, T('scanRead'));
    const r2 = (rot + 180) % 360,
      c2 = rcCanvas(img, box, r2, ang),
      o2 = await ocrRun('main', c2);
    if (o2.conf > o.conf + 5) {
      o = o2;
      c = c2;
      rot = r2;
    }
  }
  let r = parseReceipt(o.text, o.lines);
  let lines = o.lines;
  if (!(r.amount > 0) || !guessCat('exp', r)) {
    prog(0.9, T('scanRead'));
    try {
      const o2 = await ocrRun('ara', c),
        t2 = o2.text;
      const r2 = parseReceipt(t2, o2.lines);
      r = {
        ...r,
        amount: r.amount > 0 ? r.amount : r2.amount,
        cur: r.cur || r2.cur,
        date: r.date || r2.date,
        merchant: r2.merchant || r.merchant,
        phone: r.phone || r2.phone,
        sub: r.sub || r2.sub,
        text: (o.text || '') + '\n' + t2
      };
      if (!(o.lines || []).length) lines = o2.lines;
    } catch (e) {}
  }
  r.dateSrc = r.date ? 'text' : '';
  r.merchantRaw = r.merchant;
  /* a shop you saved before: its name, its template */
  const lp = telLearn(r.phone);
  if (lp && lp.name) r.merchant = lp.name;
  else {
    const mk = arNorm(r.merchant || '')
      .replace(/[^\p{L}\p{N} ]/gu, '')
      .trim();
    const lm = (S.settings.rcptLearn || {})[mk];
    if (lm && lm.name) r.merchant = lm.name;
  }
  const tp = rcTplOf(r);
  rcTplApply(r, lines, tp);
  /* the Arabic-digit date: also read when the text already gave the date, so the glyphs can be learned from it */
  const d = adReadDate(c, o.lines, tp);
  if (d) {
    r.adG = d.g;
    r.adY = d.y;
    if (!r.date && d.date) {
      r.date = d.date;
      r.dateGuess = 1;
      r.dateSrc = 'glyph';
      r.dateCost = d.cost;
    }
  }
  r.t1 = o.text;
  r.no = r.no || rcptNo(r.text);
  r.conf = Math.round(o.conf);
  r.how = ori.how;
  r.rot = rot;
  r.ms = Date.now() - t0;
  r.view = rcViewOf(c, lines);
  return r;
}
/* the photo as read (turned and cleaned), small enough to keep while you check it */
function rcViewOf(c, lines) {
  const k = Math.min(1, 1100 / Math.max(c.width, c.height)),
    d = document.createElement('canvas');
  d.width = Math.round(c.width * k);
  d.height = Math.round(c.height * k);
  d.getContext('2d').drawImage(c, 0, 0, d.width, d.height);
  return {
    src: d.toDataURL('image/jpeg', 0.72),
    W: c.width,
    H: c.height,
    lines: (lines || []).filter(l => l.bb && l.text && l.text.trim()).map(l => ({text: l.text.trim(), bb: l.bb}))
  };
}
/* 3 + 6. several photos: the same receipt (vote) or parts of a long one (joined in order) */
async function scanFiles(files, mode, prog) {
  prog = prog || (() => {});
  const rs = [];
  const n = files.length;
  try {
    for (let i = 0; i < n; i++) {
      const p = (x, m) => prog((i + x) / n, m + (n > 1 ? ` · ${i + 1}/${n}` : ''));
      rs.push(await scanOne(files[i], p));
    }
  } finally {
    OCRP = null;
    ocrIdle();
  }
  let r = n === 1 ? rs[0] : mode === 'parts' ? rcJoin(rs) : rcVote(rs);
  r.shots = mode === 'parts' ? 1 : n;
  r.parts = mode === 'parts' ? n : 1;
  r.ms = rs.reduce((a, x) => a + x.ms, 0);
  r.views = rs.map(x => x.view);
  /* iPhone: Apple's own reader fills what this one missed (total, date, shop) */
  if (window.AndroidBridge && AndroidBridge.ocrNative && (!(r.amount > 0) || !r.date)) {
    try {
      const txt = await nativeOcr(files[0]);
      if (txt) {
        const v = parseReceipt(txt, []);
        if (!(r.amount > 0) && v.amount > 0) {
          r.amount = v.amount;
          r.cur = r.cur || v.cur;
          r.amtSrc = 'vision';
        }
        if (!r.date && v.date) {
          r.date = v.date;
          r.dateSrc = 'vision';
        }
        if (!r.merchant && v.merchant) r.merchant = v.merchant;
        r.vision = 1;
      }
    } catch (e) {
      logErr('vision', e);
    }
  }
  return r;
}
function nativeOcr(file) {
  return new Promise(res => {
    const id = 'o' + Date.now();
    const done = t => {
      clearTimeout(tm);
      if (window.__ocrCb) delete window.__ocrCb[id];
      res(t || '');
    };
    const tm = setTimeout(() => done(''), 15000);
    window.__ocrCb = window.__ocrCb || {};
    window.__ocrCb[id] = done;
    window.onNativeOcr =
      window.onNativeOcr ||
      ((i, t) => {
        const f = window.__ocrCb && window.__ocrCb[i];
        if (f) f(t);
      });
    const fr = new FileReader();
    fr.onload = () => {
      try {
        AndroidBridge.ocrNative(id, String(fr.result).split(',')[1] || '');
      } catch (e) {
        done('');
      }
    };
    fr.onerror = () => done('');
    fr.readAsDataURL(file);
  });
}
function rcVote(rs) {
  const pick = (f, ok) => {
    const w = {};
    rs.forEach(r => {
      const v = r[f];
      if (ok(v)) w[v] = (w[v] || 0) + 1 + r.conf / 200;
    });
    const ks = Object.keys(w);
    if (!ks.length) return [null, 0];
    const k = ks.sort((a, b) => w[b] - w[a])[0];
    return [k, rs.filter(r => String(r[f]) === k).length];
  };
  const best = rs.slice().sort((a, b) => b.conf - a.conf)[0];
  const r = {...best};
  const [a, an] = pick('amount', v => v > 0);
  if (a != null) r.amount = +a;
  const [d, dn] = pick('date', v => !!v);
  if (d) {
    r.date = d;
    const src = rs.find(x => x.date === d);
    r.dateGuess = src.dateGuess;
    r.dateSrc = src.dateSrc;
    r.dateCost = src.dateCost;
  }
  const [no] = pick('no', v => !!v);
  if (no) r.no = no;
  r.phone = r.phone || (rs.find(x => x.phone) || {}).phone || '';
  if (!r.merchant) {
    const m = rs.find(x => x.merchant) || {};
    r.merchant = m.merchant || '';
    r.merchantRaw = m.merchantRaw || '';
  }
  if (!r.adG) {
    const g = rs.find(x => x.adG);
    if (g) {
      r.adG = g.adG;
      r.adY = g.adY;
    }
  }
  /* items: the photo whose lines add up to the agreed total */
  const its = rs
    .map(x => ({x, it: parseItems(x.t1 || x.text, r.amount, x.sub)}))
    .sort((p, q) => {
      const s = o =>
        o.it.filter(i => !i.chk).length +
        (Math.abs(o.it.reduce((a, i) => a + i.total, 0) - r.amount) <= Math.max(1, r.amount * 0.003) ? 50 : 0);
      return s(q) - s(p);
    })[0];
  r.bi = rs.indexOf(best);
  r.t1 = its.x.t1;
  r.text = its.x.text;
  r.sub = its.x.sub;
  r.agree = {amt: [an, rs.length], date: [dn, rs.length]};
  return r;
}
/* the parts overlap a little: drop the lines that the next photo repeats */
function rcJoin(rs) {
  const L = rs.map(r =>
    (r.t1 || r.text)
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean)
  );
  let out = L[0].slice();
  /* a line is known by its line total (the words may come out in another order on the other photo); allow a misread digit and a skipped line */
  const key = l => {
    const v = rcLineNums(l, '').filter(x => x >= 100);
    return v.length ? String(Math.round(Math.max(...v))) : '';
  };
  const same = (x, y) => x === y || (x.length >= 3 && y.length >= 3 && levD(x, y) <= 1);
  for (let p = 1; p < L.length; p++) {
    const B = L[p];
    const SA = [],
      SB = [];
    for (let i = Math.max(0, out.length - 20); i < out.length; i++) {
      const k = key(out[i]);
      if (k) SA.push([i, k]);
    }
    for (let j = 0; j < Math.min(20, B.length); j++) {
      const k = key(B[j]);
      if (k) SB.push([j, k]);
    }
    let best = null;
    for (let i = 0; i < SA.length; i++)
      for (let j = 0; j < SB.length; j++) {
        if (!same(SA[i][1], SB[j][1])) continue;
        let n = 1,
          x = i,
          y = j;
        while (true) {
          let st = null;
          for (const [dx, dy] of [
            [1, 1],
            [1, 2],
            [2, 1],
            [2, 2]
          ])
            if (x + dx < SA.length && y + dy < SB.length && same(SA[x + dx][1], SB[y + dy][1])) {
              st = [dx, dy];
              break;
            }
          if (!st) break;
          x += st[0];
          y += st[1];
          n++;
        }
        /* the run must reach the end of the first photo's lines (the overlap is at its bottom) */
        if (SA.length - 1 - x <= 2 && (!best || n > best.n)) best = {i, j, n};
      }
    out = best && best.n >= 2 ? out.slice(0, SA[best.i][0]).concat(B.slice(SB[best.j][0])) : out.concat(B);
  }
  const text = out.join('\n');
  const lines = rs.flatMap(r => r.view.lines);
  const r = parseReceipt(text, lines);
  const f = rs[0];
  r.date = f.date || rs.map(x => x.date).find(Boolean) || r.date;
  const ds = rs.find(x => x.date === r.date) || f;
  r.dateGuess = ds.dateGuess;
  r.dateSrc = ds.dateSrc || (r.date ? 'text' : '');
  r.dateCost = ds.dateCost;
  r.merchant = f.merchant || r.merchant;
  r.merchantRaw = f.merchantRaw || r.merchant;
  r.phone = rs.map(x => x.phone).find(Boolean) || r.phone;
  r.adG = f.adG;
  r.adY = f.adY;
  rcTplApply(r, lines, rcTplOf(r));
  r.no =
    rs
      .map(x => x.no)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)[0] || rcptNo(text);
  r.t1 = text;
  r.conf = Math.round(rs.reduce((a, x) => a + x.conf, 0) / rs.length);
  r.how = f.how;
  return r;
}

/* ---- 1. learning from what you save ---- */
function rcLearn(sc, o, type) {
  if (!sc || type === 'tr') return;
  const st = S.settings;
  /* date glyphs: labelled by the date you saved, when that label can be trusted */
  if (sc.adG && sc.adG.length === 8 && o.date) {
    const fromText = sc.dateSrc === 'text' && sc.date === o.date,
      fixed = sc.dateSrc === 'glyph' && sc.date !== o.date,
      kept = sc.dateSrc === 'glyph' && sc.date === o.date && sc.dateCost < 0.9,
      typed = !sc.date && o.date !== sc.d0;
    if (fromText || fixed || kept || typed) {
      const ds = o.date.replace(/-/g, '');
      st.adUser = (st.adUser || []).concat(sc.adG.map((f, i) => ds[i] + f)).slice(-800);
      ADS = null;
      sc.learnedDate = 1;
    }
  }
  /* the shop's template */
  const key = rcShopKey(sc);
  if (key) {
    const TT = (st.rcptTpl = st.rcptTpl || {});
    const tp = TT[key] || {n: 0};
    const cur = o.cur;
    const ls = (sc.views || []).flatMap(v => v.lines);
    let li = sc.fixAmt != null ? sc.fixAmt : -1;
    if (li < 0)
      ls.forEach((l, i) => {
        if (rcLineNums(l.text, cur).some(v => Math.abs(v - o.amount) < 0.005) && rcLbl(l.text).length >= 3) li = i;
      });
    if (li >= 0 && ls[li]) {
      const lb = rcLbl(ls[li].text);
      if (lb.length >= 3 && !/فر|sub/.test(lb)) {
        tp.tot = [lb, ...(tp.tot || []).filter(x => x !== lb)].slice(0, 3);
      }
    }
    if (sc.no && /^[A-Z]{0,4}\d{5,}$/.test(sc.no)) tp.no = {pre: sc.no.match(/^[A-Z]*/)[0], len: sc.no.length};
    if (sc.adY && sc.learnedDate) tp.dy = sc.adY;
    tp.cur = cur;
    tp.n = (tp.n || 0) + 1;
    tp.d = todayS();
    delete TT[key];
    TT[key] = tp;
    const ks = Object.keys(TT);
    if (ks.length > 200) delete TT[ks[0]];
  }
  /* item names you corrected */
  (sc.items || []).forEach(i => {
    if (i.raw && i.name && i.name !== '…' && NK(i.raw) !== NK(i.name) && NK(i.raw).length >= 3) {
      const A = (S.itAlias = S.itAlias || {});
      A[NK(i.raw)] = i.name;
      const ks = Object.keys(A);
      if (ks.length > 600) delete A[ks[0]];
    }
  });
  /* 11. how well the scanner did, for the accuracy page (numbers only, no text or photos) */
  const eq = (a, b) => (a ? (a === b ? 1 : 0) : -1);
  const g = sc.cat;
  st.scanLog = (st.scanLog || [])
    .concat([
      {
        d: todayS(),
        ms: sc.ms || 0,
        sh: sc.shots || 1,
        pt: sc.parts || 1,
        how: sc.how || '',
        cam: sc.cam ? 1 : 0,
        tpl: sc.tpl ? 1 : 0,
        a: sc.amount > 0 ? (Math.abs(sc.amount - o.amount) < 0.005 ? 1 : 0) : -1,
        dt: eq(sc.date, o.date),
        dg: sc.dateSrc === 'glyph' ? 1 : 0,
        m: sc.merchant ? (NK(sc.merchant) === NK(o.note) ? 1 : 0) : -1,
        c: g ? (g === o.catId ? 1 : 0) : -1,
        it: (sc.items || []).filter(i => !i.off).length,
        ik: (sc.items || []).filter(i => !i.off && !i.chk).length
      }
    ])
    .slice(-300);
}
/* items named the way you named them before */
const itAlias = items => {
  const A = S.itAlias || {};
  items.forEach(i => {
    i.raw = i.name;
    const a = A[NK(i.name)];
    if (a) i.name = a;
  });
  return items;
};
/* 12. start the reader while you fill the form, so the scan does not wait for it */
function ocrWarm() {
  if (OCRW || !S.settings.scanUsed) return;
  setTimeout(() => {
    try {
      if (ocrFrameURL())
        ocrFrame().then(
          f => f.contentWindow.postMessage({pl: 'ocr', warm: 1}, new URL(ocrFrameURL()).origin),
          () => {}
        );
      else
        ocrWorker().then(
          () => ocrIdle(),
          () => {}
        );
    } catch (e) {}
  }, 700);
}

/* ---- 4. live camera with a guide: finds the paper, warns about darkness, shadow, tilt and shake, then takes the sharpest of a quick burst ---- */
const camOK = () =>
  !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) &&
  S.settings.cam !== false &&
  (window.isSecureContext || location.protocol === 'file:');
let CAM = null;
function camClose() {
  if (!CAM) return;
  const c = CAM;
  CAM = null;
  clearInterval(c.iv);
  try {
    c.stream.getTracks().forEach(t => t.stop());
  } catch (e) {}
  c.el.remove();
  document.removeEventListener('visibilitychange', c.vis);
  c.done && c.done(c.result || {files: []});
}
/* what the camera sees: the paper's box, light, shadow, straightness and sharpness, on a small copy of the frame */
function camLook(v) {
  const W = 240,
    H = Math.round((W * v.videoHeight) / v.videoWidth) || 320,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d', {willReadFrequently: true});
  g.drawImage(v, 0, 0, W, H);
  const box = rcPaper(c);
  const q = g.getImageData(0, 0, W, H).data;
  const y = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) y[i] = (q[i * 4] * 299 + q[i * 4 + 1] * 587 + q[i * 4 + 2] * 114) / 1000;
  const out = {box, W, H};
  if (!box) {
    out.hint = 'camFind';
    return out;
  }
  const bx = Math.max(0, box.x | 0),
    by = Math.max(0, box.y | 0),
    bw = Math.min(W - bx, box.w | 0),
    bh = Math.min(H - by, box.h | 0);
  out.area = (bw * bh) / (W * H);
  /* brightness of the paper in 4x4 blocks: the 80th percentile of each block is the paper, not the ink */
  const ix = bx + bw * 0.12,
    iy = by + bh * 0.12,
    iw = bw * 0.76,
    ih = bh * 0.76;
  const bl = [];
  for (let r = 0; r < 4; r++)
    for (let k = 0; k < 4; k++) {
      const a = [];
      for (let yy = (iy + (r * ih) / 4) | 0; yy < ((iy + ((r + 1) * ih) / 4) | 0); yy += 2)
        for (let x = (ix + (k * iw) / 4) | 0; x < ((ix + ((k + 1) * iw) / 4) | 0); x += 2) a.push(y[yy * W + x]);
      a.sort((p, s) => p - s);
      if (a.length) bl.push(a[(a.length * 0.9) | 0]);
    }
  const mx = Math.max(...bl),
    mn = Math.min(...bl);
  out.light = mx;
  out.shadow = mx > 0 ? (mx - mn) / mx : 0;
  /* how much of the box is paper: a tilted or skewed receipt fills its box badly */
  let paper = 0,
    n = 0;
  const t = mx * 0.72;
  for (let yy = by; yy < by + bh; yy += 2)
    for (let x = bx; x < bx + bw; x += 2) {
      n++;
      if (y[yy * W + x] > t * 0.85) paper++;
    }
  out.fill = n ? paper / n : 0;
  let s = 0,
    s2 = 0,
    m = 0;
  for (let yy = by + 1; yy < by + bh - 1; yy++)
    for (let x = bx + 1; x < bx + bw - 1; x++) {
      const i = yy * W + x,
        e = 4 * y[i] - y[i - 1] - y[i + 1] - y[i - W] - y[i + W];
      s += e;
      s2 += e * e;
      m++;
    }
  out.sharp = m ? s2 / m - (s / m) ** 2 : 0;
  out.hint =
    out.area < 0.2
      ? 'camCloser'
      : out.light < 95
        ? 'camDark'
        : out.shadow > 0.42
          ? 'camShadow'
          : out.fill < 0.6
            ? 'camStraight'
            : '';
  out.soft = out.hint === 'camShadow' || out.hint === 'camStraight';
  return out;
}
/* opens the camera; resolves with {files, mode} — or {gallery:true} to pick photos instead */
/* a real photo (full sensor, no video smoothing) beats a video frame: used when it is bigger and at least as sharp */
async function camStill(tr, best) {
  try {
    if (!window.ImageCapture || !tr || tr.readyState !== 'live') return null;
    const ic = new ImageCapture(tr);
    const b = await Promise.race([ic.takePhoto(), new Promise((_, j) => setTimeout(() => j('t'), 3500))]);
    if (!b || b.size < 50000) return null;
    const bm = await createImageBitmap(b);
    const W = bm.width,
      H = bm.height;
    if (W * H < best.c.width * best.c.height * 1.3) {
      bm.close && bm.close();
      return null;
    }
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    c.getContext('2d').drawImage(bm, 0, 0);
    bm.close && bm.close();
    const sh = rcSharp(c, 520);
    if (sh < best.s * 0.8) return null;
    return b.type === 'image/jpeg' ? b : await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
  } catch (e) {
    return null;
  }
}
function camOpen() {
  return new Promise(async done => {
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {facingMode: {ideal: 'environment'}, width: {ideal: 3840}, height: {ideal: 2880}}
      });
    } catch (e) {
      done({fail: String((e && e.name) || e)});
      return;
    }
    const el = document.createElement('div');
    el.className = 'cam';
    el.innerHTML = `<video playsinline muted autoplay></video><canvas class="camov"></canvas>
   <div class="camtop"><button class="iconbtn" data-camx aria-label="✕">✕</button><div class="seg camseg"><button class="on" data-cm="shots">${T('camSame')}</button><button data-cm="parts">${T('camParts')}</button></div><button class="iconbtn" data-camt hidden aria-label="🔦">🔦</button></div>
   <div class="camhint" aria-live="polite"></div>
   <div class="cambar"><button class="btn ghost sm" data-camg>${T('camGal')}</button><button class="camshut" data-cams aria-label="${T('camShot')}"><i></i></button><button class="btn sm" data-camd disabled>${T('camDone')} <b data-camn>0</b></button></div>
   <div class="camauto"><label><input type="checkbox" data-cama ${S.settings.camAuto !== false ? 'checked' : ''}> ${T('camAuto')}</label></div>`;
    document.body.appendChild(el);
    const v = el.querySelector('video'),
      ov = el.querySelector('.camov'),
      hint = el.querySelector('.camhint');
    v.srcObject = stream;
    try {
      await v.play();
    } catch (e) {}
    CAM = {
      el,
      stream,
      done,
      files: [],
      mode: 'shots',
      vis: () => {
        if (document.hidden) camClose();
      }
    };
    document.addEventListener('visibilitychange', CAM.vis);
    const tr = stream.getVideoTracks()[0];
    let torch = false;
    try {
      const cp = tr.getCapabilities && tr.getCapabilities();
      if (cp && cp.torch) {
        const tb = el.querySelector('[data-camt]');
        tb.hidden = false;
        tb.onclick = () => {
          torch = !torch;
          tr.applyConstraints({advanced: [{torch}]}).catch(() => {});
          tb.classList.toggle('on', torch);
        };
      }
    } catch (e) {}
    const cnt = () => {
      el.querySelector('[data-camn]').textContent = CAM.files.length;
      el.querySelector('[data-camd]').disabled = !CAM.files.length;
    };
    el.querySelectorAll('[data-cm]').forEach(
      b =>
        (b.onclick = () => {
          CAM.mode = b.dataset.cm;
          el.querySelectorAll('[data-cm]').forEach(x => x.classList.toggle('on', x === b));
          haptic('light');
          say();
        })
    );
    el.querySelector('[data-camx]').onclick = () => {
      CAM.result = {files: []};
      camClose();
    };
    el.querySelector('[data-camg]').onclick = () => {
      CAM.result = {gallery: true};
      camClose();
    };
    el.querySelector('[data-camd]').onclick = () => {
      CAM.result = {files: CAM.files.slice(), mode: CAM.mode, cam: 1};
      camClose();
    };
    el.querySelector('[data-cama]').onchange = e => {
      S.settings.camAuto = e.target.checked;
      save();
    };
    let busy = false,
      good = 0,
      maxSharp = 0,
      last = null;
    const sharpHist = [];
    const say = () => {
      const n = CAM.files.length;
      const k = last && last.hint ? last.hint : last && last.blur ? 'camSteady' : last ? 'camGood' : 'camFind';
      hint.textContent =
        (n && !busy ? (CAM.mode === 'parts' ? T('camNextPart', n + 1) : T('camMore', n)) + ' · ' : '') + T(k);
      hint.className = 'camhint ' + (k === 'camGood' ? 'ok' : k === 'camFind' ? '' : 'warn');
    };
    /* the sharpest of four frames taken a moment apart */
    const shoot = async () => {
      if (busy || !CAM) return;
      busy = true;
      haptic('light');
      el.classList.add('flash');
      setTimeout(() => el.classList.remove('flash'), 180);
      const shots = [];
      for (let i = 0; i < 4 && CAM; i++) {
        const c = document.createElement('canvas');
        c.width = v.videoWidth;
        c.height = v.videoHeight;
        c.getContext('2d').drawImage(v, 0, 0);
        shots.push({c, s: rcSharp(c, 520)});
        if (i < 3) await new Promise(r => setTimeout(r, 140));
      }
      if (!CAM) {
        busy = false;
        return;
      }
      const best = shots.sort((a, b) => b.s - a.s)[0];
      let blob = await camStill(tr, best);
      if (!blob) blob = await new Promise(r => best.c.toBlob(r, 'image/jpeg', 0.92));
      if (blob && CAM) {
        CAM.files.push(new File([blob], 'receipt_' + Date.now() + '.jpg', {type: 'image/jpeg'}));
        cnt();
        haptic('success');
      }
      good = -6;
      busy = false;
      say();
    };
    el.querySelector('[data-cams]').onclick = shoot;
    const draw = a => {
      const r = v.getBoundingClientRect(),
        cw = (ov.width = Math.round(r.width)),
        ch = (ov.height = Math.round(r.height)),
        g = ov.getContext('2d');
      g.clearRect(0, 0, cw, ch);
      if (!a || !a.box) return;
      /* the video is shown "cover": map the small frame to the screen the same way */
      const k = Math.max(cw / a.W, ch / a.H),
        dx = (cw - a.W * k) / 2,
        dy = (ch - a.H * k) / 2;
      g.lineWidth = 4;
      g.strokeStyle = a.hint ? '#ffb020' : a.blur ? '#ffd84d' : '#28d17c';
      g.setLineDash(a.hint ? [12, 8] : []);
      const b = a.box;
      g.beginPath();
      g.roundRect
        ? g.roundRect(dx + b.x * k, dy + b.y * k, b.w * k, b.h * k, 14)
        : g.rect(dx + b.x * k, dy + b.y * k, b.w * k, b.h * k);
      g.stroke();
    };
    CAM.iv = setInterval(() => {
      if (!CAM || busy || !v.videoWidth) return;
      let a;
      try {
        a = camLook(v);
      } catch (e) {
        return;
      }
      sharpHist.push(a.sharp || 0);
      if (sharpHist.length > 12) sharpHist.shift();
      maxSharp = Math.max(...sharpHist);
      a.blur = !a.hint && a.sharp < maxSharp * 0.55;
      /* the paper moved a lot since the last look = the phone is moving */
      if (
        last &&
        last.box &&
        a.box &&
        Math.abs(last.box.x - a.box.x) + Math.abs(last.box.y - a.box.y) + Math.abs(last.box.w - a.box.w) > a.W * 0.06
      )
        a.blur = true;
      last = a;
      draw(a);
      say();
      /* shadow or tilt: a warning, the photo is still taken after a longer steady moment */
      if ((!a.hint || a.soft) && !a.blur) {
        good++;
        if (good >= (a.soft ? 8 : 4) && S.settings.camAuto !== false && (CAM.mode === 'parts' || CAM.files.length < 3))
          shoot();
      } else good = Math.min(good, 0);
    }, 250);
    say();
  });
}

/* ---- 7. check the reading on the photo: every line the reader saw is a box; tap one to use it ---- */
function rcRoles(sc0) {
  const sc = {...sc0, ...(sc0.ui || {})};
  const R = {};
  const cur = sc.cur || '';
  const vs = sc.views || [];
  let amt = null;
  vs.forEach((v, vi) =>
    v.lines.forEach((l, li) => {
      const k = vi + ':' + li,
        n = arNorm(l.text),
        txt = rcDig(l.text);
      if (sc.amount > 0 && rcLineNums(l.text, cur).some(x => Math.abs(x - sc.amount) < 0.005)) {
        amt = k;
      }
      if (sc.no && txt.replace(/\s/g, '').toUpperCase().includes(sc.no)) R[k] = 'no';
      else if (
        sc.merchant &&
        NK(l.text).length >= 3 &&
        (NK(l.text).includes(NK(sc.merchant)) || NK(sc.merchant).includes(NK(l.text)))
      )
        R[k] = R[k] || 'shop';
      else if (sc.date) {
        const [y, m, d] = sc.date.split('-');
        if (
          txt.includes(y) &&
          (txt.includes(m + '/' + d) ||
            txt.includes(d + '/' + m) ||
            txt.includes(+d + '/' + +m) ||
            txt.includes(m + '-' + d) ||
            txt.includes(d + '-' + m))
        )
          R[k] = 'date';
      }
    })
  );
  if (sc.fixAmt != null) {
    const all = vs.flatMap((v, vi) => v.lines.map((l, li) => vi + ':' + li));
    amt = all[sc.fixAmt] || amt;
  }
  if (amt) R[amt] = 'amt';
  return R;
}
function rcView(sc, api) {
  if (!sc || !(sc.views || []).length) return;
  const cur = api.cur();
  const el = document.createElement('div');
  el.className = 'rcv';
  const flat = (sc.views || []).flatMap((v, vi) => v.lines.map((l, li) => vi + ':' + li));
  const draw = () => {
    const R = rcRoles(sc);
    el.innerHTML = `<div class="rcvbar"><button class="iconbtn" data-rvx aria-label="✕">✕</button><div class="grow"><b>${T('rvT')}</b><div class="rcvleg"><span class="amt">${T('amount')}</span><span class="date">${T('date')}</span><span class="shop">${T('rvShop')}</span><span class="no">${T('rvNo')}</span></div></div></div>
    <div class="rcvsc">${sc.views
      .map(
        (v, vi) => `<div class="rcvpg" style="aspect-ratio:${v.W}/${v.H}"><img src="${v.src}" alt="">
      ${vi === 0 && sc.adY ? `<div class="rcvb date ro" style="left:1%;width:98%;top:${(sc.adY[0] * 100).toFixed(2)}%;height:${((sc.adY[1] - sc.adY[0]) * 100).toFixed(2)}%"></div>` : ''}
      ${v.lines
        .map((l, li) => {
          const b = l.bb,
            k = vi + ':' + li;
          return `<button type="button" class="rcvb ${R[k] || ''}" data-rv="${k}" style="left:${((b.x0 / v.W) * 100).toFixed(2)}%;top:${((b.y0 / v.H) * 100).toFixed(2)}%;width:${(((b.x1 - b.x0) / v.W) * 100).toFixed(2)}%;height:${(((b.y1 - b.y0) / v.H) * 100).toFixed(2)}%" aria-label="${esc(l.text)}"></button>`;
        })
        .join('')}</div>`
      )
      .join('')}
      <div class="muted" style="text-align:center;padding:10px 14px 90px">${T('rvHint')}</div></div><div class="rcvsheet" hidden></div>`;
    el.querySelector('[data-rvx]').onclick = close;
    el.querySelectorAll('[data-rv]').forEach(b => (b.onclick = () => sheet(b.dataset.rv)));
  };
  const close = () => {
    el.remove();
    RCV = null;
  };
  const sheet = k => {
    const [vi, li] = k.split(':').map(Number),
      l = sc.views[vi].lines[li];
    const sh = el.querySelector('.rcvsheet');
    el.querySelectorAll('.rcvb.sel').forEach(x => x.classList.remove('sel'));
    const bt = el.querySelector(`[data-rv="${k}"]`);
    if (bt) bt.classList.add('sel');
    const ns = [...new Set(rcLineNums(l.text, cur))].filter(v => v >= 1 && v < 1e8 && !/^0?7\d{9}$/.test(String(v)));
    const dm = rcDig(l.text).match(
      /\b(20\d{2})[\/\-.](\d{1,2})[\/\-.](\d{1,2})\b|\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](20\d{2}|\d{2})\b/
    );
    let dt = '';
    if (dm) {
      const ok = (y, m, d) => {
        y = +y;
        if (y < 100) y += 2000;
        const x = new Date(y, m - 1, d);
        return x.getMonth() === m - 1 && x <= new Date() ? ymd(x) : '';
      };
      dt = dm[1] ? ok(dm[1], +dm[2], +dm[3]) : ok(dm[6], +dm[5], +dm[4]) || ok(dm[6], +dm[4], +dm[5]);
    }
    const name = l.text
      .replace(/[\d.,:\/\-]+/g, ' ')
      .replace(/[^\p{L}\p{N}%&' ]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    sh.hidden = false;
    sh.innerHTML = `<label class="f"><span>${T('rvLine')}</span><input class="i" data-rvt value="${esc(l.text)}"></label>
      <div class="rcvact">${ns.map(v => `<button type="button" class="btn sm" data-rva="${v}">💰 ${fmt(v, cur)}</button>`).join('')}
      ${dt ? `<button type="button" class="btn sm ghost" data-rvd="${dt}">${fdate(dt)}</button>` : `<button type="button" class="btn sm ghost" data-rvdp>${T('date')}…</button>`}
      ${name.length >= 2 ? `<button type="button" class="btn sm ghost" data-rvs>${T('rvShop')}</button>` : ''}
      ${ns.length && name.length >= 2 ? `<button type="button" class="btn sm ghost" data-rvi>${T('rvItem')}</button>` : ''}</div>
      <button type="button" class="btn ghost sm" data-rvc style="width:100%;margin-top:6px">${T('cancel')}</button>`;
    const txt = () => sh.querySelector('[data-rvt]').value;
    sh.querySelector('[data-rvt]').oninput = () => {
      l.text = txt();
    };
    sh.querySelectorAll('[data-rva]').forEach(
      b =>
        (b.onclick = () => {
          const v = +b.dataset.rva;
          sc.fixAmt = flat.indexOf(k);
          sc.ui = {...(sc.ui || {}), amount: v};
          api.amount(v);
          done('💰 ' + fmt(v, cur));
        })
    );
    const dd = sh.querySelector('[data-rvd]');
    if (dd)
      dd.onclick = () => {
        api.date(dd.dataset.rvd);
        done('📅 ' + fdate(dd.dataset.rvd));
      };
    const dp = sh.querySelector('[data-rvdp]');
    if (dp)
      dp.onclick = () => {
        const i = document.createElement('input');
        i.type = 'date';
        i.className = 'i';
        i.value = api.dateNow();
        dp.replaceWith(i);
        i.focus();
        try {
          i.showPicker && i.showPicker();
        } catch (e) {}
        i.onchange = () => {
          if (i.value) {
            api.date(i.value);
            done('📅 ' + fdate(i.value));
          }
        };
      };
    const ss = sh.querySelector('[data-rvs]');
    if (ss)
      ss.onclick = () => {
        const n = txt()
          .replace(/[^\p{L}\p{N}&'’\- ]/gu, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 40);
        sc.ui = {...(sc.ui || {}), merchant: n};
        api.shop(n);
        done('🏪 ' + n);
      };
    const si = sh.querySelector('[data-rvi]');
    if (si)
      si.onclick = () => {
        const nn = txt()
          .replace(/[\d.,:\/\-]+/g, ' ')
          .replace(/[^\p{L}\p{N}%&' ]/gu, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        const tot = ns[ns.length - 1];
        api.item({name: nn.slice(0, 48), qty: 1, total: tot, price: tot});
        done('🧾 ' + nn);
      };
    sh.querySelector('[data-rvc]').onclick = () => {
      sh.hidden = true;
      el.querySelectorAll('.rcvb.sel').forEach(x => x.classList.remove('sel'));
    };
  };
  const done = m => {
    haptic('success');
    toast('✓ ' + m);
    const st = el.querySelector('.rcvsc').scrollTop;
    draw();
    el.querySelector('.rcvsc').scrollTop = st;
  };
  RCV = {close};
  document.body.appendChild(el);
  draw();
}
let RCV = null;

/* one photo (kept for older callers) */
async function scanReceipt(file, prog) {
  return scanFiles([file], 'one', prog);
}
/* Arabic-Indic digits on till receipts (٢٠٢٦/٠٧/١٧): the general reader misses them, so cut the line into glyphs and match each glyph against samples learned from real receipts */
function adGlyphs(c) {
  const W = c.width,
    H = c.height;
  if (W < 20 || H < 8) return null;
  const q = c.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, W, H).data,
    n = W * H,
    y = new Uint8Array(n);
  for (let i = 0; i < n; i++) y[i] = ((q[i * 4] * 299 + q[i * 4 + 1] * 587 + q[i * 4 + 2] * 114) / 1000) | 0;
  /* local threshold: darker than the paper around it */
  const R = Math.max(6, H >> 1),
    ii = new Float64Array((W + 1) * (H + 1));
  for (let yy = 0; yy < H; yy++) {
    let s = 0;
    for (let x = 0; x < W; x++) {
      s += y[yy * W + x];
      ii[(yy + 1) * (W + 1) + x + 1] = ii[yy * (W + 1) + x + 1] + s;
    }
  }
  const dk = new Uint8Array(n);
  for (let yy = 0; yy < H; yy++)
    for (let x = 0; x < W; x++) {
      const xa = Math.max(0, x - R),
        xb = Math.min(W, x + R + 1),
        ya = Math.max(0, yy - R),
        yb = Math.min(H, yy + R + 1);
      const m =
        (ii[yb * (W + 1) + xb] - ii[ya * (W + 1) + xb] - ii[yb * (W + 1) + xa] + ii[ya * (W + 1) + xa]) /
        ((xb - xa) * (yb - ya));
      const v = y[yy * W + x];
      if (v < m * 0.82 && v < m - 14) dk[yy * W + x] = 1;
    }
  const lab = new Int32Array(n),
    st = new Int32Array(n);
  const cs = [];
  for (let s0 = 0; s0 < n; s0++) {
    if (!dk[s0] || lab[s0]) continue;
    const id = cs.length + 1;
    let sp = 0,
      cnt = 0,
      x0 = W,
      x1 = 0,
      y0 = H,
      y1 = 0;
    st[sp++] = s0;
    lab[s0] = id;
    while (sp) {
      const i = st[--sp],
        xx = i % W,
        yy = (i / W) | 0;
      cnt++;
      if (xx < x0) x0 = xx;
      if (xx > x1) x1 = xx;
      if (yy < y0) y0 = yy;
      if (yy > y1) y1 = yy;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const X = xx + dx,
            Y = yy + dy;
          if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          const j = Y * W + X;
          if (dk[j] && !lab[j]) {
            lab[j] = id;
            st[sp++] = j;
          }
        }
    }
    cs.push({id, cnt, x0, x1, y0, y1});
  }
  let K = cs.filter(o => o.cnt >= 3 && o.x0 > 0 && o.x1 < W - 1 && o.y1 - o.y0 < H * 0.9 && o.x1 - o.x0 < W * 0.3);
  if (!K.length) return null;
  /* the text row = the band where most ink sits */
  const pr = new Float64Array(H);
  for (const o of K) {
    if (o.y0 === 0 || o.y1 === H - 1 || o.x1 - o.x0 > 2.2 * (o.y1 - o.y0 + 1)) continue;
    for (let yy = o.y0; yy <= o.y1; yy++) pr[yy] += 1;
  }
  let pk = 0;
  for (let i = 1; i < H; i++) if (pr[i] > pr[pk]) pk = i;
  let b0 = pk,
    b1 = pk;
  while (b0 > 0 && pr[b0 - 1] > pr[pk] * 0.2) b0--;
  while (b1 < H - 1 && pr[b1 + 1] > pr[pk] * 0.2) b1++;
  K = K.filter(o => {
    const cy = (o.y0 + o.y1) / 2;
    return (
      cy >= b0 - 1 &&
      cy <= b1 + 1 &&
      o.y0 > 0 &&
      o.y1 < H - 1 &&
      !(o.x1 - o.x0 > 3 * (o.y1 - o.y0 + 1) && o.y1 - o.y0 < (b1 - b0) * 0.3)
    );
  });
  const tall = K.filter(o => o.y1 - o.y0 >= (b1 - b0) * 0.6);
  const T = tall.length ? median(tall.map(o => o.y0)) : b0,
    B = tall.length ? median(tall.map(o => o.y1)) : b1,
    Hd = Math.max(4, B - T + 1);
  K.sort((a, b) => a.x0 - b.x0);
  const G = [];
  for (const o of K) {
    const p = G[G.length - 1];
    if (p && Math.min(p.x1, o.x1) - Math.max(p.x0, o.x0) >= Math.min(p.x1 - p.x0, o.x1 - o.x0) * 0.5) {
      p.x0 = Math.min(p.x0, o.x0);
      p.x1 = Math.max(p.x1, o.x1);
      p.y0 = Math.min(p.y0, o.y0);
      p.y1 = Math.max(p.y1, o.y1);
      p.ids.push(o.id);
      p.cnt += o.cnt;
    } else G.push({x0: o.x0, x1: o.x1, y0: o.y0, y1: o.y1, ids: [o.id], cnt: o.cnt});
  }
  /* each glyph: 8x12 ink map over the text band + where it sits */
  const feat = g => {
    const f = [],
      gw = g.x1 - g.x0 + 1;
    const ys = Math.min(g.y0, T),
      ye = Math.max(g.y1, B),
      gh = ye - ys + 1;
    const set = new Set(g.ids);
    for (let r = 0; r < 12; r++)
      for (let cc = 0; cc < 8; cc++) {
        let s = 0,
          t = 0;
        const ya = ys + Math.floor((r * gh) / 12),
          yb = ys + Math.floor(((r + 1) * gh) / 12),
          xa = g.x0 + Math.floor((cc * gw) / 8),
          xb = g.x0 + Math.floor(((cc + 1) * gw) / 8);
        for (let yy = ya; yy <= Math.max(ya, yb - 1); yy++)
          for (let x = xa; x <= Math.max(xa, xb - 1); x++) {
            t++;
            if (set.has(lab[yy * W + x])) s++;
          }
        f.push(t ? s / t : 0);
      }
    g.f = f;
    g.h = (g.y1 - g.y0 + 1) / Hd;
    g.w = gw / Hd;
    g.top = (g.y0 - T) / Hd;
    g.bot = (B - g.y1) / Hd;
    return g;
  };
  G.forEach(feat);
  return {G, Hd, feat};
}
function adDist(a, b) {
  let d = 0;
  for (let i = 0; i < 96; i++) {
    const e = a.f[i] - b.f[i];
    d += e * e;
  }
  d /= 96;
  return d + 0.6 * ((a.h - b.h) ** 2 + 0.5 * (a.w - b.w) ** 2 + (a.top - b.top) ** 2 + (a.bot - b.bot) ** 2);
}
function adFeat(g) {
  return (
    [Math.round(g.h * 50), Math.round(g.w * 50), Math.round(g.top * 50), Math.round(g.bot * 50)]
      .map(v => String.fromCharCode(48 + Math.max(0, Math.min(74, v))))
      .join('') + g.f.map(v => String.fromCharCode(48 + Math.round(v * 9))).join('')
  );
}
function adUnfeat(s) {
  const v = k => (s.charCodeAt(k) - 48) / 50;
  return {h: v(0), w: v(1), top: v(2), bot: v(3), f: [...s.slice(4)].map(ch => (ch.charCodeAt(0) - 48) / 9)};
}
/* find "yyyy/mm/dd" around the two slashes (the tallest, slanted strokes) */
function adSlash(g) {
  if (g.h < 1.04 || g.w > 0.8 || g.w < 0.16) return false;
  let tx = 0,
    tw = 0,
    bx = 0,
    bw = 0;
  for (let r = 0; r < 12; r++)
    for (let c = 0; c < 8; c++) {
      const v = g.f[r * 8 + c];
      if (r < 4) {
        tx += v * c;
        tw += v;
      } else if (r >= 8) {
        bx += v * c;
        bw += v;
      }
    }
  return tw > 0 && bw > 0 && tx / tw - bx / bw > 1.2;
}
function adDate(o) {
  const G = o.G,
    Hd = o.Hd;
  const S = [];
  G.forEach((g, i) => {
    if (adSlash(g)) S.push(i);
  });
  const fit = (arr, k, side) => {
    arr = arr.slice();
    while (arr.length > k) {
      let bi = -1,
        bg = 1e9;
      for (let i = 0; i < arr.length - 1; i++) {
        const gp = arr[i + 1].x0 - arr[i].x1;
        if (gp < bg) {
          bg = gp;
          bi = i;
        }
      }
      if (bg > Hd * 0.25) {
        if (side === 'L') return arr.slice(-k);
        if (side === 'R') return arr.slice(0, k);
        return null;
      }
      const a = arr[bi],
        b = arr[bi + 1];
      arr.splice(bi, 2, {
        ...a,
        x1: b.x1,
        y0: Math.min(a.y0, b.y0),
        y1: Math.max(a.y1, b.y1),
        ids: a.ids.concat(b.ids),
        merged: 1
      });
      o.feat(arr[bi]);
    }
    return arr.length === k ? arr : null;
  };
  const out = [];
  for (let s = 0; s + 1 < S.length; s++) {
    const a = S[s],
      b = S[s + 1];
    if (b - a < 3 || b - a > 5) continue;
    const yr = G.slice(Math.max(0, a - 6), a).filter((g, i, ar) => true);
    const mo = fit(G.slice(a + 1, b), 2);
    let dyG = [];
    for (let j = b + 1; j < G.length && dyG.length < 3; j++) {
      if (dyG.length && G[j].x0 - dyG[dyG.length - 1].x1 > Hd * 0.85) break;
      dyG.push(G[j]);
    }
    /* year: the last 4 glyphs before the slash that are close together */
    let ys = [];
    for (let j = a - 1; j >= 0 && ys.length < 6; j--) {
      const nx = ys.length ? ys[0] : G[a];
      if (nx.x0 - G[j].x1 > Hd * 0.85) break;
      ys.unshift(G[j]);
    }
    const yr4 = fit(ys, 4, 'L'),
      dy = fit(dyG, 2, 'R');
    if (mo && dy && yr4) out.push({yr: yr4, mo, dy});
  }
  return out;
}
/* best real date for the glyphs: every day of the last two years is scored by how well its digits match */
function adDecode(d, SM, today) {
  const pos = [...d.yr, ...d.mo, ...d.dy];
  const K = 3;
  const cost = pos.map(g => {
    const L = {};
    for (const s of SM) {
      const v = adDist(g, s);
      (L[s.c] = L[s.c] || []).push(v);
    }
    const m = {};
    for (const c in L) {
      const a = L[c].sort((x, y) => x - y).slice(0, K);
      m[c] = a.reduce((x, y) => x + y, 0) / a.length;
    }
    return m;
  });
  let best = null,
    second = null;
  const t0 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  for (let k = 0; k < 800; k++) {
    const dt = new Date(t0.getTime() - k * 864e5);
    const str =
      String(dt.getFullYear()) + String(dt.getMonth() + 1).padStart(2, '0') + String(dt.getDate()).padStart(2, '0');
    let c = 0;
    for (let i = 0; i < 8; i++) {
      const v = cost[i][str[i]];
      c += v === undefined ? 0.5 : v;
    }
    if (!best || c < best.c) {
      second = best;
      best = {c, str};
    } else if (!second || c < second.c) second = {c, str};
  }
  return (
    best && {
      date: best.str.slice(0, 4) + '-' + best.str.slice(4, 6) + '-' + best.str.slice(6),
      cost: best.c,
      margin: second ? second.c - best.c : 1
    }
  );
}

/* glyph samples cut from real Iraqi till receipts (plus a few drawn digits for the rare ones) */
const AD_BANK =
  'r2`I05000000959955559999999999599999970999999000999950000999000007990000059900000099000000990000000000|r0D:D:000000000000000000000000000000000000000055999999999999999999999955999999000000990000000000000000|r2`I05000000099995005799999995999999900999990000999900000799000005999000009990000099900000095000000000|r6[I08999009009999999099999990000009900000099000000992000009950000099700000999000000990000000200000000|r0D=D:000000000000000000000000000000000000000000999990999999990099999900559995000099900000000000000000|r7XQ0:950000099750005999950099999500950799009200595920000999000007990000029000000050000000000000000000|r0B:B?000000000000000000000000000000005555000099999955999999999999999900555500000000000000000000000000|r3bQ0:000050255552957799999995999925509995000009950000059500000095000000950000005500000000000000000000|r1]B33000000005599000099999500999999000099995000099990000099990000999900000999000000990000009900000055|r6bL00090000009975590099999990999999900525079000000592000005950000059500000595000005990000009900000057|r3`Q03000059099752995999999999999999950995000005970000009900000099200000595000000950000009000000050000|r2eG00000000059955005999999999999999990999999505999990005999900005999000009990000059900000099000000950|r2eJ05000000090555000999999599099999990099999500079990000599900002999000005990000009900000095000000000|r0B=B=000000000000000000000000000000000000000055999999999999990099999000005990000000000000000000000000|r2eM08095000095995005959999795099999900079970000299500000599000000990000000900000005000000020000000000|r6ZJ0=999599009999999005955990000009900000099500000995000009990000059900000099000000050000000000000000|r0E;=@000000000000000000000000555555009999999999999999009999990000999900000055000000000000000000000000|r6ZM0B999099009999990059999900000009000000090000000950000009970000079900000255000000000000000000000000|r2WE0H995000009999999959999999059999900059999000059900000099000000550000000000000000000000000000000000|r7]R0B020000290750005999950097079705920299097000599000000790000002900000005000000000000000000000000000|r2]H05990000059999559999999999599999970999999009999990009999900009990000009900000099000000990000000000|r0B;H8000000000000000000000000000000000000000000000000999999009999999999999999009999990000550000000000|r2bH00999900009999999299999999599999970099999500999990005999900009999000009990000099950000099500000590|r6]M05990000009999099000990990002509900000059000000590000005900000059500000597000000990000005700000000|r0E;E8000000000000000000000000000000000000000055555500999999999999999999999999999999990000555500000000|r6]J05990000009999999299999995555559950000009500000095000000950000009900000099000000990000000700000000|r0@;H;000000000000000000000000000000000000000000000000559955009999999999999955999999000000000000000000|r7bP30000000009500000099000007999000955992009207970550059909000099000000099000000990000005900000009000|r2[H0:000000909995599799999999999999970999999000599900000999000007990000059900000099000000000000000000|r0C:C<000000000000000000000000000000000000000099995500999999559999995500999900005555000000000000000000|r2`E05099900905999959759999999059999990059999200099900000099900000999500005995000005950000009200000000|r6[M0:050000009995520059999900055799000000590000000950000009900000099700000999000005920000000000000000|r0A<C>000000000000000000000000000000000000000000999990559999990099999900999999000000000000000000000000|r5OJ5>000000000000555000599992005599990900099999500599999559970999555000500000000000000000000000000000|r0A<AA000000000000000000000000000000000000900055999995999999990055955000000000000000000000000000000000|r4]A0:000009000005999000599990999999009999999055999990559999509999999599999999559999990000000000000000|r5OJ7<000000000000000000055700005999920059999555505997999555999999999999999500055550000000000000000000|r2[H25000000000997555759999999099999990099999500099950000599900002999000009990000059900000099000000000|r2[E07000000059999559999999999999999970999999005999950005999000005990000009900000099000000050000000000|r5QM5<000000000000500000099950009999970905999909509799599799990999999205999900005200000000000000000000|r2\\H33000000009990009999999599999999995999999900999990009999000059990000099900000599000000990000005500|r0B<M3000000000000000000000000000000000000000000000000000000005555555599999999999999999999990000555500|r2eM30000000009997559999999995599999920999999000599500000995000005990000059900000099000000990000005900|r6bJ00000900000999900099999900099999000055990000009900000099000000999000009995000009950000009900000099|r1eB30000000009999000099999900559999500099999000099995000099990000999900000099000000990000009900000095|r2SH3<000000000990000099999995999999995999955500999000009990000059900000099000000050000000000000000000|r1eB30000000005599550099999900009999900009999900059999000099990000999900000099000000990000009900000009|r0E<H6000000000000000000000000000000000000000000000000999999009999999999999999999999990099999900000000|r2ZF08090000999999999999999999099999950099990000599900000999900000999000009990000009000000000000000000|r0A;C>000000000000000000000000000000000000000055999955999999999999999900999900000000000000000000000000|r2_I08090000009995005799999997099999900599990000599950000999900000999000000990000009900000055000000000|r6WL0;099900009999990000059900000099000000990000009950000099950000599500000999000000550000000000000000|r1Z>0;999900009999900099999000559999900099999000559999000059990000099900000999000009990000000000000000|r2TC0>999900009999999900999999005999950009999000009990000099900000095000000900000000000000000000000000|r0A>C>000000000000000000000000000000000000000055999550999999905599999900999990000000000000000000000000|r1ZA0;999000009999000099999900559999500099999000099995000099990000999900005599000000990000000000000000|r2VG58000000000500000599995599099999950599999200599900000999900000999000000990000009900000050000000000|r0=:I=000000000000000000000000000000000000000000000000009900009999999999999955000000000000000000000000|r2]G05090000009955000799999995099999000599990000099950000999900000999000000990000009900000095000000000|r6VI3:000000005955550059999950000009900000099000000990000009900000099500000099000000090000000000000000|r1V=0=999900009999900055999550009999900055999500000559000000090000000900000009000000000000000000000000|r1X=0=990000009999000099999000009995500099999000009995000059990000099900000999000005550000000000000000|r1X=0=999900009999500055999550005599950000999900000999000009990000099900000999000005550000000000000000|r2QD0G090000009995500059999999009999500059995000059990000099000000050000000000000000000000000000000000|r2XG0=999999909999999999999990009999900099990000599900000999000000900000009000000000000000000000000000|r0D:=A000000000000000000000000000555009999999999999999999999995559995500000000000000000000000000000000|r2_D0:999900009999990055999950009999000009995000099990000099990000559900000099000000950000000000000000|r6[K0=099000009999990059599900000099000000090000000990000009900000059900000099000000050000000000000000|r1XA0A009900009999900000999990009999900000999000009990000009990000099900000999000000000000000000000000|r1[=0=999999009999990055999955009999990000999900000099000000990000009900000099000000550000000000000000|r0A:=D000000000000000000000000000555559999999999999999000999990005555500000000000000000000000000000000|r5QG0D000090000009990000099999000000999900009999955595999999900099000000000000000000000000000000000000|r2eL03090000009999555259999999099999990599999700599990000999900005999000009990000099900000999000000500|r0A;I8000000000000000000000000000000000000000000000000999999009999999999999999009999990000000000000000|r2eI00099900009999995599999999599999990999999500999990005999000009990000059990000099900000599000000590|r6\\O33000000009999970009999990007999900000999000000790000005900000059000000595000005990000009900000052|r0C>L3000000000000000000000000000000000000000000000000000000005599955099999999559999990099999900005550|r7_T80000000000000000099000007999000599992007909950092059500500297000000097000000990000005900000027000|r1\\A60000000000050000099990000999999500099999000599990000999900009999500009999000099990000999900000099|r7_T80000000000000000052000027990000999950059799900992099559500797592000992000009900000009500000072000|r2bI00990000059995559999999999999999950999990000599500000999000005990000009900000099000000990000009500|r0>;L8000000000000000000000000000000000000000000000000000000009999990099999999999999550000000000000000|r2eL00900000009952059999999995599999920999990000995000000990000009900000059900000099000000990000009900|r6_L60000000000555550009999900559799000000990000009900000099000000990000009992000099990000099900000097|r0C>L3000000000000000000000000000000000000000000000000000000000055955099999999999999990099999900000555|r4eF30000000000000590000005500000000005555000059999900099999000009900009990000099900900999999900559995|r1\\A;0000000000000000055550000999900009999990000999900000999900005999000009999000099990000999900009950|r1WA66000000000050000099990000559999000099999000099990000999900000999500009999000055990000000900000000|r2\\H60000000000000000059995599999999999999999999999999999999900999995000999900005999000009990000099900|r0H<J0000000000000000000000000000000000000000000000000000000009999990099999999999999999999999955995500|r2eJ30000000005555005999999999999999990999999505999990005999900009999000009990000099900000599000000950|r6\\M60000000000000000005995000999999000559999000009990000099900000999000009995000009970000099900000059|r0E<H6000000000000000000000000000000000000000000000000009999009999999999999999999999990099990000000000|r8bS00000900000009900000099000000995000059970000999900059099900990599599000999970007999500009592000002|r1_?03009900009999900099999990999999990099999900999999000099990000599900000999000009990000099900000555|r4bB00000099900000999955599995999999909999999500999999000999900099990099999900999999999999999900599995|r2bI00999500009999599799999995099999950999999200999900000999000005990000009900000099000000990000005900|r0B:G:000000000000000000000000000000000000000000555500999999999999999955999999009999990000000000000000|r2bD00009000009999559999999999999999990999995000999900009999000009990000059990000099900000599000000590|r6`N03950595009999990057999900009999000000590000000900000009000000095200000997000005950000029000000050|r0D=D:000000000000000000000000000000000000000000999995999999990099999900559999000009900000000000000000|r7]Q05950000099950005999900075999500950995009002990920000959000009950000079000000590000005900000000000|r1X?0=999900009999990055999990009999900009999000059999000099990000009900000099000000550000000000000000|r7bQ08000000090200000999500079999005975995099007992950005979000009700000075000000250000000200000000000|r0D=G8000000000000000000000000000000000000000000550000009999909999999999999999009999990055555500000000|r1S=3=000000009999500099999550999999905599999500999999000099990000999900000999000000000000000000000000|r1V?0=009000009999000099999900999999900099999000059990000099990000999900005599000000000000000000000000|r0D=G8000000000000000000000000000000000000000000555550999999999999999955999999009999900000500000000000|r2bI00090000009990009999999999999999990999999005999050000990000009990000059900000099000000990000009500|r0F9I3000000000000000000000000000000000000000000000000000999009999999999999999000999990009999900000055|r2eL00090000009990000959999599099999950599995200099900000099000000990000009990000009900000099000000990|r6_L30000000000099990099999900909999000000090000000900000009000000099000000995000009950000099900000097|r0F=I3000000000000000000000000000000000000000000000000009999009999999999999999009999990000999900000055|r4eC00000099000000990000005500999000009999990099999900999999005599000099990000999999990099999900055590|r1_@30000000009999000099999000999990000099999000999990000099900000099900000999000009990000099900000990|r1\\@09990000009999000099999000999999900099999000999990000099900000999900000999000000090000000000000000|r2XG0:099990009999955905999997009999900009999000009990000099900000599000000992000000900000000000000000|r0B=B?000000000000000000000000000000000000055000999999999999990099999900005555000000000000000000000000|r2`I08090000009995505799999992099999500099950000099500000599000005990000009950000099500000050000000000|r5NI5?000000000055555000599995000009999500000299920095999900955997000200500000000000000000000000000000|r0?:BB000000000000000000000000000000005555550099999999999999995555995500000000000000000000000000000000|r3]Q0:090000059999999759995550099500000599000000990000009900000009000000090000000500000000000000000000|r1V?0B009000009999550099999950000999900009999000009990000000900000009500000055000000000000000000000000|r6XI0B900000009997999059999990000059900000099500000995000005970000009900000002000000000000000000000000|s0mh00000000950000009500009999000599950005990000059900000599000909990099999900099999000005900000009000|s0;;FA000000000000000000000000000000000000000000000000999999999999999900000000000000000000000000000000|s0;;FA000000000000000000000000000000000000000000000000999999999999999900000000000000000000000000000000|s0>>G>000000000000000000000000000000000000000000000000999999999999999900099900000000000000000000000000|s099GB000000000000000000000000000000000000000000000000999999999999999900000000000000000000000000000000|s0;;I>000000000000000000000000000000000000000000000000999999999999999900099999000000000000000000000000|s0;;I>000000000000000000000000000000000000000000000000999999999999999900099999000000000000000000000000|s0;AFA000000000000000000000000000000000000000000000000999999999999990000000000000000000000000000000000|s0>>E>000000000000000000000000000000000000000000555500999999999999999900999900000000000000000000000000|s0??D?000000000000000000000000000000000000000000099900999999999999999999999999000000000000000000000000|s0AAF;000000000000000000000000000000000000000000000000999999009999999999999900999999000000000000000000|s0??G<000000000000000000000000000000000000000000000000009999009999999999999999009999000000000000000000|s0??G<000000000000000000000000000000000000000000000000999999009999999999999900009999000000000000000000|s0??G<000000000000000000000000000000000000000000000000999999009999999999999900009999000000000000000000|s099P9000000000000000000000000000000000000000000000000000000000000000099999999999999990000000000000000|s0??K8000000000000000000000000000000000000000000000000000000000099990099999999999999990099990000000000|s0??K8000000000000000000000000000000000000000000000000000000000099990099999999999999990099990000000000|s0::I?000000000000000000000000000000000000000000000000999999999999999999999999000000000000000000000000|s0:?I?000000000000000000000000000000000000000000000000999999999999999900099900000000000000000000000000|s0::I?000000000000000000000000000000000000000000000000999999999999999999999999000000000000000000000000|s08=IA000000000000000000000000000000000000000000000000999999999999999900000000000000000000000000000000|s088IA000000000000000000000000000000000000000000000000999999999999999900000000000000000000000000000000|s08=IA000000000000000000000000000000000000000000000000999999999999999900000000000000000000000000000000|s0;;EB000000000000000000000000000000000000000055555555999999999999999900000000000000000000000000000000|s0;;EB000000000000000000000000000000000000000055555555999999999999999900000000000000000000000000000000|s1bz00050000550500005599090995999999995999999959999999599995990999905909500059095000590900005909000055|s1b;00999999999999999999999999999999999999999999999999999999999999999900009999000099990000999900009999|s1b900999999999999999999999999999999999999999999999999999999999999999999999999999999999999999900009999|s1b>00999999009999990099999900999999009999990099999900999999000009990000099900000999000009999900099999|s1^;40000000009999990099999900999999009999990099999900999999009999990099999900999999009999990099999999|s1b;00000999009999990099999900999999009999999955599999000999990009999900099999000999990009999900099999|s1b;00999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999|s1b>00999999009999990099999900999999009999990099999900999999009999990099999900999999009999999999999999|s1^;40000000009999990099999900999999009999990099999900999999999999999999999999999999999999999999999999|s1bC00999999009999990099999900000999000009990000099999000999990009999900099999000000990000009900000099|s1b?00999999009999990099999900999999000009999900099999000999990009999900099999000999990000009900000099|s1b?00009900009999000099999900009999000099999900009999000099990000999900009999000099990000999900000099|s1bG00999990009999900099999000999999909999999000999990009999990099999900009999000099990000999900009990|s1b>00999000009990000099999900999999009999990099999999000999990009999900099999000999990009999900099999|s1b?00999900009999000099990000999999009999990000999900009999990099999900009999000099990000999900009999|s1b?00009900009999990099999900999999000099999900999999000099990000999900009999000099990000999900009999|s1bI00009900000099990099999900009999900099999000999990000999900009999900099999000999990000999000009990|s1b<00000999009999999999999999999999999999999999999999999999999999999999999999999999999999999999999955|s1b^00950009959500999595059990950590009505900095059500950099909505999095059000950990009505900095029997|s1b?00999000009990000099999900999999000009990000099999000999990009999900099999000999990009999900099999|s1b?00999999009999990099999900000999000009999900099999000999990009999900099999000999990000009900000099|s1bA00999900009999990000999900009999000099990000009999000099990000999900009999000099990000999900009999|s1^E40000000009999900099999000009999900099999000999990009999900099999000999999000099990000999000009990|s1bB00999900009999900099999000009990000099999000559990000099900000999000009990000099900000999000009999|s1bB00999900009999900099999000009990000099999000559990000099900000999000009990000099900000999000009999|s2mQ00000099990000999900999999009999999999990099990000999900009999000099990000999900009999000000900000|s2bQ00999000099990000999900009009000090099999900999999009999000090000000900000009000000090000000990000|s2bQ00999000099990000999900009009000090099999900999999009999000090000000900000009000000090000000990000|s2bP00999000999990009999900099999000999990099999999990999999009990000099900000999000009990000099900000|s2bP00999000999990009999900099999000999990009999999999999999009990000000900000009900000099000000990000|s2bP00090000059900009999000009990000099990000959999995099990000990000009900000099000000990000009900000|s2bP00090000059990000999900009099000090990000909999997099990000990000009900000099000000990000009900000|s2bQ00999000999990009999900099999099999999999999999999999999009990000099900000999000009990000099900000|s2bP00090000099990000999900009999000099990009909999997099999900990000009900000099000000999000009990000|s2bV00999000999990009999999990009999900099999000990000009900000099000000090000000900000009000000090000|s2bO00090000099900009999900099999999990999999009999000009900000099000000990000009900000099000000990000|s2]P50000000000000000099900099999000999999999000999900009900000099000000090000000900000009000000090000|s2bS00090000059990000999900095099999950999999500999900009900000099900000999000000990000009900000090000|s2bO00090000099990000999900099099999990999999009999900009900000099000000990000009900000099000000590000|s2bS00090000059990000999900095099999950999999500999900009900000099900000999000000990000009900000090000|s2bK00000999990099999999999999999900009999000099990000999900009999000099990000999900009999000099950000|s2bn00099505955995099599955990950055009500550095005900950009909500599095005500950095009500550092002997|s2bK00000999990099999999999990999000009990000099900000999000009990000099900000999000009990000099900000|s2bS00999000999990009999900099009999990099999000990000009900000099000000990000000900000009000000090000|s2bS00999000999990009999900099009999990099999000990000009900000099000000990000000900000009000000090000|s2bQ00990000999900009999900999099999900999990009900000099000000999000009990000009900000099000000990000|s2bQ00990000999900009999900099099999900999990009900000009900000099000000990000009900000099000000990000|s2bQ00990000999900009999900999099999900999990009900000099000000999000009990000009900000099000000990000|s2bz00903603609336036093330360599303605990066056000690060009600600096306000663060056330600563606007308|s2bT00990000999990009999900095099999950999999009970000009500000095000000950000009500000095000000950000|s3hQ00000099900000999000999999999999909999000099990000999900009999000099990000999900009999000099900000|s3b\\00990090099900900999009009990990099999999999999999999009909900000009000000090000000900000009000000|s3b;00999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999|s3b]00990000099900000999009009090090090905990909999999099509950990000009900000099000000990000009900000|s3b[00050000099900900909009509090095090905950909999997099009900900000009000000090000000900000009000000|s3b;00000999009999999900099999000999990009999900099999000999990009999900099999000999990009999900099999|s3bm00900009099000090999590909999909099999990999999909995995099900000999000009990000099900000999000009|s3bp00950095559500955595559555955599559995955599999555990990599500005995000059950000099500000995000009|s3bm00000055009000555690555956905559569095590699799506950590069500000695000006950000069500000995000009|s3bV00999099999990999900999999009999000099990000990000000900000009000000090000000900000009000000090000|s3bS00999009099990090999900999999999990099900000990000000900000009000000090000000900000009000000090000|s3bS00090009009900090999900999099999950999999009990000009900000099000000990000009900000099000000590000|s3bY00999099959990999599999999999999959999999509999900099990000999000009990000009900000099000000990000|s3]P50000000000000000099900909999099999999999900999000009900000099000000990000000900000009000000090000|s3b?00999999009999990099999900999999990009999900099999000999990009999900099999000000990000009900000099|s3bS00090009099900090999909999999999990999999509999000009900000099000000990000009900000099000000990000|s3bV00090000909999999999999999999999999999999509999990099990000999900009999000009990000099900000990000|s3]g50000000000000000095050900950509009599090099999500990000009500000095000009950000099500000095000000|s3bV00990000099905900999059009990590099999999999999995990000009900000099000000990000009900000099000000|s3bX00990090909900909099099099099999900999999009900000009000000090000000990000009900000099000000990000|s3bS00990090999900909999999099999999999999999000900000009900000099000000990000009900000099000000990000|s3bV00990099099990990909909909099999990999999500990000009900000099000000990000009900000099000000990000|s3bA00999900009999000099990000009999000099990000999900009999000099999900999999000099990000999900009999|s3bW00995095090950959909909599099999990099999500990000009900000099000000590000005900000059000000590000|s3bW00995095090950950909909909009999990099999500990000005900000059000000590000005900000059000000590000|s4eK00009999900999999099500000990000009900000059955500099999009900000099000000990000009999999005559955|s4eK00009999900999999099500000990000009900000059955500099999009900000099000000990000009999999005559955|s4eK00000999990999999959950000999000000990000005995550099999900990000099900000099000000999999900559995|s4b>00999999009999990099999900000999000009990000099900000999990009999900099999000999990009999900099999|s4bT00000999000009990009999900099000009900000009999900099999009999990099000000990000909999999909999990|s4^;40000000009999990099999900999999009999990099999900999999009999999999999999000999990009999900099999|s4bO00000990000099900009990000990000009990000099999000099990000099000000990000099000000999009905999995|s4bC00009900009999900099999000009999900099999000009990000099900000999000009999000099990000099000000990|s4bO00000990000099900009990000990000009990000099999000099990000099000000990000099000000999009905999995|s4bK00000990000099900099990000999000009990000099999900009999000009900000990000009000000099000900999995|s4bG00000009900000099000999999999900009900000099990000009999909999999099000000990000009999000000999999|s4bG00000009900000099000999999999900009900000099990000009999909999999099000000990000009999000000999999|s4bK00000099900099999999999990999900009999000000990000009999900099990099900000999000009999000000599999|s4b800999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999|s4bK00000099900099999999999990999900009999000000990000009999900099990099900000999000009999000000599999|s4bK00000099900099999099999990999000009990000099990000009999909999990099900000999000009999000055999999|s4bN00000000900000009000099990009900000099000000999900009999000099990099900000999000009999999900999999|s4bN00000000900000009000099990009900000099000000999900009999000099990099900000999000009999999900999999|s4bN00000099900000999000999990009900000099000000999900999999009999990099900000999000009999999900999999|s4bM00000009900009999000999900009900000099900000099900009999009999000099900000999000000099999900999999|s4bM00000009900009999000999900009900000099900000099900009999009999000099900000999000000099999900099999|s4bM00000009900009999000999900009900000099900000999900009999009990000099900000999000009999999900999999|s4fP00000099900099999000999000099900000099990000999900099999009990000099900000999000090999999900559552|s4fP00000099900009999000999000099900000099990000999900099999009990000099900000999000090999999900559552|s4fP00000099900099999000999000099900000099990000999900099999009990000099900000999000090999999900559552|s5bF00009999000099990099999999999999990099999900999999009999990099999900009999000099990000999900009999|s5\\W60000000000000000000999900999009909900009999000099990000999900009999900990999009900099999000009000|s5\\W60000000000000000000999990999009909900009999000099990000999900009999900990999009900099999000009000|s5YT55000000000000000000999900099999900990009999000009990000099900000999000099099999990099999000000000|s5YT55000000000000000000999900099999900990009999000009990000099900000999000099099999990099999000000000|s5WT74000000000000000000099990009999950990009959500009990000099900000999900009099500990099999500055550|s5\\\\06000900000009000009999900099999909900009099000090990000999900009099900990999009900999999000000000|s5YY55000000000000000000099990099999950990009909900009990000090990000909900009099999990099999500000000|s5YY55000000000000000000099990099999950990009909900009990000090990000909900009099999990099999500000000|s5WT74000000000000000000999990099999959995099999000059990000099900000999900099999999990999999500555550|s5\\O06000090000000900000999990999909909999099099000999990009999900099999999990999999909999999000000000|s5XI55000000000000000000999990009999999999099999000009990000099900000999000009999999999999999000000000|s5VK84000000000000000000009990000999990099009900900099009000099990000999900009999999990099999000055500|s5WL66000000000000000000009990009999990099099900990999999900099999000999999999999999990099999000000000|s5YK55000000000000000000009900000999900099999900900099009000099990000999900099999999990099999000000000|s5ZK44000000000000900000099990009999909990099099900099990000999900009999000090999999909999999000555000|s5ZK44000000000000990000099990009999990099009900900099999000999990000999900099999999990099999000555500|s5^M40000000000000999000099999009999990099999999990999999000999990009999999999999999999999999900999990|s5ZS80000000000000000000009000009999000999999009900995999000959900009599000099990000999900009559999992|s5bN00000999000009990000999990999099909990009999900099990000999900009999000099999000999999999900999990|s5bN00000999000009990000999990999099909990009999900099990000999900009999000099999000999999999900999990|s5bQ00000090000099990000990990099009900990009909900099099000999990009909900099099000990999999900999990|s5bQ00000900000099990009999900099009909990099099000999990000999900009999000099990009999999999009999900|s5bP00000999000099999009990995099009959990009599500099990000099900000999000009990000999990009909999992|s5bP00000999000099999009990995099009959990009599500099990000099900000999000009990000999990009909999992|s6b:00000999009999990099999900999999999999999999999999999999999999999999999999999999999999999999999999|s6bQ00999999909999999099999990000000990000009900000099000000990000009900000099000000990000009900000099|s6bQ00999999909999999099999990000000990000009900000099000000990000009900000099000000990000009900000099|s6bP00999999909999999099999999000000990000009900000099000000990000009900000099000000990000000900000009|s6bP00999999909999999099999999000000990000009900000099000000990000009900000099000000990000000900000009|s6bT00999999909999999099999990000009900000099000000990000009900000009000000090000000990000009900000099|s6bP00099999009999999599999995000000950000009900000059000000090000000900000009000000090000000900000009|s6bP00099999009999999599999995000000950000009900000059000000090000000900000009000000090000000900000009|s6bP00999999009999999599999995000000950000009500000095000000950000009500000095000000950000009900000099|s6bS00999999909999999599999990000000900000009000000090000000950000009500000095000000950000009900000007|s6bS00999999909999999599999990000000900000009000000090000000950000009500000095000000950000009900000007|s6bS00999999909999999599999990000000900000009000000090000000950000009500000095000000950000009900000007|s6]950000000000000000099999999999999999999999999999999999999999999999999999999999999999999999999999999|s6bK00999999009999999099999999000009990000099900000999000009990000099900000999000009990000099900000995|s6bK00999999009999999099999999000009990000099900000999000009990000099900000999000009990000099900000995|s6b800999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999|s6bS00999999909999999099999990000099900000099000000090000000990000009900000099000000990000009900000099|s6bS00999999909999999099999990000099900000099000000090000000990000009900000099000000990000009900000099|s6bS00999999909999999099999990000099900000099000000090000000990000009900000099000000990000009900000099|s6bV00090000909999999509999995000000950000009500000095000000950000009500000095000000990000000900000009|s6bV00090009909999999509999995000000950000009500000095000000950000009500000095000000990000000900000009|s6bV00090000909999999509999995000000950000009500000095000000950000009500000095000000990000000900000009|s6bT00999999959999999509999995000009950000009500000095000000950000009500000099000000990000009900000009|s6bT00999999959999999509999995000009950000009500000095000000950000009500000099000000990000009900000009|s6bT00999999959999999509999995000009950000009500000095000000950000009500000099000000990000009900000009|s7bW00999000099990000999900099999000990090009000900090009909900099099000090900000909000009990000099900|s7bY00990000099900000909900009099000090990009500990095009900950099009000090990000999900009990000099900|s7bW00000000059900009999500095095000950950009505900590009005900090090000590900005909000059990000299500|s7b\\00999000999990009909900099099000990990099009900990009909900099099000999900009999000009990000099900|s7b]00999000999990009999900095099000950995099509950990009509900095999000999900000999000009990000099000|s7^W40000000009950009999500099995000950990059509900592009909900099099000990990005999000059990000299700|s7bS00990000099900000999900099999000999999009000990990009909900099099000099900000999000009990000009000|s7^S40000000009900000999000009999000999990009509900095099909900099099000990900000999000009990000059500|s7bW00009000090090000999900099009900990099009000990090009909900009990000099900000999000000990000009000|s7b]00090000050900000599900099099000950999009500990990009909900099099000099900000999000000990000009000|s7bV00090000059900000999900099999000950995009509950990009509900099099000099900000999000005990000059000|s7bZ40000000009990009999900099999509999995099509999995099999950099999000999990000999000009990000079500|s7bV00090000099990000909900009099500990995009900950095009500950099099500090990000909900009999000079900|s7bS00999000099990000999900099009900990099099000090990000999900009999000099900000999000000990000009900|s7bV00990000099900009509900095099009950999099000990990009999900099990000099900000999000009990000099000|s7bW00995000990950009509900595099005900090099000990950005999000059990000599500000995000009950000099500|s8b;00999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999|s8bA00999999009999990099999900000999000009990000099900000999000009990000099900000999000009990000099999|s8bY00000999000009990000099900000999900009099000990990009900950090009509900095099000090990000999000009|s8b900999999999999999999999999999999999999999999999999999999999999999999999999999999999999999900009999|s8bY00000999000009990000099900009999000099099000990990099009900990099009900095990000959900009599000009|s8b;00999000009999990099999900999999009999990099999900999999009999990099999900999999009999990099999999|s8b;00000999009999990099999900999999009999999955599999000999990009999900099999000999990009999900099999|s8bC00009900009999900099999000009999900099999000009990000099900000999000009999000099990000099000000990|s8bV00000090000005900000059900000999000009990000099990009509900095099509950995099000990990009959500009|s8b800999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999|s8b800999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999|s8bS00000090000000900000009900000099000009990000099990000999900009999000990990009900990099009999900099|s8b?00999000009990000099999900999999000009990000099999000999990009999900099999000999990009999900099999|s8bX00000990000009900000099000000990000009990000999900009999000099990000999900099009900990099099000099|s8bA00999900009999000099990000009999000099990000999900009999000099999900999999000099990000999900009999|s8bV00000090000009990000099900000999000009990000099990009909900099099009990995099000950990009599000009|s8bB00999990000099900000999000009999900000999000009995000099990000999900009999000099990000099900000999|s8bW00000995000009950000099500000995000059950000599900009909000099099000900990099005900990059559500097|s9bN00000099990999999909990009990000099900000999000009999900090559999900000009000000090000000900000009|s9b;00999999999999999999999999999999999999999999999999999999999999999900009999000099990000999900009999|s9bQ00009999900099999099909990990000999990009999900099999999990009999900000099000000990000000900000009|s9b>00999999009999990099999900000999000009990000099900000999990009999900099999000999990009999900099999|s9bP00009999000099990099999990999000909990009999900099999999990099999900000099000000990000009900000099|s9bT00099999000999990009999900990009909900099099000990999999900999999000000990000000900000009000000099|s9b;00000999009999999900099999000999990009999900099999000999990009999900099999000999990009999900099999|s9bP00009990000999999099999990990009959900009599555595999999950099999500000095000000990000009900000009|s9bC00009900009999900099999000009999900099999000009990000099900000999000009999000099990000099000000990|s9bO00009990000999990009909900990009909990099009999990099999900000099000000990000009990000099900000095|s9bO00099990009999900099099900900099009990990099999900099999000000990000009900000099900000099000000995|s9]K50000000000000000000999999009000999990000999900009009900990009999900000009000000090000000900000009|s9b800999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999|s9bK00000999009999999099990999999000999990009999900099999999990099999900099999000000990000009900000099|s9b800999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999999|s9bS00009900000099000099999900999099009990099099999990009999900099999000000990000009900000099000000099|s9bS00009900000099000099999900999099009990099099999990009999900099999000000990000009900000099000000099|s9bS00000990000009900000999990999009909990099000999990000999990009999900000099000000990000009900000099|s9bS00009900000099000099999900999099009990099099999990009999900099999000000990000009900000099000000099|s9bA00999900009999000099990000009999000099990000999900009999000099999900999999000099990000999900009999|s9bV00000990000999990009909990999009900990099509999995009999950000009500000095000000950000009900000009|s9bT00009999000999999009900995999009959990009505999995000599950000009500000099000000990000009900000009|s9bT00009999000999999009900995999009950990099505999995000599950000009500000099000000990000009900000009|s9bW00009995000999990009500990995009909950099005999990000999900000059000000595000005950000059500000097';
let ADS = null;
const adBank = () =>
  ADS ||
  (ADS = AD_BANK.split('|')
    .map(x => ({syn: x[0] === 's', c: x[1], ...adUnfeat(x.slice(2))}))
    .concat(((S && S.settings.adUser) || []).map(x => ({u: 1, c: x[0], ...adUnfeat(x.slice(1))}))));
/* the date line sits under the receipt number, or carries the word "date" */
function adReadDate(c, lines, tp) {
  try {
    const L = (lines || []).filter(l => l.bb);
    const tries = [];
    if (tp && tp.dy) tries.push([null, 'tpl']);
    L.forEach((l, i) => {
      const t = l.text.replace(/\s/g, '');
      if (/[A-Z]{2,4}\d{6,}/.test(t) && i < L.length * 0.5) tries.push([l, 'below']);
      if (/التاريخ|تاريخ/.test(arNorm(l.text)) && i < L.length * 0.5) tries.push([l, 'self']);
    });
    let keep = null;
    for (const [l, how] of tries.slice(0, 5)) {
      let y0, y1;
      if (how === 'tpl') {
        const h = (tp.dy[1] - tp.dy[0]) * c.height;
        y0 = Math.max(0, tp.dy[0] * c.height - h * 0.25);
        y1 = Math.min(c.height, tp.dy[1] * c.height + h * 0.25);
      } else {
        const hh = Math.max(8, l.bb.y1 - l.bb.y0);
        y0 = Math.max(0, how === 'below' ? l.bb.y1 - hh * 0.15 : l.bb.y0 - hh * 0.35);
        y1 = Math.min(c.height, how === 'below' ? l.bb.y1 + hh * 1.5 : l.bb.y1 + hh * 0.35);
      }
      if (y1 - y0 < 8) continue;
      const d = document.createElement('canvas');
      d.width = c.width;
      d.height = Math.round(y1 - y0);
      d.getContext('2d').drawImage(c, 0, y0, c.width, y1 - y0, 0, 0, d.width, d.height);
      const o = adGlyphs(d);
      if (!o) continue;
      const D = adDate(o);
      if (D.length !== 1) continue;
      const g = [...D[0].yr, ...D[0].mo, ...D[0].dy].map(adFeat);
      const res = {g, y: [y0 / c.height, y1 / c.height]};
      const r = adDecode(D[0], adBank(), new Date());
      if (r && r.cost < (how === 'tpl' ? 1.6 : 1.4)) return {...res, date: r.date, cost: r.cost};
      if (!keep) keep = res;
    }
    return keep;
  } catch (e) {}
  return null;
}
/* text helpers */
const rcDig = x =>
  String(x)
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/٫/g, '.')
    .replace(/٬/g, ',');
const arNorm = x =>
  rcDig(x)
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
function rcNum(tok, cur) {
  let x = tok.replace(/\s/g, '');
  const C = x.includes(','),
    D = x.includes('.');
  if (C && D) {
    x = x.lastIndexOf(',') > x.lastIndexOf('.') ? x.replace(/\./g, '').replace(',', '.') : x.replace(/,/g, '');
  } else if (C) {
    const p = x.split(',');
    x = p.length > 2 || p[p.length - 1].length === 3 ? x.replace(/,/g, '') : x.replace(',', '.');
  } else if (D) {
    const p = x.split('.');
    if (p.length > 2 || (p[p.length - 1].length === 3 && cur !== 'USD' && cur !== 'EUR')) x = x.replace(/\./g, '');
  }
  const v = parseFloat(x);
  return isFinite(v) ? v : NaN;
}
const RC_NUM = /\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,3})?/g;
const RC_TOT = [
  [4, ['grand total', 'الاجمالي', 'اجمالي']],
  [
    3,
    [
      'net total',
      'total amount',
      'amount due',
      'total due',
      'balance due',
      'total to pay',
      'net amount',
      'الاجمالي',
      'اجمالي',
      'المجموع الكلي',
      'المبلغ الكلي',
      'المبلغ الاجمالي',
      'صافي المبلغ',
      'صافي مبلغ',
      'الصافي',
      'المطلوب',
      'مجموع الفاتوره'
    ]
  ],
  [2, ['total', 'المجموع', 'المجموغ', 'مجموع', 'الكلي', 'الحساب', 'bill amount']],
  [1, ['amount', 'المبلغ', 'sum', 'net', 'صافي']]
];
const RC_EXC = [
  'subtotal',
  'sub total',
  'sub-total',
  'tax',
  'vat',
  'discount',
  'change',
  'cash',
  'paid',
  'tendered',
  'tip',
  'service',
  'card',
  'visa',
  'qty',
  'quantity',
  'items',
  'item',
  'tel',
  'phone',
  'الفرعي',
  'ضريبه',
  'خصم',
  'الباقي',
  'المتبقي',
  'نقدا',
  'نقدي',
  'المدفوع',
  'مدفوع',
  'عدد',
  'الكميه',
  'هاتف',
  'رقم',
  'خدمه'
];
function parseReceipt(text, olines) {
  const BD = /[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
  const LC = new Map((olines || []).map(l => [rcDig(l.text).replace(BD, '').trim(), l.conf]));
  const raw = rcDig(text).replace(BD, '');
  const lines = raw
    .split(/\n/)
    .map(x => x.trim())
    .filter(Boolean);
  const L = lines.map(arNorm);
  const all = arNorm(raw);
  const cur = /\biqd\b|د\.?\s?ع|دينار|ع\.?\s?د/.test(all)
    ? 'IQD'
    : /\$\s?\d+[.,]\d{2}\b|\b\d+[.,]\d{2}\s?\$|\busd\b|دولار/.test(all)
      ? 'USD'
      : /€|\beur\b|يورو/.test(all)
        ? 'EUR'
        : '';
  /* "10035,000": a card slip's "IQD" read as "100" and glued to the number; more than 3 digits before a comma is never a real price */
  const fixG = l => l.replace(/(\d{4,})(?=,\d{3}(?!\d))/g, g => (g.startsWith('100') ? g.slice(3) : g.slice(-3)));
  const nums = l =>
    (
      fixG(
        l.replace(/\b\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}:\d{2}(:\d{2})?\b/g, ' ')
      ).match(RC_NUM) || []
    )
      .map(t => rcNum(t, cur))
      .filter(v => v > 0 && v < 1e10);
  /* a cut-off total ("39,0(") in dinars: the thousands group lost its last zeros */
  const numsT = l =>
    nums(
      cur === 'USD' || cur === 'EUR'
        ? l
        : l.replace(/(\d{1,3}),(\d{1,2})(?=[^\d.,]|$)/g, (m, a, b) => a + ',' + b.padEnd(3, '0'))
    );
  const Lc = L.map(l => l.replace(/\s+/g, ''));
  const hasW = (i, ws) => ws.some(w => L[i].includes(w) || (/[؀-ۿ]/.test(w) && Lc[i].includes(w.replace(/\s+/g, ''))));
  const exc = i => RC_EXC.some(w => L[i].includes(w)) || /\bt[o0][lt]?al\s*q|\bprice\b|disc\s*%|\bqty\b/.test(L[i]);
  let best = null;
  const isSub = l => /اجمالي\s*ال?فر|sub\s*-?\s*tot/.test(l);
  const pool = [];
  let sub = 0,
    disc = false;
  L.forEach((l, i) => {
    if (isSub(l) || isSub(Lc[i])) {
      const ns = nums(lines[i]);
      if (ns.length) sub = Math.max(sub, ...ns);
      return;
    }
    if (/خصم|discount|disc\b|الولاء/.test(l) && /-\s?\d/.test(lines[i])) disc = true;
    if (/نقد|cash|jib|paid|المدفوع/.test(l)) {
      nums(lines[i]).forEach(v => pool.push({v, w: 1}));
    }
    if (exc(i)) return;
    let st = 0;
    for (const [k, ws] of RC_TOT)
      if (hasW(i, ws)) {
        st = k;
        break;
      }
    if (!st) return;
    const free = j => lines[j] && !exc(j) && !isSub(L[j]) && !RC_TOT.some(([, ws]) => hasW(j, ws));
    let ns = numsT(lines[i]);
    if (!ns.length && free(i + 1)) ns = numsT(lines[i + 1]);
    if (!ns.length && free(i - 1)) ns = numsT(lines[i - 1]);
    if (!ns.length) return;
    const v = Math.max(...ns);
    if (v < 250 && cur !== 'USD' && cur !== 'EUR') return;
    const pad = numsT(lines[i]).join() !== nums(lines[i]).join();
    pool.push({v, w: pad ? 1 : st + 1, pad});
    if (!best || st > best.st || (st === best.st && i >= best.i)) best = {st, i, v, pad};
  });
  let amount = best ? best.v : 0;
  /* the subtotal is a check: a total far from it (with no discount line) was misread; take the amount near the subtotal that other lines agree on */
  if (
    sub >= 1000 &&
    amount &&
    !disc &&
    (amount < sub - 300 ||
      amount > sub + 300 ||
      (best.pad && pool.some(c => !c.pad && c.v !== amount && c.v >= sub - 300 && c.v <= sub + 300)))
  ) {
    const near = pool.filter(
      c =>
        c.v >= sub - 300 &&
        c.v <= sub + 300 &&
        !(c.pad && pool.some(d => !d.pad && d.v >= sub - 300 && d.v <= sub + 300))
    );
    if (near.length) {
      const sc = {};
      near.forEach(c => (sc[c.v] = (sc[c.v] || 0) + c.w));
      amount = +Object.keys(sc).sort((a, b) => sc[b] - sc[a] || Math.abs(a - sub) - Math.abs(b - sub))[0];
    }
  }
  /* one misread digit ("16,000" for 15,000): if the same amount appears twice elsewhere, trust that */
  if (amount >= 1000) {
    const cnt = {};
    lines.forEach(l => new Set(nums(l)).forEach(v => (cnt[v] = (cnt[v] || 0) + 1)));
    if ((cnt[amount] || 0) <= 1) {
      const alt = Object.keys(cnt)
        .map(Number)
        .filter(
          v =>
            cnt[v] >= 2 && v !== amount && Math.abs(v - amount) <= amount * 0.2 && levD(String(v), String(amount)) === 1
        );
      if (alt.length === 1) amount = alt[0];
    }
  }
  if (!amount) {
    const cnt = {},
      ok = [];
    lines.forEach((l, i) => {
      if (exc(i)) return;
      if (/\d{7,}/.test(l.replace(/[.,\s]/g, '')) && !/[.,]\d{3}/.test(l)) return;
      nums(l).forEach(v => {
        if (!(v >= 1900 && v <= 2100 && Number.isInteger(v) && !/[.,]/.test(l))) {
          ok.push(v);
          cnt[v] = (cnt[v] || 0) + 1;
        }
      });
    });
    /* no "total" word read: the total is usually printed more than once (total, net, paid) */
    const rep = ok.filter(v => cnt[v] >= 2 && v >= 250);
    amount = rep.length ? Math.max(...rep) : ok.length ? Math.max(...ok) : 0;
  }
  if (cur === 'IQD') amount = Math.round(amount);
  if (cur !== 'USD' && cur !== 'EUR' && amount < 250) amount = 0;
  // date (day/month/year as used in Iraq; year-month-day too)
  let date = '';
  const today = new Date();
  const ok = (y, m, d) => {
    if (y < 100) y += 2000;
    const dt = new Date(y, m - 1, d);
    if (dt.getMonth() !== m - 1 || dt > today || today - dt > 800 * 864e5) return '';
    return ymd(dt);
  };
  const rawD = rcDig(text).replace(BD, ' ');
  let mm = rawD.match(/\b(20\d{2})[\/\-.](\d{1,2})[\/\-.](\d{1,2})\b/);
  if (mm) date = ok(+mm[1], +mm[2], +mm[3]);
  if (!date) {
    mm = rawD.match(/\b(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})\b/);
    if (mm) {
      date = ok(+mm[3], +mm[2], +mm[1]) || ok(+mm[3], +mm[1], +mm[2]);
    }
  }
  /* "10 25 2025 08:26" printed without separators, followed by the time */
  if (!date) {
    mm = rawD.match(/\b(\d{2})\s?(\d{2})\s?(20\d{2})\s+\d{1,2}:\d{2}/);
    if (mm) date = ok(+mm[3], +mm[1], +mm[2]) || ok(+mm[3], +mm[2], +mm[1]);
  }
  /* card terminals print a run like 20251124164716…: year month day hour minute second */
  if (!date) {
    mm = rawD.match(/(?:^|\D)(20[2-3]\d)(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])([01]\d|2[0-3])([0-5]\d)([0-5]\d)/);
    if (mm) date = ok(+mm[1], +mm[2], +mm[3]);
  }
  // shop name: first meaningful line near the top
  let merchant = '';
  for (let [i, l] of lines.slice(0, 6).entries()) {
    let n = L[i];
    if (LC.size && LC.has(l) && LC.get(l) < 65) continue;
    if (/^\s*(name|patient)\b|الاسم|اسم المريض|المريض/.test(n)) continue;
    if (/^اسم\s|اسم\s*ال(فرع|فراع)|الفرع|branch/.test(n)) {
      l = l
        .replace(/^\s*اسم\s*\S{1,6}(\s\S{1,2}(?=\s))?\s*[:：]?/, '')
        .replace(/^.*?(اسم\s*ال(فرع|فراع)|الفرع|branch( name)?)\s*[:：]?/i, '')
        .split(/[«»\-–|\/]/)[0]
        .trim();
      n = arNorm(l);
      if (!l) continue;
    }
    const ar = (l.match(/[؀-ۿ]/g) || []).length,
      la = (l.match(/[a-z]/gi) || []).length;
    if (ar && la && Math.min(ar, la) > Math.max(ar, la) * 0.25) continue;
    if (/\bdate\b|تاريخ|\d[.,]\d{3}|\b\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}\b/.test(n)) break;
    if (
      /receipt|invoice|فاتوره|وصل|ايصال|tel|phone|هاتف|date|تاريخ|www|http|@|vat|tax|ضريبه|رقم|^no\b|cashier|كاشير|street|road|\bst\b|شارع|طريق|حي |منطقه|محله|baghdad|basra|erbil|najaf|karbala|mosul|kirkuk|sulay|بغداد|البصره|بصره|اربيل|النجف|كربلاء|الموصل|كركوك|السليمانيه|الحله|بابل|الناصريه|العماره|الكوت|الديوانيه|السماوه|دهوك|تكريت|الرمادي|بعقوبه|ديالى|الانبار|ذي قار|ميسان|واسط/.test(
        n
      )
    )
      continue;
    const letters = (l.match(/\p{L}/gu) || []).length;
    if (letters < 3 || letters < l.replace(/\s/g, '').length * 0.5) continue;
    merchant = l
      .replace(/[^\p{L}\p{N}&'’\- ]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40);
    if (merchant) break;
  }
  /* the shop's phone number at the top names the shop better than its (often garbled) name */
  let phone = '';
  if (!/\bname\s*:|patient|المريض/.test(all)) {
    const pm = lines
      .slice(0, Math.max(8, (lines.length * 0.3) | 0))
      .join(' ')
      .replace(/[\s-]/g, '')
      .match(/(?<!\d)0?7[3-9]\d{8}(?!\d)/);
    if (pm) phone = pm[0].replace(/^7/, '07');
  }
  return {amount, cur, date, merchant, phone, sub, text};
}
/* a shop learned by its phone number; the reader may get one digit wrong */
function telLearn(ph) {
  if (!ph) return null;
  const L = S.settings.rcptLearn || {};
  if (L['tel:' + ph]) return {k: 'tel:' + ph, ...L['tel:' + ph]};
  for (const k of Object.keys(L))
    if (k.startsWith('tel:') && k.length === ph.length + 4 && levD(k.slice(4), ph) <= 1) return {k, ...L[k]};
  return null;
}
/* category guess: what you saved before for this shop, then keywords */
const RC_KW = {
  cFood: [
    'lunch',
    'dinner',
    'breakfast',
    'غدا',
    'غداء',
    'عشا',
    'عشاء',
    'فطور',
    'ريوك',
    'لفه',
    'سندويش',
    'فلافل',
    'باجه',
    'قوزي',
    'تكه',
    'restaurant',
    'cafe',
    'coffee',
    'pizza',
    'burger',
    'cake',
    'birthday cake',
    'كيك',
    'كيكه',
    'تورته',
    'shawarma',
    'grill',
    'kebab',
    'bakery',
    'supermarket',
    'market',
    'hyper',
    'grocery',
    'groceries',
    'food',
    'kitchen',
    'sweets',
    'juice',
    'meat',
    'chicken',
    'مطعم',
    'كافيه',
    'كوفي',
    'مقهى',
    'قهوه',
    'بيتزا',
    'برجر',
    'برگر',
    'شاورما',
    'مشويات',
    'كباب',
    'فرن',
    'مخبز',
    'صمون',
    'اسواق',
    'سوق',
    'سوبر',
    'ماركت',
    'هايبر',
    'حلويات',
    'عصير',
    'مواد غذائيه',
    'خضار',
    'لحوم',
    'قصاب',
    'دجاج',
    'rice',
    'milk',
    'eggs',
    'bread',
    'sugar',
    'flour',
    'pasta',
    'tuna',
    'cheese',
    'yogurt',
    'butter',
    'pepsi',
    'cola',
    'chips',
    'biscuit',
    'chocolate',
    'apple',
    'banana',
    'tomato',
    'potato',
    'onion',
    'cucumber',
    'grapes',
    'detergent',
    'shampoo',
    'tissue',
    'رز',
    'تمن',
    'حليب',
    'لبن',
    'روب',
    'جبن',
    'جبنه',
    'بيض',
    'خبز',
    'سكر',
    'شاي',
    'زيت',
    'طحين',
    'معكرونه',
    'تونا',
    'افخاذ',
    'لحم',
    'فواكه',
    'خضروات',
    'تفاح',
    'موز',
    'برتقال',
    'عنب',
    'خوخ',
    'طماطه',
    'بطاطا',
    'خيار',
    'بصل',
    'ثوم',
    'فلفل',
    'كزبره',
    'مشروب',
    'بيبسي',
    'كوكاكولا',
    'كولا',
    'شيبس',
    'شوكولاته',
    'بسكت',
    'بسكويت',
    'ايس كريم',
    'معجون',
    'شامبو',
    'صابون',
    'منظف',
    'مسحوق',
    'مناديل',
    'مزيل',
    'معلبات'
  ],
  cSalary: ['salary', 'wage', 'راتب', 'معاش'],
  cClinic: ['clinic', 'patient', 'عياده', 'مريض', 'مراجع', 'كشفيه'],
  cBonus: ['bonus', 'مكافاه', 'حافز', 'عيديه'],
  cInvest: ['profit', 'dividend', 'ارباح', 'استثمار'],
  cRefund: ['refund', 'استرجاع', 'مسترد'],
  cTransport: [
    'fuel',
    'petrol',
    'gasoline',
    'diesel',
    'gas station',
    'taxi',
    'careem',
    'uber',
    'parking',
    'car wash',
    'garage',
    'tyre',
    'tire',
    'oil change',
    'بنزين',
    'بانزين',
    'وقود',
    'محطه وقود',
    'محطه',
    'كاز',
    'تكسي',
    'تاكسي',
    'كريم تاكسي',
    'موقف',
    'غسيل سيارات',
    'مرور',
    'مديريه المرور',
    'المركبات',
    'تسجيل المركبات',
    'اجازات السياقه',
    'سياقه',
    'شراء وقود',
    'تعبئه وقود',
    'كراج',
    'اطارات',
    'تبديل دهن',
    'سياره'
  ],
  cHousing: [
    'electricity',
    'electric',
    'water',
    'rent',
    'generator',
    'maintenance',
    'hardware',
    'furniture',
    'plumbing',
    'كهرباء',
    'ماء',
    'ايجار',
    'مولده',
    'امبير',
    'صيانه',
    'اثاث',
    'مواد بناء',
    'سباك'
  ],
  cShopping: [
    'mall',
    'store',
    'fashion',
    'clothes',
    'clothing',
    'shoes',
    'electronics',
    'boutique',
    'babyshop',
    'baby shop',
    'splash',
    'مول',
    'ملابس',
    'احذيه',
    'البسه',
    'الكترونيات',
    'متجر',
    'بوتيك',
    'عطور'
  ],
  cHealth: [
    'pharmacy',
    'clinic',
    'hospital',
    'lab',
    'laboratory',
    'medical',
    'test charges',
    'تحليل',
    'تحاليل',
    'مختبرات',
    'dental',
    'optical',
    'doctor',
    'medicine',
    'صيدليه',
    'عياده',
    'مستشفى',
    'مستشفي',
    'مختبر',
    'طبي',
    'اسنان',
    'بصريات',
    'دواء',
    'ادويه',
    'طبيب',
    'دكتور'
  ],
  cEdu: [
    'school',
    'university',
    'college',
    'books',
    'book',
    'library',
    'stationery',
    'course',
    'academy',
    'مدرسه',
    'جامعه',
    'كليه',
    'كتب',
    'كتاب',
    'مكتبه',
    'قرطاسيه',
    'دوره',
    'اكاديميه'
  ],
  cFun: [
    'cinema',
    'game',
    'games',
    'park',
    'club',
    'gym',
    'playstation',
    'سينما',
    'العاب',
    'مدينه العاب',
    'نادي',
    'جيم',
    'بلايستيشن'
  ],
  cFamily: ['kids', 'baby', 'toys', 'diapers', 'اطفال', 'طفل', 'دمى', 'حفاضات'],
  cGifts: ['gift', 'flowers', 'florist', 'هدايا', 'هديه', 'ورود', 'زهور', 'تبرع'],
  cPhone: [
    'zain',
    'asiacell',
    'korek',
    'internet',
    'recharge',
    'top up',
    'topup',
    'mobile',
    'زين',
    'اسياسيل',
    'كورك',
    'رصيد',
    'انترنت',
    'موبايل'
  ]
};
const RC_SUB = {
  Groceries: [
    'supermarket',
    'market',
    'hyper',
    'grocery',
    'groceries',
    'اسواق',
    'سوق',
    'سوبر',
    'ماركت',
    'هايبر',
    'مواد غذائيه',
    'خضار',
    'لحوم',
    'قصاب',
    'rice',
    'milk',
    'eggs',
    'bread',
    'sugar',
    'flour',
    'pasta',
    'tuna',
    'cheese',
    'yogurt',
    'butter',
    'pepsi',
    'cola',
    'chips',
    'biscuit',
    'chocolate',
    'apple',
    'banana',
    'tomato',
    'potato',
    'onion',
    'cucumber',
    'grapes',
    'detergent',
    'shampoo',
    'tissue',
    'رز',
    'تمن',
    'حليب',
    'لبن',
    'روب',
    'جبن',
    'جبنه',
    'بيض',
    'خبز',
    'سكر',
    'شاي',
    'زيت',
    'طحين',
    'معكرونه',
    'تونا',
    'افخاذ',
    'لحم',
    'فواكه',
    'خضروات',
    'تفاح',
    'موز',
    'برتقال',
    'عنب',
    'خوخ',
    'طماطه',
    'بطاطا',
    'خيار',
    'بصل',
    'ثوم',
    'فلفل',
    'كزبره',
    'مشروب',
    'بيبسي',
    'كوكاكولا',
    'كولا',
    'شيبس',
    'شوكولاته',
    'بسكت',
    'بسكويت',
    'ايس كريم',
    'معجون',
    'شامبو',
    'صابون',
    'منظف',
    'مسحوق',
    'مناديل',
    'مزيل',
    'معلبات'
  ],
  Restaurants: [
    'lunch',
    'dinner',
    'breakfast',
    'غدا',
    'غداء',
    'عشا',
    'عشاء',
    'فطور',
    'ريوك',
    'لفه',
    'سندويش',
    'فلافل',
    'باجه',
    'قوزي',
    'تكه',
    'restaurant',
    'cafe',
    'coffee',
    'pizza',
    'burger',
    'cake',
    'birthday cake',
    'كيك',
    'كيكه',
    'تورته',
    'shawarma',
    'grill',
    'kebab',
    'مطعم',
    'كافيه',
    'كوفي',
    'مقهى',
    'قهوه',
    'بيتزا',
    'برجر',
    'شاورما',
    'مشويات',
    'كباب'
  ],
  Snacks: ['sweets', 'juice', 'snack', 'nuts', 'حلويات', 'عصير', 'مكسرات', 'بوظه', 'ايس كريم'],
  Fuel: ['fuel', 'petrol', 'gasoline', 'diesel', 'gas station', 'بنزين', 'بانزين', 'وقود', 'محطه', 'كاز'],
  Taxi: ['taxi', 'careem', 'uber', 'تكسي', 'تاكسي', 'كريم تاكسي'],
  Maintenance: [
    'garage',
    'tyre',
    'tire',
    'oil change',
    'car wash',
    'service center',
    'كراج',
    'اطارات',
    'تبديل دهن',
    'غسيل سيارات',
    'صيانه'
  ],
  Rent: ['rent', 'ايجار'],
  Electricity: ['electricity', 'electric', 'generator', 'كهرباء', 'مولده', 'امبير'],
  Water: ['water', 'ماء', 'مياه'],
  Internet: ['internet', 'wifi', 'انترنت'],
  Clothes: ['clothes', 'clothing', 'fashion', 'shoes', 'boutique', 'ملابس', 'البسه', 'احذيه', 'بوتيك'],
  Electronics: ['electronics', 'mobile', 'laptop', 'الكترونيات', 'موبايل', 'لابتوب'],
  Pharmacy: ['pharmacy', 'medicine', 'صيدليه', 'دواء', 'ادويه'],
  Doctor: ['clinic', 'doctor', 'dental', 'hospital', 'عياده', 'طبيب', 'دكتور', 'اسنان', 'مستشفى'],
  Lab: ['lab', 'laboratory', 'مختبر', 'تحليل'],
  Books: ['books', 'book', 'library', 'stationery', 'كتب', 'كتاب', 'مكتبه', 'قرطاسيه'],
  Courses: ['course', 'academy', 'training', 'دوره', 'اكاديميه', 'تدريب']
};
function guessCat(type, r) {
  const cats = S.categories[type] || [];
  if (!cats.length) return null;
  const L = S.settings.rcptLearn || {};
  const mk = arNorm(r.merchant || '')
    .replace(/[^\p{L}\p{N} ]/gu, '')
    .trim();
  const all = arNorm(r.text || '')
    .replace(/\b(phone|tel|mobile|fax)\s*(no\.?)?\s*[:：]/g, ' ')
    .replace(/(رقم\s*)?(الهاتف|هاتف|الموبايل|الهائف)\s*[:：؛]/g, ' ');
  const mer = arNorm(r.merchant || '');
  const learned = k => {
    const v = L[k];
    return v && v.type === type && cats.some(c => c.id === v.catId) ? {catId: v.catId, sub: v.sub} : null;
  };
  const tl = telLearn(r.phone);
  if (tl && learned(tl.k)) return learned(tl.k);
  if (mk && learned(mk)) return learned(mk);
  /* the reader may spell the same shop slightly differently each time: accept 1-2 letters of difference */
  if (mk.length >= 5) {
    const lev = (x, y) => {
      let p = [...Array(y.length + 1).keys()];
      for (let i = 1; i <= x.length; i++) {
        const q = [i];
        for (let j = 1; j <= y.length; j++)
          q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
        p = q;
      }
      return p[y.length];
    };
    let bk = null,
      bd = 9;
    for (const k of Object.keys(L)) {
      if (Math.abs(k.length - mk.length) > 2) continue;
      const d = lev(k, mk);
      if (d < bd) {
        bd = d;
        bk = k;
      }
    }
    if (bk && bd <= (mk.length >= 6 ? 2 : 1) && learned(bk)) return learned(bk);
  }
  const hits = ws =>
    ws.reduce((a, w) => {
      w = arNorm(w);
      if (w.length < 2) return a;
      const re = new RegExp(
        '(^|[^\\p{L}])(?:ال|وال|بال|و|ب)?' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:s|es|ات|ه)?(?=$|[^\\p{L}])',
        'u'
      );
      return a + (re.test(all) ? 1 : 0) + (re.test(mer) ? 3 : 0);
    }, 0);
  const units = (all.match(/\d\s*(?:كغم|كغ|غم|غ|مل|لتر|kg|gm|g|ml|ltr|l)(?![\p{L}])/gu) || []).length;
  let best = null;
  for (const c of cats) {
    const ws = [...(RC_KW[c.key] || []), c.name || '', nm(c)];
    let sc = hits(ws);
    let sub = '',
      sbest = 0;
    for (const sname of c.subs || []) {
      const h = hits([...(RC_SUB[sname] || []), sname, subT(sname)]);
      if (h > sbest) {
        sbest = h;
        sub = sname;
      }
    }
    if (c.key === 'cFood' && units >= 3) {
      sc += 2;
      if ((c.subs || []).includes('Groceries') && sub !== 'Restaurants') {
        sub = 'Groceries';
      }
    }
    sc += sbest;
    if (sc > 0 && (!best || sc > best.sc)) best = {sc, catId: c.id, sub};
  }
  return best;
}
