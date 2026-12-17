/* ================= v3.8: insights, what-if, quick & voice entry, receipt items, prices, duplicates ================= */
const NK = s =>
  arNorm(String(s || ''))
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const TV = t => conv(t.amount, txCur(t));
const dAgo = n => ymd(new Date(parseD(todayS()).getTime() - n * 864e5));
const mBack = (y, m, i) => {
  m -= i;
  while (m < 0) {
    m += 12;
    y--;
  }
  return [y, m];
};
const median = a => {
  const s = a.slice().sort((x, y) => x - y);
  return s.length ? s[s.length >> 1] : 0;
};
function levD(x, y) {
  let p = [...Array(y.length + 1).keys()];
  for (let i = 1; i <= x.length; i++) {
    const q = [i];
    for (let j = 1; j <= y.length; j++)
      q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    p = q;
  }
  return p[y.length];
}

/* ---- 6. cost in work hours ---- */
function hourRate() {
  const w = S.settings.work || {};
  let inc = +w.inc || 0;
  if (!inc) {
    let s = 0,
      n = 0;
    for (let i = 1; i <= 3; i++) {
      const [y, m] = mBack(now.getFullYear(), now.getMonth(), i);
      const [a, b] = monthRange(y, m);
      const v = totals(txIn(a, b)).inc;
      if (v > 0) {
        s += v;
        n++;
      }
    }
    inc = n ? s / n : 0;
  }
  const h = +w.hrs || 160;
  return inc > 0 ? inc / h : 0;
}
const hoursOf = v => {
  const r = hourRate();
  return r > 0 ? v / r : 0;
};
const fH = h => (h >= 10 ? Math.round(h).toLocaleString('en-US') : h.toFixed(1));

/* ---- 19. unusual spending ---- */
function usualOf(catId, date, exclId) {
  const from = ymd(new Date(parseD(date).getTime() - 183 * 864e5));
  const vs = S.tx
    .filter(
      t => t.type === 'exp' && t.catId === catId && t.id !== exclId && t.date >= from && t.date <= date && !t.splitId
    )
    .map(TV);
  return vs.length >= 5 ? {med: median(vs), n: vs.length} : null;
}
function anomalies() {
  const y = now.getFullYear(),
    m = now.getMonth();
  const [a, b] = monthRange(y, m);
  const list = S.tx.filter(t => t.type === 'exp' && t.date >= a && t.date <= b);
  const cur = {},
    prev = {};
  let months = 0;
  list.forEach(t => (cur[t.catId] = (cur[t.catId] || 0) + TV(t)));
  for (let i = 1; i <= 3; i++) {
    const [yy, mm] = mBack(y, m, i);
    const [s, e] = monthRange(yy, mm);
    const l = S.tx.filter(t => t.type === 'exp' && t.date >= s && t.date <= e);
    if (!l.length) continue;
    months++;
    l.forEach(t => (prev[t.catId] = (prev[t.catId] || 0) + TV(t)));
  }
  const tot = list.reduce((s, t) => s + TV(t), 0),
    out = [];
  if (months)
    for (const id in cur) {
      const avg = (prev[id] || 0) / months,
        v = cur[id];
      if (avg > 0 && v > avg * 1.5 && v - avg > tot * 0.05) out.push({k: 'cat', id, v, avg, score: v / avg});
    }
  for (const t of list) {
    const u = usualOf(t.catId, t.date, t.id);
    if (u && TV(t) > u.med * 3) out.push({k: 'tx', t, x: TV(t) / u.med, score: TV(t) / u.med});
  }
  return out.sort((p, q) => q.score - p.score).slice(0, 8);
}

/* ---- 10. hidden subscriptions ---- */
function hiddenSubs() {
  const from = dAgo(400),
    g = {};
  for (const t of S.tx) {
    if (t.type !== 'exp' || t.date < from || t.splitId || t.loanId) continue;
    const k = t.note ? 'n:' + NK(t.note) : 'c:' + t.catId + '|' + (t.sub || '');
    (g[k] = g[k] || []).push(t);
  }
  const out = [];
  for (const k in g) {
    const l = g[k].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    if (l.length < (k[0] === 'n' ? 3 : 4)) continue;
    const med = median(l.map(TV));
    const ok = l.filter(t => Math.abs(TV(t) - med) <= med * 0.15);
    if (ok.length < 3) continue;
    const gaps = [];
    for (let i = 1; i < ok.length; i++) gaps.push((parseD(ok[i].date) - parseD(ok[i - 1].date)) / 864e5);
    const gp = median(gaps);
    const per =
      gp >= 6 && gp <= 8 ? 52 : gp >= 25 && gp <= 35 ? 12 : gp >= 85 && gp <= 95 ? 4 : gp >= 350 && gp <= 380 ? 1 : 0;
    if (!per) continue;
    if (gaps.filter(x => Math.abs(x - gp) <= gp * 0.35).length < gaps.length * 0.6) continue;
    const last = ok[ok.length - 1];
    if ((parseD(todayS()) - parseD(last.date)) / 864e5 > gp * 2.2) continue;
    out.push({t: last, n: ok.length, gap: Math.round(gp), per, yr: med * per, rec: !!last.recId});
  }
  for (const r of S.recurring) {
    if (!r.active || r.tpl.type !== 'exp' || out.some(o => o.t.recId === r.id)) continue;
    const per = r.freq === 'daily' ? 365 : PPY[r.freq];
    if (!per) continue;
    out.push({
      t: Object.assign({date: r.next}, r.tpl),
      n: 0,
      gap: Math.round(365 / per),
      per,
      yr: conv(+r.tpl.amount, r.tpl.cur || accCur(r.tpl.accountId)) * per,
      rec: true
    });
  }
  return out.sort((a, b) => b.yr - a.yr);
}

/* ---- 9. when do you spend ---- */
function heatData() {
  const from = dAgo(90),
    grid = Array.from({length: 7}, () => [0, 0, 0, 0, 0]),
    cats = Array.from({length: 7}, () => [{}, {}, {}, {}, {}]),
    day = [0, 0, 0, 0, 0, 0, 0];
  let tot = 0,
    timed = 0;
  for (const t of S.tx) {
    if (t.type !== 'exp' || t.date < from || t.date > todayS() || t.recId || t.loanId) continue;
    const v = TV(t),
      wd = parseD(t.date).getDay();
    day[wd] += v;
    tot += v;
    if (t.ts && ymd(new Date(t.ts)) === t.date) {
      const h = new Date(t.ts).getHours();
      const b = h >= 5 && h < 12 ? 0 : h >= 12 && h < 15 ? 1 : h >= 15 && h < 18 ? 2 : h >= 18 && h < 22 ? 3 : 4;
      grid[wd][b] += v;
      cats[wd][b][t.catId] = (cats[wd][b][t.catId] || 0) + v;
      timed += v;
    }
  }
  return {grid, cats, day, tot, timed};
}

/* ---- 20. the month as a story ---- */
function storyData(y, m) {
  const [a, b] = monthRange(y, m);
  const l = txIn(a, b),
    tt = totals(l),
    ex = l.filter(t => t.type === 'exp');
  const [py, pm] = mBack(y, m, 1);
  const [pa, pb] = monthRange(py, pm);
  const pl = txIn(pa, pb),
    pt = totals(pl);
  const by = {},
    pby = {},
    days = {};
  ex.forEach(t => {
    by[t.catId] = (by[t.catId] || 0) + TV(t);
    days[t.date] = (days[t.date] || 0) + TV(t);
  });
  pl.filter(t => t.type === 'exp').forEach(t => (pby[t.catId] = (pby[t.catId] || 0) + TV(t)));
  const out = [];
  if (!l.length) return {lines: out, tt};
  out.push(['💸', T('stSpent', fmt(tt.exp)) + (tt.inc > 0 ? ' ' + T('stEarned', fmt(tt.inc)) : '')]);
  const h = hoursOf(tt.exp);
  if (h >= 1) out.push(['⏱️', T('stHours', fH(h))]);
  if (tt.inc > 0) {
    const r = (tt.inc - tt.exp) / tt.inc;
    out.push(r >= 0 ? ['💪', T('stSaved', Math.round(r * 100))] : ['⚠️', T('stOverSp', fmt(tt.exp - tt.inc))]);
  }
  const top = Object.entries(by).sort((p, q) => q[1] - p[1])[0];
  if (top) {
    const c = cat('exp', top[0]);
    out.push([c?.icon || '🏷️', T('stTop', nm(c) || '?', fmt(top[1]))]);
  }
  const bd = Object.entries(days).sort((p, q) => q[1] - p[1])[0];
  if (bd) out.push(['📅', T('stDay', fdate(bd[0]), fmt(bd[1]))]);
  const big = ex.slice().sort((p, q) => TV(q) - TV(p))[0];
  if (big) out.push(['🧾', T('stBig', big.note || nm(cat('exp', big.catId)) || '?', fmt(TV(big)))]);
  if (pt.exp > 0 && tt.exp > 0) {
    const d = Math.round((tt.exp / pt.exp - 1) * 100);
    if (d) out.push(d > 0 ? ['📈', T('stVsUp', d)] : ['📉', T('stVsDown', -d)]);
  }
  let best = null;
  for (const id in pby) {
    const dv = pby[id] - (by[id] || 0);
    if (dv > 0 && (!best || dv > best[1])) best = [id, dv];
  }
  if (best) {
    const c = cat('exp', best[0]);
    if (c) out.push(['🎉', T('stBest', c.icon + ' ' + nm(c), fmt(best[1]))]);
  }
  const last = b < todayS() ? b : todayS();
  let free = 0;
  for (let d = a; d <= last; d = addPeriod(d, 'daily')) if (!days[d]) free++;
  out.push(['🔢', T('stCount', l.length, free)]);
  return {lines: out, tt};
}
function storyImage(y, m) {
  const sd = storyData(y, m);
  const W = 1080,
    H = 1350,
    c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const rtl = L() === 'ar';
  const ac = getComputedStyle(document.documentElement);
  const c1 = ac.getPropertyValue('--accent').trim() || '#257de0';
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, c1);
  gr.addColorStop(1, '#3b1d8f');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.08)';
  g.beginPath();
  g.arc(W * 0.85, H * 0.12, 260, 0, 7);
  g.fill();
  g.beginPath();
  g.arc(W * 0.1, H * 0.92, 200, 0, 7);
  g.fill();
  const F =
    '"PL Disp","PL Num","PL Text",system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Arabic",Tahoma,sans-serif';
  g.direction = rtl ? 'rtl' : 'ltr';
  g.textAlign = rtl ? 'right' : 'left';
  const X = rtl ? W - 80 : 80;
  g.fillStyle = 'rgba(255,255,255,.8)';
  g.font = '600 38px ' + F;
  g.fillText('📒 ' + T('app'), X, 110);
  g.fillStyle = '#fff';
  g.font = '800 76px ' + F;
  g.fillText(MN(m) + ' ' + y, X, 210);
  g.font = '700 110px ' + F;
  g.fillText(plain(fmt(sd.tt.exp)), X, 360);
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.font = '500 36px ' + F;
  g.fillText(T('expenses'), X, 415);
  let yy = 520;
  const wrap = (txt, max) => {
    const ws = txt.split(' '),
      ls = [];
    let cur = '';
    for (const w of ws) {
      const t2 = cur ? cur + ' ' + w : w;
      if (g.measureText(t2).width > max && cur) {
        ls.push(cur);
        cur = w;
      } else cur = t2;
    }
    if (cur) ls.push(cur);
    return ls;
  };
  for (const [ic, tx] of sd.lines.slice(1)) {
    g.font = '44px ' + F;
    g.fillStyle = '#fff';
    g.fillText(ic, X, yy);
    g.font = '500 38px ' + F;
    const ls = wrap(plain(tx), W - 260);
    ls.forEach((ln, i) => g.fillText(ln, rtl ? X - 80 : X + 80, yy + i * 50));
    yy += Math.max(1, ls.length) * 50 + 34;
    if (yy > H - 120) break;
  }
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.font = '500 28px ' + F;
  g.fillText(T('stFoot'), X, H - 60);
  return c;
}
async function shareStory(y, m) {
  const c = storyImage(y, m);
  const name = 'pocket-ledger-' + y + '-' + pad2(m + 1) + '.png';
  if (window.AndroidBridge && AndroidBridge.shareImage) {
    AndroidBridge.shareImage(name, c.toDataURL('image/png').split(',')[1]);
    return;
  }
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const f = new File([blob], name, {type: 'image/png'});
  try {
    if (navigator.canShare && navigator.canShare({files: [f]})) {
      await navigator.share({files: [f], title: T('stT')});
      return;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 800);
}

/* ---- 21/22/23. receipt items, prices, receipt number ---- */
const rd2 = v => Math.round((+v || 0) * 100) / 100;
const qS = q => String(Math.round((+q || 1) * 1000) / 1000);
const qN = v => {
  const n = parseFloat(
    String(v ?? '')
      .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/[٫,]/g, '.')
  );
  return isFinite(n) ? n : 0;
};
/* item money: whole amounts stay whole, a fraction keeps two decimals (1,250.50 even in dinars) */
function fmtI(n, cur) {
  cur = cur || MAIN();
  n = rd2(n);
  const d0 = decOf(cur);
  const dec = Math.abs(n % 1) > 0.004 ? Math.max(2, d0) : d0;
  let s = numStr(n, dec);
  const sy = curSym(cur);
  const word = /^[A-Za-z\u0600-\u06FF.]+$/.test(sy);
  s = word ? (S.settings.symbolAfter ? s + ' ' + sy : sy + ' ' + s) : sy + s;
  if (n < 0) s = '-' + s;
  return '\u2066' + s + '\u2069';
}
function itemsDesc(items, cur) {
  return (
    '🧾 ' +
    items
      .filter(i => !i.off && String(i.name || '').trim())
      .map(
        i =>
          `${String(i.name).trim()}${i.qty && +i.qty !== 1 ? ' ×' + qS(i.qty) : ''} — ${plain(fmtI(+i.total || 0, cur))}`
      )
      .join('\n🧾 ')
  );
}

/* ---- suggestions while typing: forgiving word matching (ال / لل / بال, one wrong letter, a word still being typed) ---- */
const acW = w => w.replace(/^(وال|بال|فال|كال|لل|ال)(?=\p{L}{2})/u, '');
function acWS(a, b, last) {
  if (a === b) return 3;
  const A = acW(a),
    B = acW(b);
  if (A === B && A.length >= 2) return 3;
  if ((last || a.length >= 3) && (b.startsWith(a) || (A.length >= 2 && B.startsWith(A)))) return 2.2;
  if (A.length >= 4 && B.length >= 4 && levD(A, B) <= 1) return 1.6;
  if (A.length >= 3 && B.includes(A)) return 1.2;
  if (A.length >= 6 && B.length >= 6 && levD(A, B) <= 2) return 1;
  return 0;
}
function acScore(qn, tn) {
  const Q = qn.split(' ').filter(Boolean),
    W = tn.split(' ').filter(Boolean);
  if (!Q.length || !W.length) return 0;
  let sum = 0,
    hit = 0;
  Q.forEach((a, ix) => {
    let b = 0;
    for (const w of W) b = Math.max(b, acWS(a, w, ix === Q.length - 1));
    if (b > 0) {
      hit++;
      sum += b;
    }
  });
  if (hit < Q.length - (Q.length >= 3 ? 1 : 0)) return 0;
  return sum / Q.length + (hit === Q.length ? 1 : 0);
}
/* a small list under the field: tap or ↑↓ Enter to pick, Esc to close */
function acAttach(el, src, row, pick, opt) {
  if (!el || el._ac) return;
  el._ac = 1;
  opt = opt || {};
  let box = null,
    list = [],
    sel = -1,
    tm,
    bl;
  const close = () => {
    clearTimeout(tm);
    if (box) {
      box.remove();
      box = null;
    }
    list = [];
    sel = -1;
  };
  const mark = () => box && box.querySelectorAll('[data-aci]').forEach((c, i) => c.classList.toggle('on', i === sel));
  const show = () => {
    if (document.activeElement !== el) return;
    list = src(el.value) || [];
    if (!list.length) {
      close();
      return;
    }
    if (!box) {
      box = document.createElement('div');
      box.className = 'acbox';
      box.setAttribute('role', 'listbox');
      el.parentNode.classList.add('acp');
      el.insertAdjacentElement('afterend', box);
      box.addEventListener('pointerdown', e => e.preventDefault());
      box.addEventListener('mousedown', e => e.preventDefault());
      box.addEventListener('click', e => {
        const o = e.target.closest('[data-aci]');
        if (!o) return;
        const it = list[+o.dataset.aci];
        close();
        if (it) pick(it);
      });
    }
    sel = -1;
    box.innerHTML =
      (opt.head ? `<div class="achd">${opt.head}</div>` : '') +
      list.map((it, i) => `<div class="aco" role="option" data-aci="${i}">${row(it)}</div>`).join('');
  };
  el.setAttribute('autocomplete', 'off');
  el.addEventListener('input', () => {
    clearTimeout(tm);
    tm = setTimeout(show, 110);
  });
  el.addEventListener('focus', () => {
    clearTimeout(bl);
    if (opt.onFocus !== false || el.value) tm = setTimeout(show, 60);
  });
  el.addEventListener('blur', () => {
    bl = setTimeout(close, 200);
  });
  el.addEventListener('keydown', e => {
    if (!box) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      sel = Math.min(list.length - 1, sel + 1);
      mark();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      sel = Math.max(-1, sel - 1);
      mark();
    } else if (e.key === 'Enter' && sel >= 0) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const it = list[sel];
      close();
      pick(it);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  });
  return {close};
}

/* ---- notes you wrote before ("مسواك للبيت"): typed words bring them back, with their category and usual amount ---- */
let NT_C = null;
function noteIdx(type) {
  const z = S.tx[S.tx.length - 1];
  const key = type + '|' + S.tx.length + '|' + (z ? z.ts + (z.note || '') : '');
  if (NT_C && NT_C.key === key) return NT_C.v;
  const m = {};
  for (const x of S.tx) {
    if (x.type !== type || !x.note) continue;
    const k = NK(x.note);
    if (k.length < 2) continue;
    const e = m[k] || (m[k] = {note: x.note.trim(), n: 0, ts: 0, cats: {}, amts: []});
    e.n++;
    if ((x.ts || 0) >= e.ts) {
      e.ts = x.ts || 0;
      e.note = x.note.trim();
    }
    const ck = (x.catId || '') + '|' + (x.sub || '');
    e.cats[ck] = (e.cats[ck] || 0) + 1;
    e.amts.push(conv(+x.amount || 0, txCur(x)));
  }
  const v = Object.entries(m).map(([k, e]) => {
    const ck = Object.entries(e.cats)
      .sort((a, b) => b[1] - a[1])[0][0]
      .split('|');
    const a = e.amts.slice(-7).sort((p, q) => p - q);
    return {k, note: e.note, n: e.n, ts: e.ts, catId: ck[0], sub: ck[1] || '', amt: a[a.length >> 1] || 0};
  });
  NT_C = {key, v};
  return v;
}
function noteSugs(q, type) {
  const qn = NK(q),
    now = Date.now(),
    L = noteIdx(type),
    rec = e => (now - e.ts < 30 * 864e5 ? 0.5 : 0);
  let r;
  if (!qn) r = L.filter(e => e.n >= 2).map(e => ({e, s: Math.log2(e.n + 1) + rec(e)}));
  else
    r = L.filter(e => e.k !== qn)
      .map(e => {
        const m = acScore(qn, e.k);
        return m ? {e, s: m * 3 + Math.log2(e.n + 1) * 0.6 + rec(e)} : null;
      })
      .filter(Boolean);
  return r
    .sort((a, b) => b.s - a.s)
    .slice(0, 5)
    .map(x => x.e);
}
function noteAC(t, gt, keep, draw) {
  const el = $('tNote');
  if (!el) return;
  const type = gt();
  acAttach(
    el,
    q => noteSugs(q, type),
    e => {
      const c = type !== 'tr' ? cat(type, e.catId) : null;
      return `<span class="acic">${c ? c.icon : '📝'}</span><span class="acn">${esc(e.note)}</span><span class="acm">${e.n > 1 ? T('ntTimes', e.n) + ' · ' : ''}${e.amt > 0 ? fmt(e.amt) : ''}</span>`;
    },
    e => {
      keep();
      t.note = e.note;
      if (type !== 'tr' && (!t._catTouched || t._sug) && cat(type, e.catId)) {
        t.catId = e.catId;
        t.sub = e.sub || '';
        t._sug = true;
      }
      const fillA = !(calc(t.amount) > 0) && e.amt > 0;
      if (fillA) t.amount = String(rnd(conv(e.amt, MAIN(), t.cur), t.cur));
      draw();
      haptic('light');
      ['tNote', ...(fillA ? ['tAmt'] : [])].forEach(id => {
        const x = $(id);
        if (x && x.value) {
          x.classList.remove('filled');
          void x.offsetWidth;
          x.classList.add('filled');
        }
      });
    },
    {head: '🕘 ' + T('ntSug')}
  );
}

function shopSugs(q) {
  const c = {};
  const add = (n, d, w) => {
    n = String(n || '').trim();
    if (n.length < 2) return;
    const k = NK(n);
    const e = (c[k] = c[k] || {n, c: 0, d: ''});
    e.c += w;
    if (d > e.d) {
      e.d = d;
      e.n = n;
    }
  };
  (S.tx || []).forEach(t => add(t.shop, t.date, 3));
  (S.prices || []).forEach(r => add(r.shop, r.d, 0.2));
  const Q = NK(q);
  let l = Object.values(c);
  if (Q)
    l = l.filter(e => {
      const k = NK(e.n);
      return (
        k !== Q &&
        (k.includes(Q) ||
          k.split(' ').some(w => w.startsWith(Q)) ||
          (Q.length >= 4 && levD(k.slice(0, Q.length), Q) <= 1))
      );
    });
  return l.sort((a, b) => b.c - a.c || (a.d < b.d ? 1 : -1)).slice(0, 6);
}
function shopAC(t, keep) {
  const el = $('tShop');
  if (!el) return;
  acAttach(
    el,
    shopSugs,
    e =>
      `<span class="acn">${esc(e.n)}</span><span class="acm">${e.c >= 3 ? T('ntTimes', Math.round(e.c / 3)) : ''}</span>`,
    e => {
      keep();
      t.shop = e.n;
      el.value = e.n;
      el.classList.remove('filled');
      void el.offsetWidth;
      el.classList.add('filled');
      haptic('light');
    },
    {head: T('shopL')}
  );
}
/* ---- item names from your price history ---- */
function itSugs(qv) {
  const qn = NK(qv);
  if (qn.length < 2) return [];
  return pGroups()
    .map(g => {
      const gn = NK(g.name);
      if (gn === qn) return null;
      const m = Math.max(acScore(qn, gn), acScore(qn, g.k));
      return m ? {g, s: m * 3 + Math.log2(g.l.length + 1) * 0.5} : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.s - a.s)
    .slice(0, 5)
    .map(x => x.g);
}
const itLastP = g => {
  const ps = g.l
    .slice(-5)
    .map(x => conv(x.p, x.cur))
    .sort((a, b) => a - b);
  return ps[ps.length >> 1] || 0;
};

/* ---- the items of a purchase: edit in place, qty × price = line total, live sum against the amount ---- */
function itEditor(t, type, keep) {
  const box = $('itEd');
  if (!box) return;
  const cur = () => ($('tCur') && $('tCur').value) || t.cur;
  if (!t.its)
    t.its = (t.items || []).map(i => ({name: i.n || '', qty: +i.q || 1, total: +i.t || 0, ...(i.c ? {chk: 1} : {})}));
  const its = t.its;
  its.forEach(i => {
    if (!(+i.qty > 0)) i.qty = 1;
    if (!(+i.price > 0) && +i.total > 0) i.price = rd2(i.total / i.qty);
  });
  if (t._itemsDesc === undefined && its.length && String(t.desc || '') === itemsDesc(its, cur())) t._itemsDesc = t.desc;
  const exp = type === 'exp';
  const hint = i => {
    if (!exp || i.off || String(i.name || '').trim().length < 2) return '';
    const g = pFind(i.name);
    if (!g) return +i.total > 0 ? `<span class="new">${T('itNew')}</span>` : '';
    const r = pRecord(i, {d: todayS(), cur: cur()});
    const {a, b, g: gu} = pCmp(g, r, cur());
    const ch = a > 0 && b > 0 ? b / a - 1 : 0;
    return `🔗 ${esc(g.name)} · ${T('slLast', pFmt(a, gu))} ${b > 0 && Math.abs(ch) <= 0.6 ? pctTag(ch) : ''}`;
  };
  const row = (i, k) => `<div class="itr${i.off ? ' off' : ''}${i.chk && !i.off ? ' chk' : ''}" data-k="${k}">
    <div class="itr1"><input type="checkbox" data-ic ${i.off ? '' : 'checked'} aria-label="✓"><input class="i" data-in value="${esc(i.name || '')}" placeholder="${T('prItem')}" enterkeyhint="next" autocomplete="off"><button type="button" class="iconbtn" data-idel title="${T('del')}" aria-label="${T('del')}">🗑️</button></div>
    <div class="itr2"><label class="itf"><small>${T('itQtyL')}</small><span class="qst"><button type="button" data-qm aria-label="−">−</button><input data-iq type="text" inputmode="decimal" value="${qS(i.qty)}" aria-label="${T('prQty')}" enterkeyhint="next"><button type="button" data-qp aria-label="+">+</button></span></label>
    <label class="itf"><small>${T('prPrice')}</small><input class="i" data-money data-ip type="text" inputmode="decimal" value="${+i.price > 0 ? rd2(i.price) : ''}" placeholder="0" enterkeyhint="next"></label>
    <label class="itf"><small>${T('itLine')}</small><input class="i" data-money data-it type="text" inputmode="decimal" value="${+i.total > 0 ? rd2(i.total) : ''}" placeholder="0" enterkeyhint="next"></label></div>
    <div class="itm">${hint(i)}</div></div>`;
  const open = t._itOpen !== undefined ? t._itOpen : its.length > 0;
  box.innerHTML = `<details class="itbox"${open ? ' open' : ''}><summary><b>${T('itT')}</b> <span class="itcnt" data-icnt></span> <span class="muted" data-iopt></span></summary>
    ${its.length && t._scan ? `<div class="muted" style="margin:6px 0 0">${T('itHint')}</div>` : ''}<div class="itchk" data-ichk hidden></div><div data-irows>${its.map(row).join('')}</div>
    <div class="itfoot"><button type="button" class="btn ghost sm" data-iadd>＋ ${T('itAdd')}</button><span class="itsum" data-itot></span><button type="button" class="btn sm" data-iuse hidden>⤴ ${T('itUse')}</button></div></details>`;
  const q = s => box.querySelector(s),
    R = k => q(`.itr[data-k="${k}"]`),
    K = el => {
      const r = el.closest('.itr');
      return r ? +r.dataset.k : -1;
    };
  const setF = (k, s, v) => {
    const r = R(k),
      f = r && r.querySelector(s);
    if (f && document.activeElement !== f) {
      f.value = v > 0 ? String(rd2(v)) : '';
      f.classList.remove('itlive');
      void f.offsetWidth;
      f.classList.add('itlive');
    }
  };
  const hintUp = k => {
    const r = R(k);
    if (r && its[k]) r.querySelector('.itm').innerHTML = hint(its[k]);
  };
  const syncD = () => {
    const d = $('tDesc');
    if (!d) return;
    const named = its.filter(i => !i.off && String(i.name || '').trim() && +i.total > 0);
    if (t._itemsDesc === undefined && (d.value.trim() || named.length < 2)) return;
    if (d.value.trim() === '' || d.value === t._itemsDesc) {
      const nd = named.length ? itemsDesc(named, cur()) : '';
      d.value = nd;
      t.desc = nd;
      t._itemsDesc = nd;
    }
  };
  const upd = () => {
    const on = its.filter(i => !i.off && (+i.total > 0 || String(i.name || '').trim()));
    const sm = rd2(its.filter(i => !i.off).reduce((a, i) => a + (+i.total || 0), 0));
    const a = calc(($('tAmt') || {}).value || '') || 0,
      c = cur();
    q('[data-icnt]').textContent = on.length ? `(${on.length})` : '';
    q('[data-iopt]').textContent = on.length ? (sm > 0 ? fmtI(sm, c).replace(/[\u2066\u2069]/g, '') : '') : T('itOpt');
    const tot = q('[data-itot]'),
      use = q('[data-iuse]');
    if (sm > 0) {
      const ok = a > 0 && Math.abs(sm - a) < 0.01;
      tot.className = 'itsum' + (a > 0 ? (ok ? ' ok' : ' bad') : '');
      tot.innerHTML = `${T('itSum', fmtI(sm, c))} ${a > 0 ? (ok ? '✓' : '≠ ' + fmtI(a, c)) : ''}`;
      use.hidden = ok;
    } else {
      tot.textContent = '';
      use.hidden = true;
    }
    const nc = its.filter(i => i.chk && !i.off).length,
      ch = q('[data-ichk]');
    ch.hidden = !nc;
    ch.textContent = nc ? '⚠️ ' + T('itChk', nc) : '';
    syncD();
  };
  const bindAC = () =>
    box.querySelectorAll('[data-in]').forEach(el =>
      acAttach(
        el,
        itSugs,
        g =>
          `<span class="acic">🏷️</span><span class="acn">${esc(g.name)}</span><span class="acm">${pFmt(itLastP(g), null)}</span>`,
        g => {
          const k = K(el);
          if (k < 0) return;
          const i = its[k];
          i.name = g.name;
          el.value = g.name;
          t._itsEdited = 1;
          if (!(+i.price > 0)) {
            const p = rd2(conv(itLastP(g), MAIN(), cur()));
            if (p > 0) {
              i.price = p;
              i.total = rd2((+i.qty || 1) * p);
              setF(k, '[data-ip]', p);
              setF(k, '[data-it]', i.total);
            }
          }
          hintUp(k);
          upd();
          const f = R(k).querySelector('[data-ip]');
          f.focus();
          try {
            f.select();
          } catch (e) {}
        },
        {onFocus: false}
      )
    );
  const rowsR = () => {
    q('[data-irows]').innerHTML = its.map(row).join('');
    autoDir(box);
    bindAC();
    upd();
  };
  const addRow = () => {
    const d = q('details');
    d.open = true;
    t._itOpen = true;
    const z = its.length - 1;
    if (z >= 0 && !String(its[z].name || '').trim() && !(+its[z].total > 0)) {
      R(z).querySelector('[data-in]').focus();
      return;
    }
    its.push({name: '', qty: 1, price: 0, total: 0});
    q('[data-irows]').insertAdjacentHTML('beforeend', row(its[its.length - 1], its.length - 1));
    autoDir(box);
    bindAC();
    R(its.length - 1)
      .querySelector('[data-in]')
      .focus();
    upd();
  };
  box.addEventListener('input', e => {
    const el = e.target,
      k = K(el);
    if (k < 0) return;
    const i = its[k];
    t._itsEdited = 1;
    if (el.matches('[data-in]')) {
      i.name = el.value;
      clearTimeout(box._ht);
      box._ht = setTimeout(() => {
        hintUp(k);
        upd();
      }, 350);
      return;
    }
    if (el.matches('[data-iq]')) {
      const v = qN(el.value);
      if (!(v > 0)) return;
      i.qty = v;
      if (+i.price > 0) {
        i.total = rd2(v * i.price);
        setF(k, '[data-it]', i.total);
      } else if (+i.total > 0) {
        i.price = rd2(i.total / v);
        setF(k, '[data-ip]', i.price);
      }
    } else if (el.matches('[data-ip]')) {
      const v = calc(el.value) || 0;
      i.price = v;
      i.total = rd2((+i.qty || 1) * v);
      setF(k, '[data-it]', i.total);
    } else if (el.matches('[data-it]')) {
      const v = calc(el.value) || 0;
      i.total = v;
      i.price = rd2(v / (+i.qty || 1));
      setF(k, '[data-ip]', i.price);
    } else return;
    if (i.chk) {
      delete i.chk;
      R(k).classList.remove('chk');
    }
    clearTimeout(box._ht);
    box._ht = setTimeout(() => hintUp(k), 350);
    upd();
  });
  box.addEventListener('change', e => {
    const el = e.target,
      k = K(el);
    if (k < 0) return;
    const i = its[k];
    if (el.matches('[data-ic]')) {
      i.off = !el.checked;
      t._itsEdited = 1;
      const r = R(k);
      r.classList.toggle('off', !!i.off);
      r.classList.toggle('chk', !!i.chk && !i.off);
      hintUp(k);
      upd();
    } else if (el.matches('[data-in]')) {
      i.name = el.value.trim();
      hintUp(k);
      syncD();
    } else if (el.matches('[data-iq]')) {
      el.value = qS(i.qty);
    }
  });
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !box.contains(b)) return;
    if (b.matches('[data-iadd]')) {
      addRow();
      return;
    }
    if (b.matches('[data-iuse]')) {
      const sm = rd2(its.filter(i => !i.off).reduce((a, i) => a + (+i.total || 0), 0)),
        A = $('tAmt');
      if (A && sm > 0) {
        A.value = String(sm);
        A.dispatchEvent(new Event('input', {bubbles: true}));
        A.classList.remove('filled');
        void A.offsetWidth;
        A.classList.add('filled');
        haptic('success');
      }
      upd();
      return;
    }
    const k = K(b);
    if (k < 0) return;
    const i = its[k];
    if (b.matches('[data-qm],[data-qp]')) {
      const q0 = +i.qty || 1,
        up = b.matches('[data-qp]');
      const v = up ? Math.floor(q0 + 1e-9) + 1 : q0 > 1 ? Math.ceil(q0 - 1e-9) - 1 : q0;
      haptic('light');
      if (v === q0) return;
      i.qty = v;
      R(k).querySelector('[data-iq]').value = qS(v);
      if (+i.price > 0) {
        i.total = rd2(v * i.price);
        setF(k, '[data-it]', i.total);
      } else if (+i.total > 0) {
        i.price = rd2(i.total / v);
        setF(k, '[data-ip]', i.price);
      }
      if (i.chk) {
        delete i.chk;
        R(k).classList.remove('chk');
      }
      t._itsEdited = 1;
      hintUp(k);
      upd();
      return;
    }
    if (b.matches('[data-idel]')) {
      its.splice(k, 1);
      t._itsEdited = 1;
      haptic('light');
      const r = R(k);
      r.classList.add('gone');
      setTimeout(rowsR, 170);
    }
  });
  box.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.matches('input')) return;
    const el = e.target,
      k = K(el);
    if (k < 0) return;
    e.preventDefault();
    const go = s => {
      const f = R(k).querySelector(s);
      f.focus();
      try {
        f.select();
      } catch (x) {}
    };
    if (el.matches('[data-in],[data-iq]')) go('[data-ip]');
    else if (k < its.length - 1)
      R(k + 1)
        .querySelector('[data-in]')
        .focus();
    else addRow();
  });
  q('details').addEventListener('toggle', () => {
    t._itOpen = q('details').open;
  });
  if ($('tAmt')) $('tAmt').addEventListener('input', upd);
  if ($('tCur')) $('tCur').addEventListener('change', upd);
  autoDir(box);
  bindAC();
  upd();
}
/* receipt lines → items. Knows qty × price = total in any column order, splits glued numbers,
   joins names that wrap onto the next line, and checks the items against the receipt total */
function parseItems(text, rtotal, rsub) {
  const raw = rcDig(text).replace(/[‎‏‪-‮⁦-⁩]/g, '');
  const lines = raw
    .split('\n')
    .map(x => x.trim())
    .filter(Boolean);
  const hdr = l =>
    /\b(item|items|description|qty)\b|الصنف|الماده|المواد|البيان|\bprice\b.*\btotal\b|\bdisc\s*%?\b.*\btotal\b/i.test(
      arNorm(l)
    );
  let st = lines.findIndex(hdr);
  st = st < 0 ? 0 : st + 1;
  const out = [];
  const isNum = x => /^\d[\d.,]*$/.test(x);
  const dl = (x, y) => levD(String(Math.round(x)), String(Math.round(y)));
  for (let i = st; i < lines.length; i++) {
    const l = lines[i],
      n = arNorm(l);
    if (hdr(l)) continue;
    if (/\bt[o0][lt]?al\s*q/.test(n)) break;
    /* a "total" word ends the items, unless the line proves it is an item (qty × price = total: "لبنة الصافي") */
    if (
      RC_TOT.some(([k, ws]) => k >= 2 && ws.some(w => n.includes(w))) ||
      /اجمالي|\btotal\b|subtotal|صافي\s*م/.test(n)
    ) {
      const v = rcLineNums(l, '').filter(x => x > 0);
      const big = Math.max(rtotal || 0, rsub || 0);
      const pr = v.some((a, i) =>
        v.some(
          (b, j) =>
            j !== i &&
            a < 1000 &&
            b >= 50 &&
            v.some((c, k) => k !== i && k !== j && Math.abs(a * b - c) <= Math.max(2, c * 0.01))
        )
      );
      if (!(pr && big > 0 && Math.max(...v) < big * 0.5)) break;
    }
    if (RC_EXC.filter(w => !['item', 'items', 'qty', 'quantity', 'عدد', 'الكميه'].includes(w)).some(w => n.includes(w)))
      continue;
    const toks = l
      .split(/\s+/)
      .map(x => x.replace(/["'`”“’‘|>)(<_]/g, ''))
      .filter(Boolean);
    const nums = [],
      nameT = [];
    let firstNum = null;
    for (const tk of toks) {
      const c = tk.replace(/^[©®]$/, '0');
      if (isNum(c)) {
        if (firstNum === null) firstNum = nameT.length === 0;
        const g = c.match(/^(\d\.\d{2})(\d{3,})$/);
        if (g) {
          nums.push(+g[1], +g[2]);
        } else nums.push(rcNum(c, ''));
      } else nameT.push(tk.replace(/^£(\d+)$/, '$1غ').replace(/^£(\d+)/, '$1غ '));
    }
    const hasAr = nameT.some(x => /[\u0600-\u06FF]/.test(x));
    const name = nameT
      .filter(x => !(hasAr && /^[A-Za-z]{1,3}\d*\.?$/.test(x)))
      .join(' ')
      .replace(/[^\p{L}\p{N}+%.\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const letters = (name.match(/\p{L}/gu) || []).length;
    if (!nums.some(v => v > 0)) {
      const pv = out[out.length - 1];
      if (pv && (pv.c || 0) < 2 && letters >= 1 && name.length <= 30) {
        pv.name = (pv.name + ' ' + name).slice(0, 48);
        pv.c = (pv.c || 0) + 1;
      }
      continue;
    }
    const nz = nums.filter(v => v > 0);
    let q = 1,
      pr = 0,
      tt = 0,
      alt = 0,
      ok = 0;
    found: for (let x = 0; x < nz.length; x++)
      for (let y = 0; y < nz.length; y++)
        for (let z = 0; z < nz.length; z++) {
          if (x === y || y === z || x === z) continue;
          const a1 = nz[x],
            b1 = nz[y],
            c1 = nz[z];
          if (a1 < 1000 && b1 >= 50 && Math.abs(a1 * b1 - c1) <= Math.max(2, c1 * 0.01)) {
            q = a1;
            pr = b1;
            tt = c1;
            ok = 1;
            break found;
          }
        }
    /* a garbled name is kept only when qty × price = total proves the line is an item */
    if (letters < 3 && !(ok && nz.length >= 3)) continue;
    if (!tt) {
      const rev = firstNum;
      tt = rev ? nz[0] : nz[nz.length - 1];
      if (nz.length >= 2) {
        pr = rev ? nz[1] : nz[nz.length - 2];
        const qq = nz.length >= 3 ? (rev ? nz[nz.length - 1] : nz[0]) : 1;
        q = qq < 1000 && qq > 0 ? qq : 1;
        const a2 = q * pr;
        if (tt < 50 && pr >= 50 && q < 100 && nz.length >= 3) tt = rd2(a2);
        if (
          pr >= 50 &&
          ((a2 >= tt * 0.2 && a2 <= tt * 5) || dl(a2, tt) <= 1) &&
          Math.abs(a2 - tt) > Math.max(2, tt * 0.01)
        )
          alt = Math.round(a2 * 100) / 100;
        else {
          pr = tt / q;
        }
      } else pr = tt;
    }
    /* a cut-off line total ("4,00" for 4,800): take qty × price, to be checked */
    if (tt < 50 && !(alt >= 50) && nz.length >= 3 && q > 0 && q < 100 && pr >= 50) {
      tt = rd2(q * pr);
      alt = 0;
      ok = 0;
    }
    if (tt < 50 && !(alt >= 50)) continue;
    /* an amount near the whole receipt is the (misread) subtotal line, not an item; more than the receipt is a misread */
    const big = Math.max(rtotal || 0, rsub || 0);
    if (big > 0) {
      if (tt >= big * 0.6 && out.length >= 2) break;
      if (tt > big * 1.02) continue;
    }
    if (!ok && nz.length === 1) ok = 1;
    if (!ok && !alt) {
      q = 1;
      pr = tt;
    }
    out.push({name: (letters >= 3 ? name : '').slice(0, 48) || '…', qty: q, price: rd2(pr), total: tt, alt, c: 0, ok});
  }
  /* reconcile: if the items do not add up to the receipt total, use qty × price where the printed line total was misread */
  /* the items add up to the subtotal (before rounding or discount), else to the total */
  const sum = a => a.reduce((x, i) => x + i.total, 0);
  const cand = out.filter(i => i.alt);
  const tgs = [rsub, rtotal].filter((v, i, a) => v > 0 && a.indexOf(v) === i);
  const tolOf = v => Math.max(1, v * 0.003);
  let hit = tgs.find(v => Math.abs(sum(out) - v) <= tolOf(v));
  if (!hit && cand.length && cand.length <= 12)
    for (const v of tgs) {
      let best = null;
      for (let m = 1; m < 1 << cand.length; m++) {
        let s2 = sum(out);
        cand.forEach((it, j) => {
          if (m & (1 << j)) s2 += it.alt - it.total;
        });
        const d = Math.abs(s2 - v);
        if (!best || d < best.d) best = {m, d};
      }
      if (best && best.d <= tolOf(v)) {
        cand.forEach((it, j) => {
          if (best.m & (1 << j)) {
            it.total = it.alt;
            it.fixed = 1;
          }
        });
        hit = v;
        break;
      }
    }
  if (!hit)
    cand.forEach(it => {
      if (dl(it.alt, it.total) <= 1) {
        it.total = it.alt;
        it.fixed = 1;
      }
    });
  const all = !!hit;
  out.forEach(i => {
    if (all || i.fixed) i.ok = 1;
    if (!i.ok) i.chk = 1;
  });
  return out.map(({c, alt, ok, ...x}) => x);
}
function rcptNo(text) {
  const raw = rcDig(text).replace(/[‎‏‪-‮⁦-⁩]/g, '');
  let m = raw.match(/\b([A-Z]{1,4}\d{7,})\b/);
  if (m) return m[1];
  const n = arNorm(raw);
  m = n.match(/(?:invoice|receipt|bill|order)\s*(?:no|number|#)\.?\s*[:#]?\s*([a-z0-9][a-z0-9-]{3,})/);
  if (m) return m[1].toUpperCase();
  m = n.match(/رقم\s*(?:الفاتوره|الوصل|الايصال|الطلب)\s*[:#]?\s*([0-9a-z][0-9a-z-]{3,})/);
  return m ? m[1].toUpperCase() : '';
}
/* ---- 18. category from the note ---- */
function catSuggest(type, note) {
  const k = NK(note);
  if (k.length < 2 || type === 'tr') return null;
  const cats = S.categories[type] || [];
  const ws = k.split(' ').filter(w => w.length >= 3);
  const cnt = {};
  for (const t of S.tx) {
    if (t.type !== type || !t.note) continue;
    const n = NK(t.note);
    let s = 0;
    if (n === k) s = 4;
    else if (k.length >= 3 && n.startsWith(k)) s = 2;
    else if (ws.length && ws.some(w => n.split(' ').includes(w))) s = 1;
    if (s) {
      const key = t.catId + '|' + (t.sub || '');
      cnt[key] = (cnt[key] || 0) + s;
    }
  }
  let best = null;
  for (const key in cnt) if (!best || cnt[key] > cnt[best]) best = key;
  if (best) {
    const [catId, sub] = best.split('|');
    if (cats.some(c => c.id === catId)) return {catId, sub};
  }
  const g = guessCat(type, {merchant: note, text: note});
  return g ? {catId: g.catId, sub: g.sub || ''} : null;
}

/* ---- 17. quick text / voice entry ---- */
const QN = {
  صفر: 0,
  واحد: 1,
  وحده: 1,
  اثنين: 2,
  ثنين: 2,
  اثنان: 2,
  ثلاث: 3,
  ثلاثه: 3,
  تلاث: 3,
  تلاثه: 3,
  اربع: 4,
  اربعه: 4,
  خمس: 5,
  خمسه: 5,
  ست: 6,
  سته: 6,
  سبع: 7,
  سبعه: 7,
  ثمان: 8,
  ثمانيه: 8,
  ثمن: 8,
  ثمنيه: 8,
  تسع: 9,
  تسعه: 9,
  عشر: 10,
  عشره: 10,
  احدعش: 11,
  احدعشر: 11,
  اثنعش: 12,
  اثنعشر: 12,
  ثنعش: 12,
  ثلطعش: 13,
  ثلاثطعش: 13,
  تلطعش: 13,
  اربعطعش: 14,
  خمسطعش: 15,
  ستطعش: 16,
  سبعطعش: 17,
  ثمنطعش: 18,
  تسعطعش: 19,
  عشرين: 20,
  ثلاثين: 30,
  تلاثين: 30,
  اربعين: 40,
  خمسين: 50,
  ستين: 60,
  سبعين: 70,
  ثمانين: 80,
  ثمنين: 80,
  تسعين: 90,
  ميه: 100,
  مئه: 100,
  مايه: 100,
  ميتين: 200,
  مئتين: 200,
  ثلاثميه: 300,
  ثلثميه: 300,
  تلثميه: 300,
  اربعميه: 400,
  خمسميه: 500,
  ستميه: 600,
  سبعميه: 700,
  ثمنميه: 800,
  ثمانميه: 800,
  تسعميه: 900,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100
};
const QM = {الف: 1e3, الاف: 1e3, thousand: 1e3, k: 1e3, مليون: 1e6, ملايين: 1e6, million: 1e6};
const QFILL = new Set([
  'علي',
  'استلمت',
  'قبضت',
  'وصلني',
  'صرفت',
  'دفعت',
  'اشتريت',
  'شريت',
  'اخذت',
  'حطيت',
  'على',
  'عل',
  'ع',
  'من',
  'في',
  'ب',
  'ل',
  'الى',
  'دينار',
  'دنانير',
  'الدينار',
  'عراقي',
  'اليوم',
  'امس',
  'البارحه',
  'قبل',
  'يومين',
  'اول',
  'و',
  'spent',
  'paid',
  'bought',
  'on',
  'for',
  'at',
  'of',
  'in',
  'to',
  'the',
  'a',
  'an',
  'dinar',
  'dinars',
  'iqd',
  'today',
  'yesterday',
  'i',
  'my',
  'got',
  'received',
  'dollar',
  'dollars',
  'usd',
  'دولار',
  'يورو',
  'euro'
]);
function parseQuick(text) {
  let n = arNorm(text)
    .replace(/(\d)\s*(k|الف|مليون)\b/g, '$1 $2')
    .replace(/[،,]/g, ' ')
    .replace(/(\d)\s+(\d{3})\b/g, '$1$2');
  const toks = n.split(/\s+/).filter(Boolean);
  let total = 0,
    cur = 0,
    lastMul = 0,
    found = false,
    ended = false;
  const used = new Set();
  const numOf = w => {
    if (/^\d+(\.\d+)?$/.test(w)) return +w;
    if (w in QN) return QN[w];
    return null;
  };
  for (let i = 0; i < toks.length; i++) {
    let w = toks[i];
    if (ended) break;
    let w2 =
      w.length > 2 &&
      w[0] === 'و' &&
      (numOf(w.slice(1)) !== null || w.slice(1) in QM || ['نص', 'نصف', 'ربع', 'الفين', 'مليونين'].includes(w.slice(1)))
        ? w.slice(1)
        : w;
    const v = numOf(w2);
    if (v !== null) {
      if (v === 100 && cur > 0 && cur < 10) cur *= 100;
      else cur += v;
      found = true;
      used.add(i);
      continue;
    }
    if (w2 === 'الفين') {
      total += cur * 1e3 + 2e3;
      cur = 0;
      lastMul = 1e3;
      found = true;
      used.add(i);
      continue;
    }
    if (w2 === 'مليونين') {
      total += 2e6;
      lastMul = 1e6;
      found = true;
      used.add(i);
      continue;
    }
    if (w2 in QM) {
      total += (cur || 1) * QM[w2];
      cur = 0;
      lastMul = QM[w2];
      found = true;
      used.add(i);
      continue;
    }
    if ((w2 === 'نص' || w2 === 'نصف' || w2 === 'half') && found) {
      if (lastMul) {
        total += lastMul / 2;
      } else cur += 0.5;
      used.add(i);
      continue;
    }
    if (w2 === 'ربع') {
      const nx = toks[i + 1];
      if (nx && nx in QM) {
        total += QM[nx] / 4;
        lastMul = QM[nx];
        found = true;
        used.add(i);
        used.add(i + 1);
        i++;
        continue;
      }
      if (found && lastMul) {
        total += lastMul / 4;
        used.add(i);
        continue;
      }
    }
    if (w === 'و' && found) {
      used.add(i);
      continue;
    }
    if (found) ended = true;
  }
  const amount = Math.round((total + cur) * 100) / 100;
  const type = /راتب|استلمت|قبضت|وصلني|دخل|ربحت|مكافاه|salary|received|income|earned|bonus/.test(n) ? 'inc' : 'exp';
  const cur2 = /دولار|\$|usd|dollar/.test(n) ? 'USD' : /يورو|euro|€/.test(n) ? 'EUR' : '';
  const date = /اول امس|قبل يومين|day before yesterday/.test(n)
    ? dAgo(2)
    : /امس|البارحه|yesterday/.test(n)
      ? dAgo(1)
      : '';
  const note = toks
    .filter((w, i) => !used.has(i) && !QFILL.has(w) && !/^\d/.test(w))
    .join(' ')
    .slice(0, 40);
  return {amount, type, cur: cur2, date, note};
}
/* voice entry: our own sheet with live text; Android uses the phone's recognizer inside the app (offline first, online if needed), the Google dialog is the last resort */
function listen(cb) {
  const AB = window.AndroidBridge;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const nat = !!(AB && AB.voiceStart && (!AB.hasVoice2 || AB.hasVoice2()));
  const old = false; /* the Google voice dialog is never used: in-app recognition only (user's choice) */
  if (!nat && !SR) {
    if (old) {
      window.onVoice = s => {
        window.onVoice = null;
        cb(String(s || ''));
      };
      suppressLock();
      AB.voice(S.settings.vLang || (L() === 'ar' ? 'ar-IQ' : 'en-US'));
      return true;
    }
    return false;
  }
  let lang = S.settings.vLang || (L() === 'ar' ? 'ar-IQ' : 'en-US'),
    txt = '',
    done = false,
    rec = null,
    state = 'wait';
  const mic =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/></svg>';
  const ov = document.createElement('div');
  ov.className = 'vov wait';
  ov.id = 'vov';
  ov.innerHTML = `<div class="vcard" role="dialog" aria-live="polite"><div class="vlang">${[
    ['ar-IQ', 'العربية'],
    ['en-US', 'English']
  ]
    .map(([k, l]) => `<button type="button" data-vl="${k}" class="${k === lang ? 'on' : ''}">${l}</button>`)
    .join('')}</div>
    <button type="button" class="vmic noic" id="vMic" aria-label="mic"><i></i><i></i>${mic}</button><div class="vtx ph" id="vTx">${T('vWait')}</div><div class="vhint" id="vHint">${T('vEx')}</div>
    <div class="row"><button type="button" class="btn ghost" id="vCancel">${T('cancel')}</button><button type="button" class="btn" id="vDone">${T('vDone')}</button></div></div>`;
  document.body.appendChild(ov);
  suppressLock();
  const tx = ov.querySelector('#vTx'),
    hint = ov.querySelector('#vHint'),
    mb = ov.querySelector('#vMic');
  const say = (t, ph) => {
    tx.textContent = t;
    tx.classList.toggle('ph', !!ph);
  };
  const setS = st => {
    state = st;
    ov.classList.toggle('wait', st === 'wait');
    ov.classList.toggle('idle', st === 'idle');
    if (st !== 'listen') mb.style.removeProperty('--lv');
  };
  const finish = v => {
    if (done) return;
    done = true;
    window.onVoiceEv = null;
    try {
      if (rec) rec.abort();
    } catch (e) {}
    ov.remove();
    cb(v);
  };
  const fallback = () => {
    if (old) {
      done = true;
      window.onVoiceEv = null;
      ov.remove();
      window.onVoice = s => {
        window.onVoice = null;
        cb(String(s || ''));
      };
      suppressLock();
      AB.voice(lang);
    } else {
      setS('idle');
      say(T('vNoSvc'), 1);
      hint.textContent = '';
    }
  };
  const err = code => {
    code = +code;
    if (done) return;
    if (txt) {
      finish(txt);
      return;
    }
    setS('idle');
    if (code === 6 || code === 7) {
      say(T('vAgain'), 1);
      return;
    }
    if (code === 9) {
      say(T('vMicPerm'), 1);
      hint.textContent = '';
      return;
    }
    if (code === 12 || code === 13) {
      say(T('vNet'), 1);
      hint.textContent = '';
      return;
    }
    if (code === 8) {
      if (nat)
        try {
          AB.voiceCancel();
        } catch (e) {}
      setTimeout(() => {
        if (!done) start();
      }, 400);
      return;
    }
    say(T('vAgain'), 1);
    if (!hint.textContent || hint.textContent === T('vEx')) hint.textContent = '#' + code;
  };
  window.onVoiceEv = (t, d) => {
    if (done) return;
    if (t === 'ready') {
      setS('listen');
      say(T('vSay'), 1);
    } else if (t === 'rms') {
      const v = Math.max(0, Math.min(10, +d || 0));
      mb.style.setProperty('--lv', (1 + v / 14).toFixed(2));
    } else if (t === 'partial') {
      txt = d;
      say(d);
    } else if (t === 'result') {
      txt = d || txt;
      if (txt) {
        say(txt);
        setTimeout(() => finish(txt), 350);
      } else err(7);
    } else if (t === 'end') {
      setS('wait');
    } else if (t === 'diag') {
      try {
        logErr('voice', d);
      } catch (e) {}
      hint.textContent = d;
    } else if (t === 'error') err(d);
  };
  const start = () => {
    txt = '';
    setS('wait');
    say(T('vWait'), 1);
    hint.textContent = T('vEx');
    if (nat) {
      try {
        AB.voiceStart(lang);
      } catch (e) {
        fallback();
      }
      return;
    }
    try {
      rec = new SR();
      rec.lang = lang;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.continuous = false;
      rec.onstart = () => window.onVoiceEv && window.onVoiceEv('ready', '');
      rec.onresult = e => {
        let f = '',
          p = '';
        for (const r of e.results) {
          if (r.isFinal) f += r[0].transcript;
          else p += r[0].transcript;
        }
        if (f) window.onVoiceEv && window.onVoiceEv('result', f);
        else if (p) window.onVoiceEv && window.onVoiceEv('partial', p);
      };
      rec.onerror = e => {
        const m = {
          'no-speech': 6,
          'not-allowed': 9,
          'service-not-allowed': 9,
          network: 2,
          'language-not-supported': 12,
          aborted: -1
        }[e.error];
        if (m === -1) return;
        window.onVoiceEv && window.onVoiceEv('error', String(m || 5));
      };
      rec.onend = () => {
        if (!done && state !== 'idle') {
          if (txt) finish(txt);
          else err(7);
        }
      };
      rec.start();
    } catch (e) {
      fallback();
    }
  };
  ov.querySelectorAll('[data-vl]').forEach(
    b =>
      (b.onclick = () => {
        lang = b.dataset.vl;
        S.settings.vLang = lang;
        save();
        ov.querySelectorAll('[data-vl]').forEach(x => x.classList.toggle('on', x === b));
        try {
          if (nat) AB.voiceCancel();
          else if (rec) rec.abort();
        } catch (e) {}
        haptic('light');
        setTimeout(start, 150);
      })
  );
  mb.onclick = () => {
    if (state === 'idle') {
      haptic('light');
      start();
    } else {
      try {
        if (nat) AB.voiceStop();
        else if (rec) rec.stop();
      } catch (e) {}
    }
  };
  ov.querySelector('#vDone').onclick = () => {
    if (txt) finish(txt);
    else {
      try {
        if (nat) AB.voiceStop();
        else if (rec) rec.stop();
      } catch (e) {}
    }
  };
  ov.querySelector('#vCancel').onclick = () => {
    try {
      if (nat) AB.voiceCancel();
    } catch (e) {}
    finish(null);
  };
  ov.addEventListener('click', e => {
    if (e.target === ov) {
      try {
        if (nat) AB.voiceCancel();
      } catch (e2) {}
      finish(null);
    }
  });
  start();
  return true;
}

/* ---- stats › insights ---- */
function renderInsights() {
  const s = S.settings,
    w = s.work || {};
  const yN = now.getFullYear(),
    mN = now.getMonth();
  const [sy, sm] = U.stM ? mBack(yN, mN, 1) : [yN, mN];
  const an = anomalies(),
    subs = hiddenSubs(),
    hd = heatData(),
    sd = storyData(sy, sm),
    rate = hourRate();
  const [ma, mb] = monthRange(yN, mN);
  const mexp = totals(txIn(ma, mb)).exp;
  const topH = S.tx
    .filter(t => t.type === 'exp' && t.date >= ma && t.date <= mb)
    .sort((a, b) => TV(b) - TV(a))
    .slice(0, 5);
  const wk = [0, 1, 2, 3, 4, 5, 6].map(i => (i + (+s.weekStart || 0)) % 7);
  const mx = Math.max(1, ...hd.grid.flat());
  let peak = null;
  hd.grid.forEach((r, d) =>
    r.forEach((v, b) => {
      if (v > 0 && (!peak || v > peak.v)) peak = {v, d, b};
    })
  );
  const peakCat = peak ? Object.entries(hd.cats[peak.d][peak.b]).sort((p, q) => q[1] - p[1])[0] : null;
  const pc = peakCat ? cat('exp', peakCat[0]) : null;
  const bd = hd.day.indexOf(Math.max(...hd.day));
  const subTot = subs.reduce((a, x) => a + x.yr, 0);
  $('main').innerHTML = `
  <div class="card ins" data-ins="an"><h3>${T('anT')}</h3><div class="list">${
    an.length
      ? an
          .map(x => {
            if (x.k === 'cat') {
              const c = cat('exp', x.id);
              return `<div class="li" data-catdrill="${x.id}" style="cursor:pointer"><div class="ic" style="${chipBg('var(--exp)')}">${c?.icon || '🏷️'}</div><div class="grow">${T('anCat', esc(nm(c) || '?'), Math.round((x.v / x.avg - 1) * 100), fmt(x.v), fmt(x.avg))}</div></div>`;
            }
            const c = cat('exp', x.t.catId);
            return `<div class="li" data-edit="${x.t.id}" style="cursor:pointer"><div class="ic" style="${chipBg('var(--warn)')}">${c?.icon || '🧾'}</div><div class="grow">${T('anTx', esc(x.t.note || nm(c) || '?'), fmt(TV(x.t)), x.x.toFixed(1))}<div class="muted">${fdate(x.t.date)}</div></div></div>`;
          })
          .join('')
      : `<div class="li muted">${T('anNone')}</div>`
  }</div></div>
  <div class="card ins story"><h3>${T('stT')} <div class="seg sm" style="width:auto"><button class="${!U.stM ? 'on' : ''}" data-stm="0">${T('pThisM')}</button><button class="${U.stM ? 'on' : ''}" data-stm="1">${T('pLastM')}</button></div></h3>
    ${sd.lines.length ? `<div class="storybox"><div class="sth">${MN(sm)} ${sy}</div>${sd.lines.map(([ic, tx]) => `<div class="stl"><span>${ic}</span><div>${tx}</div></div>`).join('')}</div><div style="padding:0 14px 14px"><button class="btn grow" id="stShare" style="width:100%">${T('stShare')}</button></div>` : `<div class="empty">${T('stNone')}</div>`}</div>
  <div class="card ins"><h3>${T('whT')}</h3><div style="padding:10px 14px">
    <div class="grid2"><label class="f"><span>${T('whInc')}</span><input class="i" data-money inputmode="decimal" id="whInc" value="${w.inc || ''}" placeholder="${rate ? esc(plain(fmt(rate * (+w.hrs || 160)))) + ' · ' + T('whAuto') : T('whInc')}"></label><label class="f"><span>${T('whHrs')}</span><input class="i" type="number" min="1" id="whHrs" value="${w.hrs || ''}" placeholder="160"></label></div>
    ${
      rate
        ? `<div class="bigline">${T('whRate', fmt(rate))}</div><div class="muted" style="margin:4px 0 8px">${T('whMonth', fH(hoursOf(mexp)))}</div>${
            topH.length
              ? `<div class="muted" style="font-weight:600;margin-top:8px">${T('whTop')}</div><table class="t">${topH
                  .map(t => {
                    const c = cat('exp', t.catId);
                    return `<tr data-edit="${t.id}" style="cursor:pointer"><td>${c ? ci(c.icon, catColor(t.type, c.id)) : ''} ${esc(t.note || nm(c) || '')}</td><td class="r">${fmt(TV(t))}</td><td class="r"><b>${fH(hoursOf(TV(t)))} ${T('hShort')}</b></td></tr>`;
                  })
                  .join('')}</table>`
              : ''
          }`
        : `<div class="muted">${T('whNone')}</div>`
    }</div></div>
  <div class="card ins"><h3>${T('hsT')}${subs.length ? ` <span class="muted">${fmt(subTot)}/${T('yrShort')}</span>` : ''}</h3>${subs.length ? `<div class="banner" style="margin:10px 14px">${T('hsTotal', fmt(subTot), subs.length)}</div>` : ''}<div class="list">${
    subs.length
      ? subs
          .map((x, i) => {
            const c = x.t.type !== 'tr' ? cat('exp', x.t.catId) : null;
            return `<div class="li"><div class="ic" style="${chipBg('var(--s3)')}">${c?.icon || '🔁'}</div><div class="grow"><b>${esc(x.t.note || nm(c) || '?')}</b><div class="muted">${x.n ? T('hsEvery', x.gap, x.n) : T('f_' + (x.per === 52 ? 'weekly' : x.per === 12 ? 'monthly' : x.per === 4 ? 'quarterly' : x.per === 1 ? 'yearly' : 'daily'))}${x.rec ? ' · 🔁 ' + T('hsRec') : ''}</div></div><div class="r"><b class="exp">${fmt(x.yr)}</b><div class="muted">/${T('yrShort')}</div></div>${!x.rec && x.t.id ? `<button class="btn ghost sm" data-hsrec="${i}" title="${T('hsMake')}">🔁</button>` : ''}</div>`;
          })
          .join('')
      : `<div class="li muted">${T('hsNone')}</div>`
  }</div></div>
  <div class="card ins"><h3>${T('hmT')}</h3><div style="padding:10px 14px">${
    hd.tot > 0
      ? `
    ${hd.timed > 0 ? `<table class="heat"><tr><th></th>${[0, 1, 2, 3, 4].map(b => `<th>${T('hb' + b)}</th>`).join('')}</tr>${wk.map(d => `<tr><th>${WD(d)}</th>${hd.grid[d].map((v, b) => `<td style="--h:${Math.round((v / mx) * 85)}%" title="${esc(plain(WD(d) + ' · ' + T('hb' + b) + ': ' + fmt(v)))}">${v > 0 ? compact(v) : ''}</td>`).join('')}</tr>`).join('')}</table>` : ''}
    <div class="daybars">${wk.map(d => `<div><i style="height:${Math.round((hd.day[d] / Math.max(1, ...hd.day)) * 100)}%"></i><span>${WD(d)}</span></div>`).join('')}</div>
    ${peak ? `<div class="bigline">${T('hmPeak', WD(peak.d), T('hb' + peak.b), Math.round((peak.v / hd.tot) * 100))}${pc ? ' · ' + T('hmPeakCat', pc.icon + ' ' + esc(nm(pc))) : ''}</div>` : ''}
    <div class="muted">${T('hmDay', WD(bd), Math.round((hd.day[bd] / hd.tot) * 100))} · ${T('hmHint')}</div>`
      : `<div class="muted">${T('hmFew')}</div>`
  }</div></div>`;
  const sv = () => {
    s.work = {inc: calc($('whInc').value) || 0, hrs: +$('whHrs').value || 0};
    save();
  };
  $('whInc').onchange = () => {
    sv();
    render();
  };
  $('whHrs').onchange = () => {
    sv();
    render();
  };
  $('main')
    .querySelectorAll('[data-stm]')
    .forEach(
      b =>
        (b.onclick = () => {
          U.stM = +b.dataset.stm;
          render();
        })
    );
  if ($('stShare')) $('stShare').onclick = () => shareStory(sy, sm);
  $('main')
    .querySelectorAll('[data-hsrec]')
    .forEach(
      b =>
        (b.onclick = () => {
          const x = subs[+b.dataset.hsrec];
          const fq = x.per === 52 ? 'weekly' : x.per === 4 ? 'quarterly' : x.per === 1 ? 'yearly' : 'monthly';
          const r = {id: uid(), freq: fq, next: addPeriod(x.t.date, fq), end: '', active: true, tpl: stripTx(x.t)};
          S.recurring.push(r);
          const o = S.tx.find(t => t.id === x.t.id);
          if (o) o.recId = r.id;
          save();
          render();
          toast(T('repeating', T('f_' + fq)));
        })
    );
}

/* ---- 8. what if? ---- */
function wiEvents(H) {
  const today = todayS(),
    end = ymd(new Date(parseD(today).getTime() + H * 864e5)),
    ev = [];
  for (const w of U.wi || []) {
    const amt = +w.amt || 0;
    if (!amt) continue;
    const st = w.start && w.start > today ? w.start : addPeriod(today, 'daily');
    if (w.kind === 'once') {
      if (st <= end) ev.push({date: st, v: -amt, label: w.name || T('wiOnce'), ic: '🧪'});
      continue;
    }
    const nmax = w.kind === 'inst' ? Math.max(1, +w.months || 1) : 999;
    for (let i = 0; i < nmax; i++) {
      const d = addPeriod(st, 'monthly', i);
      if (d > end) break;
      ev.push({
        date: d,
        v: w.kind === 'inc' ? amt : -amt,
        label: w.name || T(w.kind === 'inc' ? 'wiInc' : 'wiInst'),
        ic: '🧪'
      });
    }
  }
  return ev;
}
function wiHTML(H, f) {
  const W = U.wi || [];
  const fw = W.length ? forecastData(H, wiEvents(H)) : null;
  let gl = '';
  if (W.length && S.goals.length) {
    let s = 0,
      n = 0;
    for (let i = 1; i <= 3; i++) {
      const [y, m] = mBack(now.getFullYear(), now.getMonth(), i);
      const [a, b] = monthRange(y, m);
      const l = txIn(a, b);
      if (!l.length) continue;
      const t2 = totals(l);
      s += t2.inc - t2.exp;
      n++;
    }
    const base = n ? s / n : 0;
    let mon = 0,
      once = 0;
    W.forEach(w => {
      const a = +w.amt || 0;
      if (w.kind === 'once') once += a;
      else if (w.kind === 'inst') mon -= a;
      else mon += a;
    });
    const nw = base + mon;
    gl =
      `<div class="muted" style="font-weight:600;margin-top:10px">${T('wiGoals')}</div><div class="muted">${T('wiSave', fmt(base), fmt(nw))}</div>` +
      S.goals
        .map(g => {
          const rem = conv(Math.max(0, +g.target - goalSaved(g)), g.cur);
          if (rem <= 0) return '';
          const m0 = base > 0 ? Math.ceil(rem / base) : null,
            m1 = nw > 0 ? Math.ceil((rem + once) / nw) : null;
          return `<div>${g.icon || '🎯'} ${m1 === null ? T('wiGoalNever', esc(g.name)) : T('wiGoalD', esc(g.name), m1, m0 === null ? '∞' : m0)}</div>`;
        })
        .join('');
  }
  return `<div class="card"><h3>${T('wiT')}</h3><div style="padding:10px 14px"><div class="muted" style="margin-bottom:8px">${T('wiHint')}</div>
    <div class="seg" style="margin-bottom:8px">${[
      ['once', 'wiOnce'],
      ['inst', 'wiInst'],
      ['inc', 'wiInc']
    ]
      .map(([k, l]) => `<button class="${(U.wiK || 'inst') === k ? 'on' : ''}" data-wik="${k}">${T(l)}</button>`)
      .join('')}</div>
    <div class="grid2"><label class="f"><span>${T('wiName')}</span><input class="i" id="wiN" placeholder="${T('wiNamePh')}"></label><label class="f"><span>${T('amount')}${(U.wiK || 'inst') === 'inc' ? ' (±)' : ''}</span><input class="i" data-money inputmode="decimal" id="wiA"></label>
    ${(U.wiK || 'inst') === 'inst' ? `<label class="f"><span>${T('wiMonths')}</span><input class="i" type="number" min="1" id="wiM" value="12"></label>` : ''}<label class="f"><span>${T('wiStart')}</span><input class="i" type="date" id="wiS" value="${addPeriod(todayS(), 'daily')}"></label></div>
    <button class="btn" id="wiAdd" style="width:100%">${T('wiAdd')}</button>
    ${
      W.length
        ? `<div class="list" style="margin-top:8px">${W.map((w, i) => `<div class="li"><div class="grow"><b>${esc(w.name || T(w.kind === 'once' ? 'wiOnce' : w.kind === 'inst' ? 'wiInst' : 'wiInc'))}</b><div class="muted">${T(w.kind === 'once' ? 'wiOnce' : w.kind === 'inst' ? 'wiInst' : 'wiInc')} · ${fmt(+w.amt)}${w.kind === 'inst' ? ' × ' + w.months : ''} · ${fdate(w.start)}</div></div><button class="iconbtn" data-wid="${i}">✕</button></div>`).join('')}</div>
    <div class="wicmp"><div><span class="muted">${T('wiWithout')}</span><b>${fmt(f.end)}</b><small>${f.neg ? T('wiNeg', fdate(f.neg.d)) : T('wiNoNeg')}</small></div><div class="on"><span class="muted">${T('wiWith')}</span><b class="${fw.end < 0 ? 'exp' : ''}">${fmt(fw.end)}</b><small class="${fw.neg ? 'exp' : ''}">${fw.neg ? T('wiNeg', fdate(fw.neg.d)) : T('wiNoNeg')}</small></div></div>
    <div class="muted">${T('wiEnd', H)} · ${T('wiLow')}: ${fmt(fw.low.v)} (${fdate(fw.low.date)})</div>${gl}
    <button class="btn ghost sm" id="wiClr" style="margin-top:8px">${T('wiClear')}</button>`
        : ''
    }</div></div>`;
}
function bindWi() {
  const m = $('main');
  m.querySelectorAll('[data-wik]').forEach(
    b =>
      (b.onclick = () => {
        U.wiK = b.dataset.wik;
        render();
      })
  );
  if ($('wiAdd'))
    $('wiAdd').onclick = () => {
      const amt = calc($('wiA').value);
      if (!amt) {
        toast(T('invalidAmt'));
        return;
      }
      U.wi = U.wi || [];
      U.wi.push({
        kind: U.wiK || 'inst',
        name: $('wiN').value.trim(),
        amt,
        months: $('wiM') ? +$('wiM').value || 1 : 0,
        start: $('wiS').value || todayS()
      });
      if (U.fcH < 180 && (U.wiK || 'inst') !== 'once') U.fcH = 365;
      render();
    };
  m.querySelectorAll('[data-wid]').forEach(
    b =>
      (b.onclick = () => {
        U.wi.splice(+b.dataset.wid, 1);
        render();
      })
  );
  if ($('wiClr'))
    $('wiClr').onclick = () => {
      U.wi = [];
      render();
    };
}
