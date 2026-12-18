/* ================= 22. Price tracker ================= */
/* each record: {id,k,name,q,size,unit,p,up,d,shop,cur,tx}
   p = price of one piece (or of 1 kg for items sold by weight), up = price per kg / litre when the pack size is known */
const PU = {kg: 'كغم', l: 'لتر'};
function pSize(name) {
  const n = rcDig(arNorm(name)).replace(/(\d),(\d)/g, '$1.$2');
  let m = n.match(/(\d+(?:\.\d+)?)\s*(كغم|كغ|كيلو|kg|kilo)(?![\p{L}])/u);
  if (m) return {size: +m[1], unit: 'kg'};
  m = n.match(/(\d+(?:\.\d+)?)\s*(غم|غرام|غ|gm|gr|g)(?![\p{L}])/u);
  if (m && +m[1] >= 5) return {size: +m[1] / 1000, unit: 'kg'};
  m = n.match(/(\d+(?:\.\d+)?)\s*(مل|ml)(?![\p{L}])/u);
  if (m && +m[1] >= 50) return {size: +m[1] / 1000, unit: 'l'};
  m = n.match(/(\d+(?:\.\d+)?)\s*(لتر|ltr|l)(?![\p{L}])/u);
  if (m) return {size: +m[1], unit: 'l'};
  return null;
}
/* the item's identity: words only (no sizes, numbers or noise), then any merge the user made */
function pKey(name) {
  const k = NK(
    rcDig(name)
      .replace(/\d+(\.\d+)?\s*(كغم|كغ|كيلو|غم|غرام|غ|مل|لتر|kg|gm|gr|g|ml|ltr|l)(?![\p{L}])/giu, ' ')
      .replace(/\d+/g, ' ')
  );
  return k;
}
const pCanon = k => {
  const A = S.priceAlias || {};
  let g = 0;
  while (A[k] && g++ < 5) k = A[k];
  return k;
};
function pRecord(it, meta) {
  const sz = pSize(it.name);
  const q = +it.qty || 1,
    tot = +it.total || 0;
  const byW = q % 1 !== 0;
  const p = byW ? +it.price || tot / q : tot / q;
  const r = {
    id: uid(),
    k: pCanon(pKey(it.name)),
    name: it.name.trim().slice(0, 48),
    q,
    p: Math.round(p * 100) / 100,
    d: meta.d,
    shop: (meta.shop || '').slice(0, 30),
    cur: meta.cur,
    tx: meta.tx || ''
  };
  if (byW) {
    r.unit = 'kg';
    r.up = r.p;
  } else if (sz && sz.size > 0) {
    r.size = sz.size;
    r.unit = sz.unit;
    r.up = Math.round(r.p / sz.size);
  }
  return r;
}
const pVal = r => r.up || r.p;
/* built once per save: many screens ask for the same groups */
let pMemo = null;
function pGroups() {
  const P = S.prices || [];
  let sig = P.length + '|' + MAIN() + '|' + JSON.stringify(S.priceNames || {}) + JSON.stringify(S.settings.rates || {});
  for (const r of P) sig += '\u0001' + r.k + r.d + r.p;
  if (pMemo && pMemo.S === S && pMemo.sig === sig) return pMemo.G.slice();
  const G = pGroups0();
  pMemo = {S, sig, G};
  return G.slice();
}
function pGroups0() {
  const g = {};
  for (const r of S.prices || []) {
    const k = pCanon(r.k);
    (g[k] = g[k] || []).push(r);
  }
  return Object.entries(g).map(([k, l]) => {
    l.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
    const z = l[l.length - 1],
      f = l[0];
    const bu = l.every(r => r.up > 0);
    const pv = r => (bu ? r.up : r.p);
    const vs = l.map(r => conv(pv(r), r.cur));
    const byShop = {};
    l.forEach(r => {
      const s = r.shop || '—';
      const v = conv(pv(r), r.cur);
      if (!byShop[s] || v < byShop[s].v) byShop[s] = {v, d: r.d};
    });
    return {
      k,
      l,
      z,
      f,
      name: (S.priceNames || {})[k] || z.name,
      min: Math.min(...vs),
      max: Math.max(...vs),
      avg: vs.reduce((a, b) => a + b, 0) / vs.length,
      ch: l.length > 1 && pv(f) > 0 ? conv(pv(z), z.cur) / conv(pv(f), f.cur) - 1 : 0,
      shops: Object.entries(byShop).sort((a, b) => a[1].v - b[1].v),
      unit: bu ? z.unit || 'kg' : '',
      pv,
      vs
    };
  });
}
/* same item? word by word, forgiving 1–2 misread letters per word (the reader rarely spells a name the same way twice) */
function pSim(a, b) {
  if (a === b) return 1;
  const A = a.split(' ').filter(w => w.length >= 2),
    B = b.split(' ').filter(w => w.length >= 2);
  if (!A.length || !B.length) return 0;
  const eq = (x, y) =>
    x === y ||
    (x.length >= 4 && y.length >= 4 && levD(x, y) <= (Math.min(x.length, y.length) >= 7 ? 2 : 1)) ||
    (x.length >= 5 && y.length >= 5 && (x.startsWith(y) || y.startsWith(x))) ||
    (x.length >= 4 && y.length >= 4 && skEq(x, y));
  let hit = 0,
    long = 0;
  const used = new Set(),
    ua = [];
  for (const x of A) {
    const j = B.findIndex((y, i) => !used.has(i) && eq(x, y));
    if (j >= 0) {
      used.add(j);
      hit++;
      if (x.length >= 4) long++;
    } else ua.push(x);
  }
  if (!long) return 0;
  let sc = hit / Math.min(A.length, B.length);
  if (Math.max(A.length, B.length) >= 3 && hit < 2) sc = Math.min(sc, 0.5);
  /* the same product in another variant (zero, light, spicy, another flavour or colour) is a different item */
  const ub = B.filter((y, i) => !used.has(i)),
    V = pVar(),
    isV = w => V.has(w) || V.has(w.replace(/^(ال|بال|و)/, ''));
  if (ua.some(isV) || ub.some(isV)) return Math.min(sc, 0.3);
  const xa = ua.filter(w => w.length >= 3).length,
    xb = ub.filter(w => w.length >= 3).length,
    xm = Math.max(xa, xb);
  if (xm >= 2 && xm >= hit * 0.6) return Math.min(sc, 0.5);
  return sc;
}
const PVAR =
  'zero زيرو light لايت diet دايت قليل قليله low منزوع منزوعه خالي خاليه free بدون sugarfree حار حاره hot spicy كبير كبيره large big صغير صغيره small وسط medium جامبو jumbo ميني mini عائلي family اقتصادي دبل double كامل full مدخن مقلي مشوي مجمد frozen عضوي organic فانيلا vanilla شوكولا شوكولاته شوكلت chocolate choco فراوله strawberry مانجو mango برتقال orange ليمون lemon تفاح apple موز banana عنب grape اناناس خوخ peach كرز cherry رمان نعناع mint كراميل caramel قهوه coffee ابيض white اسود black احمر red اخضر green اصفر yellow بني brown اسمر';
let _pVar;
const pVar = () =>
  _pVar ||
  (_pVar = new Set(
    PVAR.split(' ')
      .map(w => NK(w))
      .filter(Boolean)
  ));
const pNoK = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
const pNoHas = (a, b) => !!(S.pNoMerge && S.pNoMerge.includes(pNoK(a, b)));
function pNoAdd(a, b) {
  const l = (S.pNoMerge = S.pNoMerge || []);
  const x = pNoK(a, b);
  if (!l.includes(x)) l.push(x);
  if (l.length > 800) l.shift();
}
/* once: undo automatic merges that the stricter rule now calls different (groups you merged by hand are left alone) */
function pSplitOld() {
  const A = S.priceAlias || {},
    hand = new Set(Object.values(A));
  let n = 0;
  for (const g of pGroups()) {
    if (hand.has(g.k)) continue;
    const made = [];
    for (const r of g.l) {
      const own = pKey(r.name);
      if (own.length < 3 || own === g.k || pCanon(own) === g.k || pSim(own, g.k) >= 0.66) continue;
      const nk = made.find(x => pSim(own, x) >= 0.66) || own;
      if (!made.includes(nk)) made.push(nk);
      r.k = nk;
      pNoAdd(nk, g.k);
      n++;
    }
  }
  return n;
}
function pFind(name) {
  const k = pCanon(pKey(name));
  if (k.length < 3) return null;
  const G = pGroups();
  const ex = G.find(g => g.k === k);
  if (ex) return ex;
  let best = null,
    bs = 0;
  for (const g of G) {
    if (pNoHas(k, g.k)) continue;
    const v = Math.max(pSim(k, g.k), levD(k, g.k) <= 2 && k.length >= 6 ? 1 : 0);
    if (v > bs) {
      bs = v;
      best = g;
    }
  }
  return bs >= 0.66 ? best : null;
}
/* personal inflation: how much the things YOU buy changed, weighted by what you spend on them */
function pInflation(days) {
  const from = dAgo(days),
    G = pGroups();
  let w = 0,
    s = 0,
    n = 0;
  for (const g of G) {
    const old = g.l.filter(r => r.d <= from);
    const base = old.length ? old[old.length - 1] : g.l[0].d <= dAgo(Math.round(days * 0.5)) ? g.l[0] : null;
    if (!base || base === g.z) continue;
    const a = conv(g.pv(base), base.cur),
      b = conv(g.pv(g.z), g.z.cur);
    if (!(a > 0)) continue;
    const wt = g.l.reduce((x, r) => x + conv(r.p * (r.q || 1), r.cur), 0);
    s += wt * (b / a - 1);
    w += wt;
    n++;
  }
  return n ? {pct: (s / w) * 100, n} : null;
}
function spark(vals, w = 110, h = 30) {
  if (vals.length < 2) return '';
  const mx = Math.max(...vals),
    mn = Math.min(...vals),
    sp = mx - mn || 1;
  const pts = vals
    .map((v, i) => `${((i / (vals.length - 1)) * w).toFixed(1)},${(h - 3 - ((v - mn) / sp) * (h - 6)).toFixed(1)}`)
    .join(' ');
  const up = vals[vals.length - 1] > vals[0];
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><polyline points="${pts}" fill="none" stroke="${up ? 'var(--exp)' : 'var(--inc)'}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
const pFmt = (v, g) => fmt(v) + (g && g.unit ? ' / ' + (L() === 'ar' ? PU[g.unit] : g.unit) : '');
function pctTag(x) {
  if (!x || Math.abs(x) < 0.005) return `<span class="ptag">=</span>`;
  const p = Math.round(x * 100);
  return `<span class="ptag ${p > 0 ? 'up' : 'down'}">${p > 0 ? '▲' : '▼'} ${Math.abs(p)}%</span>`;
}

/* ---- smart shopping list: learns how often you buy each thing and when you usually shop ---- */
function smartData() {
  const today = todayS(),
    t0 = parseD(today).getTime(),
    DAY = 864e5;
  const SM = (S.smart = S.smart || {});
  const done = SM.done || {},
    snz = SM.snooze || {},
    mute = SM.mute || [];
  const med = a => {
    const b = a.slice().sort((x, y) => x - y);
    const m = b.length >> 1;
    return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
  };
  const out = [];
  let learning = 0;
  const from120 = dAgo(120);
  const series = (key, kind, name, days, extra) => {
    const ds = Object.keys(days).sort();
    if (ds.length < 2) {
      if (ds.length === 1 && ds[0] >= from120) learning++;
      return;
    }
    const gaps = [];
    for (let i = 1; i < ds.length; i++) gaps.push(Math.round((parseD(ds[i]) - parseD(ds[i - 1])) / DAY));
    const g = gaps.slice(-8);
    const iv = Math.round(med(g));
    if (!(iv >= 1) || iv > 120) return;
    const mean = g.reduce((a, b) => a + b, 0) / g.length,
      sd = Math.sqrt(g.reduce((a, b) => a + (b - mean) ** 2, 0) / g.length),
      cv = mean ? sd / mean : 1;
    let last = ds[ds.length - 1];
    const dn = done[key];
    if (dn && dn > last) last = dn;
    const since = Math.round((t0 - parseD(last)) / DAY);
    if (since > Math.max(45, iv * 3.5)) return; /* you stopped buying it */
    const due = ymd(new Date(parseD(last).getTime() + iv * DAY));
    const left = Math.round((parseD(due) - t0) / DAY);
    const conf = Math.max(0.15, Math.min(0.97, (1 - Math.min(cv, 1)) * 0.6 + (Math.min(ds.length, 8) / 8) * 0.4));
    out.push({
      key,
      kind,
      name,
      ds,
      iv,
      conf,
      last,
      since,
      due,
      left,
      qty: med(ds.map(d => days[d])),
      doneToday: dn === today,
      muted: mute.includes(key),
      snoozed: snz[key] && snz[key] > today ? snz[key] : null,
      ...extra
    });
  };
  const G = pGroups(),
    gk = new Set();
  for (const g of G) {
    const days = {};
    g.l.forEach(r => {
      days[r.d] = (days[r.d] || 0) + (+r.q || 1);
    });
    gk.add(NK(g.name));
    gk.add(g.k);
    const z = g.z;
    series('p:' + g.k, 'item', g.name, days, {
      pk: g.k,
      unit: z.unit === 'kg' && !z.size ? 'kg' : '',
      price: conv(z.p, z.cur),
      cheap: g.shops.length > 1 && g.shops[0][0] !== '—' ? g.shops[0][0] : '',
      shop: z.shop || ''
    });
  }
  /* things you log as one expense with the same note, e.g. bread, gas, fuel */
  const by = {};
  for (const t of S.tx) {
    if (t.type !== 'exp' || t.recId || t.loanId || t.splitId || (t.items && t.items.length > 1)) continue;
    const k = NK(t.note);
    if (k.length < 2 || gk.has(k)) continue;
    const e = (by[k] = by[k] || {n: t.note.trim(), d: '', days: {}, amts: [], cat: t.catId});
    e.days[t.date] = (e.days[t.date] || 0) + 1;
    e.amts.push(conv(t.amount, txCur(t)));
    if (t.date >= e.d) {
      e.d = t.date;
      e.n = t.note.trim();
      e.cat = t.catId;
      e.shop = t.shop || e.shop;
    }
  }
  for (const [k, e] of Object.entries(by)) {
    if (Object.keys(e.days).length < 3) continue;
    series('n:' + k, 'tx', e.n, e.days, {price: med(e.amts), cat: e.cat, shop: e.shop || '', cheap: ''});
  }
  /* when and where you shop */
  const trips = {},
    shopN = {};
  for (const r of S.prices || []) {
    if (r.d < from120) continue;
    trips[r.d] = 1;
    if (r.shop) shopN[r.shop] = (shopN[r.shop] || 0) + 1;
  }
  const basket = {};
  for (const t of S.tx) {
    if (t.type === 'exp' && t.date >= from120 && ((t.items && t.items.length) || trips[t.date])) {
      trips[t.date] = 1;
      basket[t.date] = (basket[t.date] || 0) + conv(t.amount, txCur(t));
      if (t.shop) shopN[t.shop] = (shopN[t.shop] || 0) + 2;
    }
  }
  const td = Object.keys(trips).sort();
  const wd = [0, 0, 0, 0, 0, 0, 0];
  td.forEach(d => wd[parseD(d).getDay()]++);
  const best = wd.indexOf(Math.max(...wd));
  const usualDay = td.length >= 4 && wd[best] / td.length >= 0.3 ? best : -1;
  const tg = [];
  for (let i = 1; i < td.length; i++) tg.push((parseD(td[i]) - parseD(td[i - 1])) / DAY);
  const tripGap = tg.length >= 2 ? Math.max(1, Math.round(med(tg))) : 0;
  let next = null;
  if (usualDay >= 0) {
    const d = parseD(today);
    while (d.getDay() !== usualDay) d.setDate(d.getDate() + 1);
    next = ymd(d);
  } else if (tripGap && td.length) {
    const d = new Date(parseD(td[td.length - 1]).getTime() + tripGap * DAY);
    next = ymd(d < parseD(today) ? parseD(today) : d);
  }
  const toTrip = next ? Math.round((parseD(next) - t0) / DAY) : 3;
  /* shopping today: buy what runs out before the trip after this one */
  const horizon = toTrip === 0 ? Math.max(1, (usualDay >= 0 ? 7 : tripGap || 7) - 1) : toTrip;
  const usualShop = Object.entries(shopN).sort((a, b) => b[1] - a[1])[0];
  const bv = Object.values(basket);
  out.forEach(x => {
    x.grp = x.left < 0 ? 'over' : x.left === 0 ? 'now' : x.left <= horizon ? 'trip' : x.left <= 7 ? 'week' : 'later';
  });
  out.sort((a, b) => a.left - b.left || b.conf - a.conf);
  return {
    list: out,
    learning,
    wd,
    usualDay,
    next,
    toTrip,
    tripGap,
    trips: td.length,
    usualShop: usualShop ? usualShop[0] : '',
    basket: bv.length ? bv.reduce((a, b) => a + b, 0) / bv.length : 0,
    today
  };
}
function smDur(n) {
  n = Math.abs(Math.round(n));
  return n === 1 ? T('smDay1') : n >= 14 && n % 7 <= 1 ? T('smWeeks', Math.round(n / 7)) : T('smDays', n);
}
function smQty(x) {
  if (x.unit === 'kg') return rd2(x.qty) + ' ' + (L() === 'ar' ? 'كغم' : 'kg');
  const q = Math.round(x.qty * 10) / 10;
  return q > 1 ? '×' + q : '';
}
function smCol(x) {
  return x.grp === 'over'
    ? 'var(--exp)'
    : x.grp === 'now'
      ? 'var(--s2)'
      : x.grp === 'trip'
        ? 'var(--s4)'
        : x.grp === 'week'
          ? 'var(--s7)'
          : 'var(--s3)';
}
function smTimeline(x) {
  const W = 300,
    H = 46,
    DAY = 864e5;
  const t0 = parseD(x.ds[Math.max(0, x.ds.length - 8)]).getTime(),
    t1 = Math.max(parseD(x.due).getTime(), parseD(todayS()).getTime());
  const span = Math.max(1, t1 - t0);
  const rtl = L() === 'ar',
    X0 = d => 34 + ((W - 68) * (parseD(d).getTime() - t0)) / span,
    X = d => (rtl ? W - X0(d) : X0(d));
  let g = `<line class="ax" x1="10" x2="${W - 10}" y1="22" y2="22"/>`;
  const tx = X(todayS());
  g += `<line class="td" x1="${tx}" x2="${tx}" y1="8" y2="36"/><text x="${tx}" y="45" text-anchor="middle">${T('smToday')}</text>`;
  x.ds.slice(-8).forEach((d, i) => {
    g += `<circle class="dt" style="animation-delay:${i * 0.05}s" cx="${X(d).toFixed(1)}" cy="22" r="5.5"/>`;
  });
  const nx = X(x.due);
  g += `<rect class="nx" x="${nx - 5}" y="17" width="10" height="10" rx="2" transform="rotate(45 ${nx} 22)"/>`;
  g += `<text x="${X(x.ds[Math.max(0, x.ds.length - 8)])}" y="10" text-anchor="middle">${esc(fdate(x.ds[Math.max(0, x.ds.length - 8)]).replace(/\s*\d{4}$/, ''))}</text><text x="${nx}" y="10" text-anchor="middle">${T('smNext')}</text>`;
  return `<svg class="sltl" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${g}</svg>`;
}
function renderSmart() {
  const D = smartData();
  const f = U.smF || 'next';
  const today = D.today;
  const act = D.list.filter(x => !x.muted && !x.snoozed && !x.doneToday);
  const done = D.list.filter(x => x.doneToday && !x.muted);
  const hid = D.list.filter(x => x.muted || x.snoozed);
  const nextL = act.filter(x => ['over', 'now', 'trip'].includes(x.grp)),
    weekL = act.filter(x => x.left <= 7),
    shown = f === 'next' ? nextL : f === 'week' ? weekL : act;
  const est = nextL.reduce(
    (a, x) => a + (x.price || 0) * (x.unit === 'kg' ? x.qty : Math.max(1, Math.round(x.qty))),
    0
  );
  const tot = nextL.length + done.length,
    pct = tot ? done.length / tot : 0,
    C = 2 * Math.PI * 30;
  const nextTxt = D.next
    ? D.next === today
      ? T('smToday')
      : WD(parseD(D.next).getDay()) + ' ' + fdate(D.next).replace(/\s*\d{4}$/, '')
    : '';
  $('summary').style.display = 'grid';
  $('summary').innerHTML =
    `<div>${T('smDueN')}<b class="${nextL.some(x => x.grp === 'over') ? 'exp' : ''}">${nextL.length}</b></div><div>${T('smEstL')}<b>${est ? fmt(est) : '—'}</b></div><div>${T('smFNext')}<b>${D.next ? (D.next === today ? T('smToday') : D.toTrip === 1 ? T('smTmrw') : WD(parseD(D.next).getDay())) : '—'}</b></div>`;
  const grpT = {over: 'smGOver', now: 'smGNow', trip: 'smGTrip', week: 'smGWeek', later: 'smGLater'};
  const row = (x, i) => {
    const c = smCol(x);
    const pr = Math.min(100, Math.max(4, (x.since / x.iv) * 100));
    const q = smQty(x);
    const pill = x.doneToday
      ? T('smBought')
      : x.left < 0
        ? T('smLate', smDur(x.left))
        : x.left === 0
          ? T('smDueT')
          : T('smIn', smDur(x.left));
    const lastT = x.since === 0 ? T('smToday') : x.since === 1 ? T('smYest') : T('smAgo', smDur(x.since));
    const cost = x.price ? fmt(x.price * (x.unit === 'kg' ? x.qty : Math.max(1, Math.round(x.qty)))) : '';
    const op = U.smOpen === x.key && !x.doneToday;
    return `<div class="sli${x.doneToday ? ' done' : ''}${op ? ' open' : ''}" data-smk="${esc(x.key)}" style="--c:${c};animation-delay:${Math.min(i, 14) * 0.03}s"><button type="button" class="slchk noic" data-smchk="${esc(x.key)}" aria-label="${T('smBought')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>
      <div class="grow"><b>${esc(x.name)}${q ? `<span class="slq">${esc(q)}</span>` : ''}</b><div class="muted">${T('smEvery', smDur(x.iv))} · ${T('smLast', lastT)}${x.kind === 'tx' ? ' · ' + T('smKindTx') : ''}</div>${x.doneToday ? '' : `<div class="slcyc"><i style="width:${pr.toFixed(0)}%"></i></div>`}</div>
      <div class="slr"><span class="slpill">${pill}</span>${cost ? `<small>~${cost}</small>` : ''}</div></div>
      ${
        x.doneToday
          ? ''
          : `<div class="sldet${op ? ' show' : ''}" style="--c:${c}">${smTimeline(x)}
        <div class="dndg"><div><small>${T('smIvL')}</small><b>${smDur(x.iv)}</b></div><div><small>${T('smConf')}</small><b>${Math.round(x.conf * 100)}%</b></div><div><small>${x.cheap ? T('smCheapL') : T('smLastP')}</small><b>${x.cheap ? esc(x.cheap) : x.price ? fmt(x.price) : '—'}</b></div></div>
        <div class="slacts"><button type="button" class="btn ghost sm" data-smsn="${esc(x.key)}|3">${T('smSn3')}</button><button type="button" class="btn ghost sm" data-smsn="${esc(x.key)}|7">${T('smSn7')}</button><button type="button" class="btn ghost sm" data-smmute="${esc(x.key)}">${T('smMute')}</button>${x.pk ? `<button type="button" class="btn ghost sm" data-smph="${esc(x.pk)}">${T('smHist')}</button>` : ''}</div></div>`
      }`;
  };
  let body = '',
    lastG = '',
    i = 0;
  for (const x of shown) {
    if (x.grp !== lastG) {
      lastG = x.grp;
      body += `<div class="smg" style="--c:${smCol(x)}">${T(grpT[x.grp])}</div>`;
    }
    body += row(x, i++);
  }
  const rh =
    D.trips >= 3
      ? `<div class="card"><h3>${T('smRhythm')} <span class="muted">${T('smTripsW', D.trips)}</span></h3><div class="smrh">${D.wd
          .map((v, d) => {
            const mx = Math.max(...D.wd, 1);
            return `<div class="${d === D.usualDay ? 'on' : ''}"><em>${v || ''}</em><i style="height:${Math.max(4, (v / mx) * 62)}px;animation-delay:${d * 0.04}s"></i><small>${esc(WD(d))}</small></div>`;
          })
          .join('')}</div>
    <div style="padding:8px 14px 12px" class="muted">${[D.usualDay >= 0 ? T('smDayUsual', WD(D.usualDay)) : '', D.tripGap ? T('smTripGap', smDur(D.tripGap)) : '', D.basket ? T('smBasket', fmt(D.basket)) : ''].filter(Boolean).join(' · ')}</div></div>`
      : '';
  if (!D.list.length) {
    $('main').innerHTML =
      `<div class="smhero"><div class="row"><div class="grow"><h3>${T('smT')}</h3><small>${T('smNone')}</small>${D.learning ? `<small>${T('smLearn', D.learning)}</small>` : ''}</div></div></div>${rh}`;
    return;
  }
  $('main').innerHTML =
    `<div class="smhero"><div class="row"><svg class="smring" viewBox="0 0 76 76"><circle class="bk" cx="38" cy="38" r="30"/><circle class="fg" cx="38" cy="38" r="30" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct)).toFixed(1)}"/><text x="38" y="${tot ? 37 : 44}" text-anchor="middle" font-size="${tot ? 20 : 22}">${nextL.length}</text>${tot ? `<text x="38" y="52" text-anchor="middle" font-size="10" font-weight="600" opacity=".85">${done.length}/${tot}</text>` : ''}</svg>
    <div class="grow"><h3>${T('smT')}</h3><small>${D.next ? T('smTrip', esc(nextTxt)) + (D.usualShop ? ' · ' + T('smTripAt', esc(D.usualShop)) : '') : T('smSub')}</small>${est ? `<small><b>${T('smEst', fmt(est))}</b></small>` : ''}</div></div>
    <div class="smbtns"><button type="button" class="btn noic" id="smShare">${icSvg('share-2')} ${T('smShare')}</button><button type="button" class="btn noic" id="smToList">${icSvg('shopping-cart')} ${T('smToList')}</button></div></div>
   <div class="smchips">${[
     ['next', 'smFNext', nextL.length],
     ['week', 'smFWeek', weekL.length],
     ['all', 'smFAll', act.length]
   ]
     .map(([k, l, n]) => `<span class="chip ${f === k ? 'on' : ''}" data-smf="${k}">${T(l)}<b>${n}</b></span>`)
     .join('')}</div>
   <div class="card" id="smCard">${body || `<div class="empty" style="padding:22px 14px">${T('smEmpty')}</div>`}
     ${done.length ? `<div class="smg" style="--c:var(--inc)">${T('smBought')}</div>${done.map(row).join('')}` : ''}</div>
   ${D.learning ? `<div class="muted" style="margin:-4px 4px 12px">${T('smLearn', D.learning)}</div>` : ''}
   ${rh}
   ${hid.length ? `<details class="card" style="padding:10px 14px"><summary class="muted" style="cursor:pointer">${T('smHidden', hid.length)}</summary><div class="list" style="margin-top:6px">${hid.map(x => `<div class="li"><div class="grow"><b>${esc(x.name)}</b>${x.snoozed ? `<div class="muted">${T('smSnoozed', fdate(x.snoozed))}</div>` : ''}</div><button type="button" class="btn ghost sm" data-smshow="${esc(x.key)}">${T('smShow')}</button></div>`).join('')}</div></details>` : ''}
   <div class="muted" style="margin:0 4px">${T('smSub')}</div>`;
  const SM = S.smart;
  const M = $('main');
  M.querySelectorAll('[data-smf]').forEach(
    b =>
      (b.onclick = () => {
        U.smF = b.dataset.smf;
        U.smOpen = null;
        haptic('light');
        render();
      })
  );
  M.querySelectorAll('[data-smk]').forEach(
    r =>
      (r.onclick = e => {
        if (e.target.closest('[data-smchk]')) return;
        const k = r.dataset.smk;
        const it = D.list.find(x => x.key === k);
        if (!it || it.doneToday) return;
        const open = U.smOpen === k;
        M.querySelectorAll('.sli.open').forEach(x => x.classList.remove('open'));
        M.querySelectorAll('.sldet.show').forEach(x => x.classList.remove('show'));
        U.smOpen = open ? null : k;
        if (!open) {
          r.classList.add('open');
          const d = r.nextElementSibling;
          if (d && d.classList.contains('sldet')) {
            d.classList.add('show');
            setTimeout(() => {
              const bb = d.getBoundingClientRect();
              if (bb.bottom > innerHeight - 80)
                window.scrollBy({top: bb.bottom - innerHeight + 100, behavior: 'smooth'});
            }, 380);
          }
        }
        haptic('light');
      })
  );
  M.querySelectorAll('[data-smchk]').forEach(
    b =>
      (b.onclick = e => {
        e.stopPropagation();
        const k = b.dataset.smchk;
        const it = D.list.find(x => x.key === k);
        if (!it) return;
        SM.done = SM.done || {};
        const r = b.closest('.sli');
        if (it.doneToday) {
          delete SM.done[k];
          save();
          haptic('light');
          render();
          return;
        }
        const prev = SM.done[k];
        r.style.setProperty('--dir', document.documentElement.dir === 'rtl' ? -1 : 1);
        r.classList.add('ck');
        haptic('success');
        setTimeout(() => {
          SM.done[k] = today;
          save();
          U.smOpen = null;
          render();
          const nx = ymd(new Date(parseD(today).getTime() + it.iv * 864e5));
          toast(T('smGot', fdate(nx)));
        }, 420);
        void prev;
      })
  );
  M.querySelectorAll('[data-smsn]').forEach(
    b =>
      (b.onclick = e => {
        e.stopPropagation();
        const [k, n] = b.dataset.smsn.split('|');
        SM.snooze = SM.snooze || {};
        SM.snooze[k] = dAgo(-+n);
        save();
        U.smOpen = null;
        haptic('light');
        render();
        toast(T('smSnoozed', fdate(SM.snooze[k])));
      })
  );
  M.querySelectorAll('[data-smmute]').forEach(
    b =>
      (b.onclick = e => {
        e.stopPropagation();
        SM.mute = SM.mute || [];
        if (!SM.mute.includes(b.dataset.smmute)) SM.mute.push(b.dataset.smmute);
        save();
        U.smOpen = null;
        render();
      })
  );
  M.querySelectorAll('[data-smshow]').forEach(
    b =>
      (b.onclick = () => {
        const k = b.dataset.smshow;
        SM.mute = (SM.mute || []).filter(x => x !== k);
        if (SM.snooze) delete SM.snooze[k];
        save();
        render();
      })
  );
  M.querySelectorAll('[data-smph]').forEach(
    b =>
      (b.onclick = e => {
        e.stopPropagation();
        priceItem(b.dataset.smph);
      })
  );
  const listTxt = () => {
    const l = nextL.length ? nextL : shown;
    return (
      T('smShareH') +
      (D.next ? ' — ' + nextTxt : '') +
      '\n' +
      l.map(x => '☐ ' + x.name + (smQty(x) ? ' ' + smQty(x) : '')).join('\n') +
      (est ? '\n' + T('smEst', plain(fmt(est))) : '')
    );
  };
  $('smShare').onclick = async () => {
    const txt = listTxt();
    try {
      if (navigator.share) {
        await navigator.share({title: T('smShareH'), text: txt});
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(txt);
      toast(T('smCopied'));
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = txt;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        toast(T('smCopied'));
      } catch (e2) {}
      ta.remove();
    }
  };
  $('smToList').onclick = () => {
    const ks = (nextL.length ? nextL : shown).filter(x => x.pk).map(x => x.pk);
    S.shopList = [...new Set([...(S.shopList || []).map(pCanon), ...ks])];
    save();
    haptic('success');
    toast(T('smAdded', ks.length));
  };
}
function renderPrices() {
  const G = pGroups();
  const q = NK(U.prQ || '');
  const sort = U.prSort || 'recent';
  const list = (S.shopList || []).map(pCanon);
  let l = G.filter(g => !q || g.k.includes(q) || NK(g.name).includes(q));
  l.sort(
    sort === 'up'
      ? (a, b) => b.ch - a.ch
      : sort === 'down'
        ? (a, b) => a.ch - b.ch
        : sort === 'often'
          ? (a, b) => b.l.length - a.l.length
          : (a, b) => (a.z.d < b.z.d ? 1 : -1)
  );
  const i3 = pInflation(90),
    i12 = pInflation(365);
  const L2 = G.filter(g => list.includes(g.k));
  const est = L2.reduce((a, g) => a + conv(g.z.p, g.z.cur), 0);
  const shopTot = {};
  const allShops = [...new Set(L2.flatMap(g => g.shops.map(s => s[0])))].filter(s => s !== '—');
  allShops.forEach(sh => {
    let t = 0,
      miss = 0;
    L2.forEach(g => {
      const r = g.l.filter(x => x.shop === sh).pop();
      if (r) t += conv(r.p, r.cur);
      else miss++;
    });
    if (!miss) shopTot[sh] = t;
  });
  const bestShop = Object.entries(shopTot).sort((a, b) => a[1] - b[1])[0];
  $('summary').style.display = 'grid';
  $('summary').innerHTML =
    `<div>${T('prItems')}<b>${G.length}</b></div><div>${T('prInf90')}<b class="${i3 && i3.pct > 0 ? 'exp' : 'inc'}">${i3 ? (i3.pct > 0 ? '+' : '') + i3.pct.toFixed(1) + '%' : '—'}</b></div><div>${T('prInf12')}<b class="${i12 && i12.pct > 0 ? 'exp' : 'inc'}">${i12 ? (i12.pct > 0 ? '+' : '') + i12.pct.toFixed(1) + '%' : '—'}</b></div>`;
  $('main').innerHTML = `
  ${G.length ? `${pWatchHTML(G)}<div class="banner infl"><span style="font-size:26px">🧺</span><div class="grow">${i3 ? T('prInfTxt', (i3.pct > 0 ? '+' : '') + i3.pct.toFixed(1), i3.n) : T('prInfWait')}</div></div>` : ''}
  ${
    L2.length
      ? `<div class="card"><h3>${T('slT')} <span class="muted">${L2.length}</span></h3><div class="list">${L2.map(g => `<div class="li"><div class="grow"><b>${esc(g.name)}</b><div class="muted">${T('slLast', fmt(conv(g.z.p, g.z.cur)))}${g.shops[0] && g.shops[0][0] !== '—' && g.shops.length > 1 ? ' · 🏪 ' + esc(g.shops[0][0]) : ''}</div></div><button class="iconbtn" data-sl="${esc(g.k)}">✕</button></div>`).join('')}</div>
    <div style="padding:10px 14px"><div class="bigline">${T('slEst', fmt(est))}</div>${bestShop && allShops.length > 1 ? `<div class="muted">${T('slBest', esc(bestShop[0]), fmt(bestShop[1]))}</div>` : ''}<button class="btn ghost sm" id="slClr" style="margin-top:6px">${T('wiClear')}</button></div></div>`
      : ''
  }
  <div class="card"><div style="padding:12px 14px 6px"><div class="row" style="flex-wrap:nowrap;gap:6px"><input class="i grow" id="prQ" placeholder="🔎 ${T('prSearch')}" value="${esc(U.prQ || '')}"><button class="btn" id="prAdd" title="${T('prAddT')}">＋</button></div>
    <div class="chips" style="margin-top:8px">${[
      ['recent', 'prSRecent'],
      ['up', 'prSUp'],
      ['down', 'prSDown'],
      ['often', 'prSOften']
    ]
      .map(([k, lb]) => `<span class="chip ${sort === k ? 'on' : ''}" data-prs="${k}">${T(lb)}</span>`)
      .join('')}</div></div>
    <div class="list">${
      l.length
        ? l
            .slice(0, 120)
            .map(
              g =>
                `<div class="li pitem" data-pk="${esc(g.k)}"><div class="grow"><b>${esc(g.name)}</b> ${pctTag(g.ch)}<div class="muted">${pFmt(g.vs[g.vs.length - 1], g)} · ${fdate(g.z.d)}${g.z.shop ? ' · ' + esc(g.z.shop) : ''}</div>${g.shops.length > 1 && g.shops[0][0] !== '—' ? `<div class="muted">${T('prCheap', esc(g.shops[0][0]), pFmt(g.shops[0][1].v, g))}</div>` : ''}</div>${spark(g.vs)}<button class="iconbtn ${list.includes(g.k) ? 'on' : ''}" data-sladd="${esc(g.k)}" title="${T('slAdd')}">🛒</button></div>`
            )
            .join('')
        : `<div class="li muted">${G.length ? T('noData') : T('prNone')}</div>`
    }</div></div>
  <div class="muted">${T('prHint')}</div>`;
  $('prQ').oninput = e => {
    U.prQ = e.target.value;
    const p = e.target.selectionStart;
    render();
    const el = $('prQ');
    el.focus();
    el.setSelectionRange(p, p);
  };
  $('main')
    .querySelectorAll('[data-prs]')
    .forEach(
      b =>
        (b.onclick = () => {
          U.prSort = b.dataset.prs;
          render();
        })
    );
  $('main')
    .querySelectorAll('[data-sladd]')
    .forEach(
      b =>
        (b.onclick = e => {
          e.stopPropagation();
          const k = b.dataset.sladd;
          S.shopList = (S.shopList || []).map(pCanon);
          S.shopList = S.shopList.includes(k) ? S.shopList.filter(x => x !== k) : [...S.shopList, k];
          save();
          render();
        })
    );
  $('main')
    .querySelectorAll('[data-sl]')
    .forEach(
      b =>
        (b.onclick = () => {
          S.shopList = (S.shopList || []).filter(x => pCanon(x) !== b.dataset.sl);
          save();
          render();
        })
    );
  if ($('slClr'))
    $('slClr').onclick = () => {
      S.shopList = [];
      save();
      render();
    };
  $('main')
    .querySelectorAll('[data-pk]')
    .forEach(b => (b.onclick = () => priceItem(b.dataset.pk)));
  $('prAdd').onclick = () => priceForm();
}
function priceItem(k) {
  const g = pGroups().find(x => x.k === k);
  if (!g) return;
  const others = pGroups()
    .filter(x => x.k !== k)
    .sort((a, b) => levD(a.k, k) - levD(b.k, k))
    .slice(0, 30);
  const vm = {};
  g.l.forEach(r => {
    const kk = pKey(r.name) || k;
    const v = (vm[kk] = vm[kk] || {n: r.name, c: 0});
    v.c++;
    v.n = r.name;
  });
  const vars = Object.entries(vm);
  const vals = g.vs;
  openModal(`<h2>${esc(g.name)}<button class="iconbtn" data-close>✕</button></h2>
   <div class="pstats"><div><span>${T('prNow')}</span><b>${pFmt(vals[vals.length - 1], g)}</b></div><div><span>${T('prMin')}</span><b class="inc">${pFmt(g.min, g)}</b></div><div><span>${T('prMax')}</span><b class="exp">${pFmt(g.max, g)}</b></div><div><span>${T('prAvg')}</span><b>${pFmt(g.avg, g)}</b></div></div>
   ${vals.length > 1 ? `<div class="chartwrap" style="padding:6px 0">${spark(vals, 320, 90)}</div><div class="muted" style="text-align:center">${T('prSince', fdate(g.f.d))} ${pctTag(g.ch)}</div>` : ''}
   ${g.shops.length > 1 ? `<h3 style="margin-top:12px">${T('prShops')}</h3><table class="t">${g.shops.map(([s, o], i) => `<tr><td>${i ? '' : '🏆 '}${esc(s)}</td><td class="r">${pFmt(o.v, g)}</td><td class="r muted">${fdate(o.d)}</td></tr>`).join('')}</table>` : ''}
   ${vars.length > 1 ? `<h3 style="margin-top:12px">${T('prNames')}</h3><div class="muted" style="margin-bottom:6px">${T('prNamesH')}</div><div class="pvars">${vars.map(([kk, v]) => `<div class="pvar"><span class="grow">${esc(v.n)} <small class="muted">×${v.c}</small></span>${kk !== k ? `<button type="button" class="btn ghost sm" data-psep="${esc(kk)}">${T('prSep')}</button>` : ''}</div>`).join('')}</div>` : ''}
   <h3 style="margin-top:12px">${T('prHist')}</h3><table class="t">${g.l
     .slice()
     .reverse()
     .map(
       r =>
         `<tr><td>${fdate(r.d)}${vars.length > 1 ? `<div style="font-size:12.5px">${esc(r.name)}</div>` : ''}<div class="muted">${esc(r.shop || '')}${r.q && r.q !== 1 ? ' · ' + r.q + (r.unit === 'kg' && r.q % 1 ? ' ' + (L() === 'ar' ? 'كغم' : 'kg') : '×') : ''}${r.size ? ' · ' + r.size + ' ' + (L() === 'ar' ? PU[r.unit] : r.unit) : ''}</div></td><td class="r">${fmt(r.p, r.cur)}${r.up && r.size ? `<div class="muted">${pFmt(r.up, {unit: r.unit})}</div>` : ''}</td><td class="r"><button class="iconbtn" data-pedit="${r.id}">✏️</button><button class="iconbtn" data-pdel="${r.id}">🗑️</button></td></tr>`
     )
     .join('')}</table>
   <label class="f" style="margin-top:12px"><span>${T('prRename')}</span><input class="i" id="pRen" value="${esc(g.name)}"></label>
   ${others.length ? `<label class="f"><span>${T('prMerge')}</span><select class="i" id="pMerge"><option value="">—</option>${others.map(o => `<option value="${esc(o.k)}">${esc(o.name)} (${o.l.length})</option>`).join('')}</select></label>` : ''}
   <div class="row fbar"><button class="btn grow" id="pSave">${T('save')}</button><button class="btn ghost" id="pAddP">＋ ${T('prAddT')}</button></div>`);
  $('pSave').onclick = () => {
    const nn = $('pRen').value.trim();
    S.priceNames = S.priceNames || {};
    if (nn && nn !== g.name) S.priceNames[k] = nn;
    const mg = $('pMerge') && $('pMerge').value;
    if (mg) {
      if (S.pNoMerge) S.pNoMerge = S.pNoMerge.filter(x => x !== pNoK(k, mg));
      S.priceAlias = S.priceAlias || {};
      S.priceAlias[k] = mg;
      (S.prices || []).forEach(r => {
        if (pCanon(r.k) === k || r.k === k) r.k = mg;
      });
      if (nn && !S.priceNames[mg]) S.priceNames[mg] = nn;
    }
    save();
    closeModal();
    render();
    toast(T('saved'));
  };
  $('pAddP').onclick = () => {
    closeModal();
    priceForm(g);
  };
  $('modal')
    .querySelectorAll('[data-psep]')
    .forEach(
      b =>
        (b.onclick = () => {
          const kk = b.dataset.psep;
          const A = S.priceAlias || {};
          if (A[kk]) delete A[kk];
          (S.prices || []).forEach(r => {
            if (pCanon(r.k) === k && (pKey(r.name) || k) === kk) r.k = kk;
          });
          pNoAdd(kk, k);
          if (S.priceNames && S.priceNames[kk] === g.name) delete S.priceNames[kk];
          save();
          haptic('success');
          toast(T('prSepDone'));
          closeModal();
          render();
          if (pGroups().some(x => x.k === k)) priceItem(k);
        })
    );
  $('modal')
    .querySelectorAll('[data-pdel]')
    .forEach(
      b =>
        (b.onclick = () => {
          S.prices = S.prices.filter(r => r.id !== b.dataset.pdel);
          save();
          closeModal();
          render();
          if (pGroups().some(x => x.k === k)) priceItem(k);
        })
    );
  $('modal')
    .querySelectorAll('[data-pedit]')
    .forEach(
      b =>
        (b.onclick = () => {
          const r = S.prices.find(x => x.id === b.dataset.pedit);
          closeModal();
          priceForm(g, r);
        })
    );
}
function priceForm(g, r) {
  const ed = !!r;
  r = r || {name: g ? g.name : '', p: '', q: 1, d: todayS(), shop: g && g.z ? g.z.shop : '', cur: MAIN()};
  openModal(`<h2>${ed ? '✏️' : '＋'} ${T('prAddT')}<button class="iconbtn" data-close>✕</button></h2>
   <label class="f"><span>${T('prItem')}</span><input class="i" id="pfN" value="${esc(r.name)}" placeholder="${T('prItemPh')}"></label>
   <div class="grid2"><label class="f"><span>${T('prPrice')}</span><input class="i" data-money inputmode="decimal" id="pfP" value="${r.p || ''}"></label><label class="f"><span>${T('prQty')}</span><input class="i" inputmode="decimal" id="pfQ" value="${r.q || 1}"></label>
   <label class="f"><span>${T('date')}</span><input class="i" type="date" id="pfD" value="${r.d}"></label><label class="f"><span>${T('prShop')}</span><input class="i" id="pfS" value="${esc(r.shop || '')}" autocomplete="off"></label></div>
   <div class="muted" style="margin-bottom:10px">${T('prQtyHint')}</div><button class="btn" id="pfSave" style="width:100%">${T('save')}</button>`);
  priceFormAC(g);
  $('pfSave').onclick = () => {
    const name = $('pfN').value.trim(),
      p = calc($('pfP').value),
      q = +String($('pfQ').value).replace(',', '.') || 1;
    if (!name || !(p > 0)) {
      toast(T('invalidAmt'));
      return;
    }
    const rec = pRecord(
      {name, qty: q, price: p, total: q % 1 ? p * q : p * q},
      {d: $('pfD').value || todayS(), shop: $('pfS').value.trim(), cur: r.cur || MAIN(), tx: r.tx || ''}
    );
    if (g && NK(name) === NK(g.name)) rec.k = g.k;
    const pg = $('pfN')._pg;
    if (!ed && pg && NK(name) === NK(pg.name)) rec.k = pg.k;
    S.prices = S.prices || [];
    if (ed) {
      const i = S.prices.findIndex(x => x.id === r.id);
      rec.id = r.id;
      S.prices[i] = rec;
    } else S.prices.push(rec);
    save();
    closeModal();
    render();
    toast(T('saved'));
  };
}
/* suggestions while you type: items you entered before (spelling-tolerant, Arabic forms folded) and your shops */
function priceFormAC(g0) {
  const nI = $('pfN'),
    sI = $('pfS'),
    pI = $('pfP');
  if (!nI || !sI) return;
  nI.setAttribute('autocomplete', 'off');
  const flash = el => {
    el.classList.remove('filled');
    void el.offsetWidth;
    el.classList.add('filled');
  };
  acAttach(
    nI,
    itSugs,
    g =>
      `<span class="acic">🏷️</span><span class="acn">${esc(g.name)}</span><span class="acm">${g.l.length > 1 ? T('ntTimes', g.l.length) + ' · ' : ''}${fmt(itLastP(g))}${g.z && g.z.shop ? ' · ' + esc(g.z.shop) : ''}</span>`,
    g => {
      nI.value = g.name;
      nI._pg = g;
      flash(nI);
      if (!sI.value.trim() && g.z && g.z.shop) {
        sI.value = g.z.shop;
        flash(sI);
      }
      if (pI && !pI.value) {
        pI.placeholder = String(rnd(itLastP(g), MAIN()));
      }
      haptic('light');
    },
    {head: '🕘 ' + T('prItem')}
  );
  acAttach(
    sI,
    shopSugs,
    e =>
      `<span class="acic">🏪</span><span class="acn">${esc(e.n)}</span><span class="acm">${e.c >= 3 ? T('ntTimes', Math.round(e.c / 3)) : ''}</span>`,
    e => {
      sI.value = e.n;
      flash(sI);
      haptic('light');
    },
    {head: T('prShop')}
  );
}
function pCmp(g, r, cur) {
  if (g.unit && r.up) {
    const a = pUsual(g),
      b = conv(r.up, cur);
    if (a > 0 && b > 0 && Math.abs(b / a - 1) <= 0.6) return {a, b, g};
  }
  const ps = g.l
    .slice(-5)
    .map(x => conv(x.p, x.cur))
    .sort((x, y) => x - y);
  const a = ps[ps.length >> 1],
    b = conv(r.p, cur);
  return {a, b, g: null};
}
/* what the scan tells you about prices, before you save */
function priceAlerts(items, cur) {
  const out = [];
  for (const it of items) {
    if (it.off) continue;
    const g = pFind(it.name);
    if (!g) continue;
    const r = pRecord(it, {d: todayS(), cur});
    const {a, b, g: gu} = pCmp(g, r, cur);
    if (!(a > 0) || !(b > 0)) continue;
    const ch = b / a - 1;
    if (Math.abs(ch) > 0.6) continue;
    if (Math.abs(ch) >= 0.05) out.push({name: g.name, ch, a, b, g});
    else if (gu && g.shops.length > 1 && g.shops[0][1].v < b * 0.95)
      out.push({name: g.name, ch: 0, cheap: g.shops[0], g});
  }
  return out.sort((x, y) => Math.abs(y.ch) - Math.abs(x.ch)).slice(0, 5);
}

/* ---- 9. warranty and return window ---- */
const addMonths = (ds, m) => {
  const d = parseD(ds);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + m);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return ymd(d);
};
const addDays = (ds, n) => ymd(new Date(parseD(ds).getTime() + n * 864e5));
const dLeft = ds => Math.round((parseD(ds) - parseD(todayS())) / 864e5);
function warrHTML(t) {
  const m = t.warrM || 0,
    r = t.retD || 0;
  const sum = [m ? `🛡️ ${m > 0 ? T('warrM', m) : fdate(t.warr)}` : '', r ? `↩️ ${T('retD', r)}` : '']
    .filter(Boolean)
    .join(' · ');
  return `<details class="wbox" ${m || r ? 'open' : ''}><summary><b>${T('warrT')}</b> <span class="muted">${sum || T('warrNone')}</span></summary><div class="grid2" style="margin-top:8px">
   <label class="f"><span>${T('warrL')}</span><select class="i" id="tWarr"><option value="0">${T('warrNone')}</option>${[1, 3, 6, 12, 24, 36].map(n => `<option value="${n}" ${m === n ? 'selected' : ''}>${T('warrM', n)}</option>`).join('')}<option value="-1" ${m < 0 ? 'selected' : ''}>${T('warrCustom')}</option></select></label>
   <label class="f"><span>↩️ ${T('retT')}</span><select class="i" id="tRet"><option value="0">${T('retNone')}</option>${[3, 7, 14, 30].map(n => `<option value="${n}" ${r === n ? 'selected' : ''}>${T('retD', n)}</option>`).join('')}</select></label>
   ${m < 0 ? `<label class="f" style="grid-column:1/-1"><span>${T('warrUntil')}</span><input class="i" type="date" id="tWarrD" value="${t.warr || ''}"></label>` : ''}</div>
   <div class="muted">${T('warrHint')}</div></details>`;
}
function warrBind(t, redraw) {
  const w = $('tWarr'),
    r = $('tRet'),
    d = $('tWarrD');
  if (w)
    w.onchange = () => {
      t.warrM = +w.value;
      if (t.warrM < 0 && !t.warr) t.warr = addMonths(t.date || todayS(), 12);
      redraw();
    };
  if (r)
    r.onchange = () => {
      t.retD = +r.value;
      redraw();
    };
  if (d)
    d.onchange = () => {
      t.warr = d.value;
    };
}
function warrOut(t, o) {
  if (o.type !== 'exp') return;
  if (t.warrM > 0) {
    o.warrM = t.warrM;
    o.warr = addMonths(o.date, t.warrM);
  } else if (t.warrM < 0 && t.warr) {
    o.warrM = -1;
    o.warr = t.warr;
  }
  if (t.retD > 0) {
    o.retD = t.retD;
    o.retBy = addDays(o.date, t.retD);
  }
}
const warrName = x => x.note || (x.items && x.items[0] && x.items[0].n) || nm(cat(x.type, x.catId)) || '';
function warrList() {
  return S.tx
    .filter(x => x.warr || x.retBy)
    .map(x => ({x, w: x.warr ? dLeft(x.warr) : null, r: x.retBy ? dLeft(x.retBy) : null}));
}
function warrBannersHTML() {
  return warrList()
    .filter(o => (o.r !== null && o.r >= 0 && o.r <= 3) || (o.w !== null && o.w >= 0 && o.w <= 30))
    .slice(0, 3)
    .map(o => {
      const ret = o.r !== null && o.r >= 0 && o.r <= 3;
      return `<div class="banner ${ret && o.r <= 1 ? 'crit' : ''}"><div style="font-size:22px">${ret ? '↩️' : '🛡️'}</div><div class="grow"><b>${esc(warrName(o.x))}</b><div class="muted">${ret ? T('wBanRet', fdate(o.x.retBy), o.r) : T('wBanWarr', fdate(o.x.warr), o.w)}</div></div><button class="btn sm ghost" data-wopen="${o.x.id}">${T('dupOpen')}</button></div>`;
    })
    .join('');
}
function warrReminders(push) {
  for (const o of warrList()) {
    const nmx = '🛡️ ' + warrName(o.x);
    if (o.x.retBy && o.r >= 1) push('Wr' + o.x.id, addDays(o.x.retBy, -1), '↩️ ' + T('nRet', warrName(o.x)));
    if (o.x.warr && o.w >= 7) push('Ww' + o.x.id, addDays(o.x.warr, -7), nmx + ' · ' + T('nWarr'));
  }
}
function warrCardHTML() {
  const l = warrList()
    .filter(o => (o.w !== null && o.w >= -30) || (o.r !== null && o.r >= 0))
    .sort((a, b) => (a.w ?? a.r) - (b.w ?? b.r));
  return `<div class="card" data-sec="rcpt"><h3>${T('wListT')} <span class="muted">${l.length || ''}</span></h3><div class="list">${
    l.length
      ? l
          .map(o => {
            const pct = o.x.warr && o.x.warrM > 0 ? Math.max(0, Math.min(1, o.w / (o.x.warrM * 30.4))) : null;
            return `<div class="li" data-wopen="${o.x.id}" style="cursor:pointer"><div class="ic" style="background:var(--surface-2)">${o.w !== null && o.w < 0 ? '⌛' : '🛡️'}</div><div class="grow"><b>${esc(warrName(o.x))}</b> <span class="muted">${fmt(o.x.amount, txCur(o.x))}</span>
     <div class="muted">${o.x.warr ? (o.w >= 0 ? T('wLeft', o.w, fdate(o.x.warr)) : T('wEnded', fdate(o.x.warr))) : ''}${o.x.retBy && o.r >= 0 ? ' · ↩️ ' + T('wRetLeft', o.r) : ''}${(o.x.photos || []).length ? ' · 📷' : ''}</div>${pct !== null ? `<div class="bar" style="margin-top:4px"><i style="width:${(pct * 100).toFixed(0)}%;background:${o.w <= 30 ? 'var(--exp)' : 'var(--inc)'};animation:none"></i></div>` : ''}</div></div>`;
          })
          .join('')
      : `<div class="li muted">${T('wNone')}</div>`
  }</div></div>`;
}

/* ---- 10. monthly receipt report: Excel (receipts + items) and a printable PDF with the photos ---- */
function rpTxs(ym, only) {
  return sortTx(
    S.tx.filter(
      x =>
        x.type === 'exp' &&
        x.date.slice(0, 7) === ym &&
        (!only || (x.photos || []).length || x.rcpt || (x.items || []).length)
    )
  ).reverse();
}
function rpMonths() {
  const s = new Set(S.tx.filter(x => x.type === 'exp').map(x => x.date.slice(0, 7)));
  s.add(todayS().slice(0, 7));
  return [...s].sort().reverse().slice(0, 24);
}
const ymLabel = ym => {
  const [y, m] = ym.split('-').map(Number);
  return MN(m - 1) + ' ' + y;
};
function rpXls(ym, only) {
  const l = rpTxs(ym, only);
  if (!l.length) return toast(T('rpNone'));
  const x = v => String(v ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  const cell = v =>
    typeof v === 'number'
      ? `<Cell><Data ss:Type="Number">${v}</Data></Cell>`
      : `<Cell><Data ss:Type="String">${x(v)}</Data></Cell>`;
  const hd = a =>
    `<Row>${a.map(h => `<Cell ss:StyleID="h"><Data ss:Type="String">${x(h)}</Data></Cell>`).join('')}</Row>`;
  const rtl =
    L() === 'ar'
      ? '<WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><DisplayRightToLeft/></WorksheetOptions>'
      : '';
  const c1 = x => {
    const c = cat('exp', x.catId);
    return c ? nm(c) : '';
  };
  const R = l.map(t => [
    t.date,
    t.note || '',
    t.rcpt || '',
    c1(t),
    t.sub ? subT(t.sub) : '',
    t.amount,
    txCur(t),
    rnd(conv(t.amount, txCur(t)), MAIN()),
    nm(acc(t.accountId)),
    (t.items || []).length,
    (t.photos || []).length,
    t.warr || '',
    t.retBy || '',
    t.desc || ''
  ]);
  const I = l.flatMap(t =>
    (t.items || []).map(i => [
      t.date,
      t.note || '',
      i.n,
      i.q,
      i.q ? Math.round((i.t / i.q) * 100) / 100 : i.t,
      i.t,
      txCur(t)
    ])
  );
  const tot = l.reduce((a, t) => a + conv(t.amount, txCur(t)), 0);
  const byCat = {};
  l.forEach(t => {
    const k = c1(t) || '—';
    byCat[k] = (byCat[k] || 0) + conv(t.amount, txCur(t));
  });
  const sheet = (n, h, rows) =>
    `<Worksheet ss:Name="${x(n)}"><Table>${hd(h)}${rows.map(r => `<Row>${r.map(cell).join('')}</Row>`).join('')}</Table>${rtl}</Worksheet>`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="h"><Font ss:Bold="1"/><Interior ss:Color="#DDE7FF" ss:Pattern="Solid"/></Style></Styles>
   ${sheet(T('rpSheetR'), [T('date'), T('rvShop'), T('rvNo'), T('category'), T('subcat'), T('amount'), T('curL'), T('amount') + ' ' + MAIN(), T('account'), T('itT'), T('rpPhotos'), T('warrUntil'), T('retT'), T('desc')], R)}
   ${sheet(T('rpSheetI'), [T('date'), T('rvShop'), T('prItem'), T('prQty'), T('prPrice'), T('amount'), T('curL')], I)}
   ${sheet(
     T('rpSheetS'),
     [T('category'), T('amount') + ' ' + MAIN()],
     Object.entries(byCat)
       .sort((a, b) => b[1] - a[1])
       .map(([k, v]) => [k, rnd(v, MAIN())])
       .concat([[T('total'), rnd(tot, MAIN())]])
   )}</Workbook>`;
  download(`receipts-${ym}.xls`, xml, 'application/vnd.ms-excel');
}
async function rpPdf(ym, only, withPh) {
  const l = rpTxs(ym, only);
  if (!l.length) return toast(T('rpNone'));
  toast('⏳ ' + T('rpBuilding'));
  const tot = l.reduce((a, t) => a + conv(t.amount, txCur(t)), 0);
  const byCat = {};
  l.forEach(t => {
    const c = cat('exp', t.catId);
    const k = c ? c.icon + ' ' + nm(c) : '—';
    byCat[k] = (byCat[k] || 0) + conv(t.amount, txCur(t));
  });
  const ph = [];
  if (withPh)
    for (const t of l)
      for (const id of (t.photos || []).slice(0, 3)) {
        const s = await photoGet(id);
        if (s) ph.push({t, s});
      }
  let el = $('rcPrint');
  if (!el) {
    el = document.createElement('div');
    el.id = 'rcPrint';
    document.body.appendChild(el);
  }
  el.dir = L() === 'ar' ? 'rtl' : 'ltr';
  el.innerHTML = `<h2>${T('rpT')} — ${ymLabel(ym)}</h2><div>${T('rpCount', l.length)} · ${T('total')}: <b>${fmt(tot, MAIN())}</b> · ${T('genOn', fdate(todayS()))}</div>
   <table class="t"><tr><th>${T('category')}</th><th class="r">${T('amount')}</th><th class="r">%</th></tr>${Object.entries(
     byCat
   )
     .sort((a, b) => b[1] - a[1])
     .map(
       ([k, v]) =>
         `<tr><td>${esc(k)}</td><td class="r">${fmt(v, MAIN())}</td><td class="r">${((v / tot) * 100).toFixed(0)}%</td></tr>`
     )
     .join('')}</table>
   <table class="t"><tr><th>${T('date')}</th><th>${T('rvShop')}</th><th>${T('rvNo')}</th><th>${T('category')}</th><th class="r">${T('amount')}</th></tr>${l
     .map(t => {
       const c = cat('exp', t.catId);
       return `<tr><td>${fdate(t.date)}</td><td>${esc(t.note || '')}${
         (t.items || []).length
           ? `<div class="muted">${esc(
               t.items
                 .slice(0, 6)
                 .map(i => i.n)
                 .join('، ')
             )}${t.items.length > 6 ? ' …' : ''}</div>`
           : ''
       }</td><td>${esc(t.rcpt || '')}</td><td>${c ? ci(c.icon, catColor('exp', c.id)) + ' ' + esc(nm(c)) : ''}</td><td class="r">${fmt(t.amount, txCur(t))}</td></tr>`;
     })
     .join('')}
   <tr><td colspan="4"><b>${T('total')}</b></td><td class="r"><b>${fmt(tot, MAIN())}</b></td></tr></table>
   ${ph.length ? `<h3>${T('rpPhotos')}</h3><div class="rpph">${ph.map(p => `<figure><img src="${p.s}" alt=""><figcaption>${fdate(p.t.date)} · ${esc(p.t.note || '')} · ${fmt(p.t.amount, txCur(p.t))}</figcaption></figure>`).join('')}</div>` : ''}`;
  await Promise.all(
    [...el.querySelectorAll('img')].map(i =>
      i.complete
        ? 0
        : new Promise(r => {
            i.onload = i.onerror = r;
          })
    )
  );
  document.body.classList.add('printrc');
  const off = () => {
    document.body.classList.remove('printrc');
    window.removeEventListener('afterprint', off);
  };
  window.addEventListener('afterprint', off);
  setTimeout(() => document.addEventListener('pointerdown', off, {once: true}), 1500);
  printPage();
}
function rpCardHTML() {
  const ms = rpMonths();
  const only = U.rpOnly !== false;
  const ym = U.rpM && ms.includes(U.rpM) ? U.rpM : ms.find(m => rpTxs(m, only).length) || ms[0];
  const l = rpTxs(ym, only);
  const tot = l.reduce((a, t) => a + conv(t.amount, txCur(t)), 0);
  return `<div class="card" data-sec="rcpt"><h3>${T('rpT')}</h3><div style="padding:12px 14px"><div class="grid2"><label class="f"><span>${T('rpMonth')}</span><select class="i" id="rpM">${ms.map(m => `<option value="${m}" ${m === ym ? 'selected' : ''}>${ymLabel(m)}</option>`).join('')}</select></label>
    <div class="f"><span>&nbsp;</span><label><input type="checkbox" id="rpOnly" ${only ? 'checked' : ''}> ${T('rpOnly')}</label><label><input type="checkbox" id="rpPh" ${U.rpPh !== false ? 'checked' : ''}> ${T('rpWithPh')}</label></div></div>
    <div class="muted" style="margin-bottom:8px">${T('rpCount', l.length)} · ${fmt(tot, MAIN())}</div><div class="row"><button class="btn" id="rpX">📊 Excel</button><button class="btn ghost" id="rpP">🖨️ PDF</button></div></div></div>`;
}
function rpBind() {
  if (!$('rpM')) return;
  $('rpM').onchange = e => {
    U.rpM = e.target.value;
    render();
  };
  $('rpOnly').onchange = e => {
    U.rpOnly = e.target.checked;
    render();
  };
  $('rpPh').onchange = e => {
    U.rpPh = e.target.checked;
  };
  $('rpX').onclick = () => rpXls($('rpM').value, $('rpOnly').checked);
  $('rpP').onclick = () => rpPdf($('rpM').value, $('rpOnly').checked, $('rpPh').checked);
}

/* ---- 11. scanner accuracy on YOUR phone and receipts (from what you saved), and the scanner's settings ---- */
function accCardHTML() {
  const lg = S.settings.scanLog || [];
  const f = (k, flt) => {
    const a = lg.filter(x => (!flt || flt(x)) && x[k] >= 0);
    return a.length ? {p: a.filter(x => x[k] === 1).length / a.length, n: a.length} : null;
  };
  const row = (lb, o) =>
    `<div class="accrow"><span>${lb}</span><div class="bar"><i style="width:${o ? (o.p * 100).toFixed(0) : 0}%;background:${!o ? 'var(--border)' : o.p >= 0.9 ? 'var(--inc)' : o.p >= 0.7 ? 'var(--warn,#e8a33d)' : 'var(--exp)'};animation:none"></i></div><b>${o ? Math.round(o.p * 100) + '%' : '—'}</b><small class="muted">${o ? o.n : ''}</small></div>`;
  const it = lg.reduce((a, x) => a + (x.it || 0), 0),
    ik = lg.reduce((a, x) => a + (x.ik || 0), 0);
  const ms = lg.length ? lg.reduce((a, x) => a + x.ms / (x.sh * x.pt || 1), 0) / lg.length / 1000 : 0;
  const st = S.settings;
  const nT = Object.keys(st.rcptTpl || {}).length,
    nD = (st.adUser || []).length,
    nI = Object.keys(S.itAlias || {}).length;
  const ac = f('a'),
    acCam = f('a', x => x.cam),
    acTpl = f('a', x => x.tpl);
  return `<div class="card" data-sec="rcpt"><h3>${T('accT')} <span class="muted">${lg.length ? T('accN', lg.length) : ''}</span></h3><div style="padding:10px 14px">
   ${
     lg.length
       ? `${row('💰 ' + T('amount'), ac)}${row('📅 ' + T('date'), f('dt'))}${row(
           '🔢 ' + T('accDateG'),
           f('dt', x => x.dg)
         )}${row('🏪 ' + T('rvShop'), f('m'))}${row('🏷️ ' + T('category'), f('c'))}${it ? row('🧾 ' + T('accItems'), {p: ik / it, n: it}) : ''}
   <div class="muted" style="margin-top:6px">${T('accTime', ms.toFixed(1))}${acCam && acCam.n >= 3 ? ' · 📸 ' + T('accCam', Math.round(acCam.p * 100)) : ''}${acTpl && acTpl.n >= 3 ? ' · 🧠 ' + T('accTpl', Math.round(acTpl.p * 100)) : ''}</div><div class="muted" style="margin-top:4px">${T('accNote')}</div>`
       : `<div class="muted">${T('accNone')}</div>`
   }
   <h4 style="margin:14px 0 6px">${T('scSetT')}</h4>
   <div class="switch"><div><b>${T('scCam')}</b><div class="muted">${T('scCamS')}</div></div><label class="tg"><input type="checkbox" id="scCam" ${st.cam !== false ? 'checked' : ''}><span></span></label></div>
   <div class="muted" style="margin:8px 0">${T('scLearned', nT, nD, nI)}</div><div class="row"><button class="btn ghost sm" id="scForget">${T('scForget')}</button>${lg.length ? `<button class="btn ghost sm" id="accReset">${T('accReset')}</button>` : ''}</div></div></div>`;
}
function accBind() {
  if ($('scCam'))
    $('scCam').onchange = e => {
      S.settings.cam = e.target.checked;
      save();
    };
  if ($('accReset'))
    $('accReset').onclick = () => {
      if (confirm(T('accResetQ'))) {
        S.settings.scanLog = [];
        save();
        render();
      }
    };
  if ($('scForget'))
    $('scForget').onclick = () => {
      if (confirm(T('scForgetQ'))) {
        const s = S.settings;
        s.rcptTpl = {};
        s.adUser = [];
        S.itAlias = {};
        ADS = null;
        save();
        render();
        toast(T('saved'));
      }
    };
}

/* ---- 8. same product across languages and spellings: compare the consonants (باراسيتامول = paracetamol) ---- */
function skel(w) {
  w = String(w || '').toLowerCase();
  if (/[؀-ۿ]/.test(w)) {
    w = arNorm(w).replace(/^ال/, '').replace(/[هة]$/, '');
    const M = {
      ب: 'b',
      پ: 'b',
      ت: 't',
      ط: 't',
      ث: 's',
      ج: 'j',
      چ: 's',
      ح: 'h',
      ه: 'h',
      خ: 'k',
      د: 'd',
      ذ: 'z',
      ض: 'd',
      ر: 'r',
      ز: 'z',
      ظ: 'z',
      س: 's',
      ص: 's',
      ش: 's',
      غ: 'j',
      ف: 'f',
      ڤ: 'f',
      ق: 'k',
      ك: 'k',
      گ: 'j',
      ل: 'l',
      م: 'm',
      ن: 'n'
    };
    return [...w]
      .map(c => M[c] || '')
      .join('')
      .replace(/(.)\1+/g, '$1');
  }
  return w
    .replace(/[^a-z]/g, '')
    .replace(/ph/g, 'f')
    .replace(/(sh|ch)/g, 's')
    .replace(/th/g, 't')
    .replace(/kh/g, 'k')
    .replace(/ck/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/q/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/p/g, 'b')
    .replace(/v/g, 'f')
    .replace(/g/g, 'j')
    .replace(/^h/, '')
    .replace(/[aeiouwy]/g, '')
    .replace(/(.)\1+/g, '$1');
}
const skEq = (x, y) => {
  const a = skel(x),
    b = skel(y);
  return a.length >= 3 && b.length >= 3 && (a === b || (a.length >= 5 && b.length >= 5 && levD(a, b) <= 1));
};
/* the price you usually pay: the middle of your last five */
function pUsual(g) {
  const v = g.vs.slice(-6, -1);
  if (!v.length) return g.vs[g.vs.length - 1];
  const s = v.slice().sort((a, b) => a - b);
  return s[s.length >> 1];
}
function pWatchHTML(G) {
  const l = G.filter(g => g.l.length >= 3)
    .map(g => {
      const u = pUsual(g),
        z = g.vs[g.vs.length - 1];
      return {g, u, z, ch: u > 0 ? z / u - 1 : 0};
    })
    .filter(o => o.ch >= 0.1 && o.ch <= 1.5)
    .sort((a, b) => b.ch - a.ch)
    .slice(0, 5);
  if (!l.length) return '';
  return `<div class="card"><h3>${T('pwT')}</h3><div class="list">${l.map(o => `<div class="li pitem" data-pk="${esc(o.g.k)}"><div class="grow"><b>${esc(o.g.name)}</b> ${pctTag(o.ch)}<div class="muted">${T('pwLine', pFmt(o.z, o.g), pFmt(o.u, o.g))}${o.g.shops.length > 1 && o.g.shops[0][0] !== '—' ? ' · 🏪 ' + T('prCheap', esc(o.g.shops[0][0]), pFmt(o.g.shops[0][1].v, o.g)) : ''}</div></div></div>`).join('')}</div></div>`;
}

document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-wopen]');
  if (!b || b.closest('#modal')) return;
  const x = S.tx.find(y => y.id === b.dataset.wopen);
  if (x) txForm(x);
});
