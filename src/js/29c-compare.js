/* ================= Compare months and years (Accounts › Overview, Cash, Assets) =================
   A period is {t: 'm' | 'y', k: 'YYYY-MM' | 'YYYY'}. U.cmp = {t, a, b}: the period shown (a) and the one it is
   compared with (b, '' = off). Balances at the end of any period are exact (from transactions); asset values come
   from the monthly snapshot S.wSnap (saved from now on) or, before that, are estimated at today's value (≈). */
Object.assign(I18N.en, {
  cmpM: 'Monthly',
  cmpY: 'Yearly',
  cmpA: 'Period',
  cmpB: 'Compare with',
  cmpOff: 'No comparison',
  cmpNow: 'Now',
  cmpTab: 'Table',
  cmpTabT: 'Months and years side by side',
  cmpVs: 'vs {0}',
  cmpWas: 'was {0}',
  cmpNew: 'new',
  cmpGone: 'gone',
  cmpEst: '≈ Asset values before {0} are estimated at today’s value; from now on each month is saved.',
  cmpThisM: 'this month',
  cmpThisY: 'this year',
  cmpPer: 'Period',
  cmpHint: 'Tap a row to view that period.'
});
Object.assign(I18N.ar, {
  cmpM: 'شهري',
  cmpY: 'سنوي',
  cmpA: 'الفترة',
  cmpB: 'مقارنة مع',
  cmpOff: 'بدون مقارنة',
  cmpNow: 'الآن',
  cmpTab: 'جدول',
  cmpTabT: 'الأشهر والسنوات جنباً إلى جنب',
  cmpVs: 'مقابل {0}',
  cmpWas: 'كان {0}',
  cmpNew: 'جديد',
  cmpGone: 'لم يعد موجوداً',
  cmpEst: '≈ قيم الأصول قبل {0} تقديرية بسعر اليوم؛ ومن الآن يُحفظ كل شهر.',
  cmpThisM: 'هذا الشهر',
  cmpThisY: 'هذه السنة',
  cmpPer: 'الفترة',
  cmpHint: 'اضغط على أي صف لعرض تلك الفترة.'
});

/* ---------- periods ---------- */
function pCurKey(t) {
  const d = parseD(todayS());
  let y = d.getFullYear(),
    m = d.getMonth();
  if (todayS() < monthRange(y, m)[0]) m--;
  if (m < 0) (m = 11), y--;
  return t === 'y' ? String(y) : `${y}-${String(m + 1).padStart(2, '0')}`;
}
function pRange(t, k) {
  if (t === 'y') return [monthRange(+k, 0)[0], monthRange(+k, 11)[1]];
  return monthRange(+k.slice(0, 4), +k.slice(5) - 1);
}
/* the day a period's balances are read on: its last day, or today for the running period */
const pEnd = (t, k) => {
  const e = pRange(t, k)[1];
  return e > todayS() ? todayS() : e;
};
const pIsCur = (t, k) => k === pCurKey(t);
function pPrev(t, k) {
  if (t === 'y') return String(+k - 1);
  let y = +k.slice(0, 4),
    m = +k.slice(5) - 1;
  if (m < 1) (m = 12), y--;
  return `${y}-${String(m).padStart(2, '0')}`;
}
function pFirst(t) {
  let f = todayS();
  for (const x of S.tx) if (x.date && x.date < f) f = x.date;
  for (const a of S.assets || []) if (a.buy && a.buy < f) f = a.buy;
  return t === 'y' ? f.slice(0, 4) : f.slice(0, 7);
}
/* newest first, at most n */
function pList(t, n) {
  const out = [];
  let k = pCurKey(t);
  const first = pFirst(t);
  while (out.length < (n || 60)) {
    out.push(k);
    if (k <= first) break;
    k = pPrev(t, k);
  }
  return out;
}
function pLabel(t, k) {
  if (t === 'y') return k;
  return fdate(k + '-01').replace(/^\d+\s*/, '');
}
const pLabelX = (t, k) => pLabel(t, k) + (pIsCur(t, k) ? ` (${T(t === 'y' ? 'cmpThisY' : 'cmpThisM')})` : '');

/* ---------- the comparison the user picked ---------- */
function cmpState() {
  const c = (U.cmp = U.cmp || {t: 'm'});
  if (!c.a) c.a = pCurKey(c.t);
  if (c.b === undefined) c.b = pPrev(c.t, c.a);
  return c;
}
/* what each tab reads: {A: [t, k], B: [t, k] | null, EA, EB} — Assets always shows "now" */
function cmpCtx(nowOnly) {
  const c = cmpState();
  const a = nowOnly ? pCurKey(c.t) : c.a;
  return {
    t: c.t,
    a,
    b: c.b || '',
    EA: pEnd(c.t, a),
    EB: c.b ? pEnd(c.t, c.b) : null,
    cur: pIsCur(c.t, a)
  };
}
function cmpBarHTML(nowOnly) {
  const c = cmpState();
  const l = pList(c.t, 60);
  /* the month picker is narrow on phones: the long "(this month)" note is kept for years only */
  const opt = (k, sel) =>
    `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(c.t === 'y' ? pLabelX(c.t, k) : pLabel(c.t, k))}</option>`;
  const est = wSnapFirst();
  const showEst = c.b && (!est || c.b.slice(0, 7) < est);
  return `<div class="card wcmp" id="wCmp"><div class="wcmpr"><div class="seg"><button class="${c.t === 'm' ? 'on' : ''}" data-cmpt="m">🗓️ <span class="w">${T('cmpM')}</span></button><button class="${c.t === 'y' ? 'on' : ''}" data-cmpt="y">📅 <span class="w">${T('cmpY')}</span></button></div><button class="btn ghost sm" id="cmpTabB">📋 ${T('cmpTab')}</button></div>
  <div class="grid2"><label class="f"><span>${T('cmpA')}</span>${nowOnly ? `<select class="i sm" disabled><option>${T('cmpNow')}</option></select>` : `<select class="i sm" id="cmpA">${l.map(k => opt(k, c.a)).join('')}</select>`}</label>
  <label class="f"><span>${T('cmpB')}</span><select class="i sm" id="cmpB"><option value="">${T('cmpOff')}</option>${l.map(k => opt(k, c.b)).join('')}</select></label></div>
  ${showEst ? `<div class="muted wcmpn">${T('cmpEst', est ? pLabel('m', est) : pLabel('m', pCurKey('m')))}</div>` : ''}</div>`;
}
function cmpBind() {
  const box = $('wCmp');
  if (!box) return;
  const c = cmpState();
  box.querySelectorAll('[data-cmpt]').forEach(
    b =>
      (b.onclick = () => {
        if (c.t === b.dataset.cmpt) return;
        c.t = b.dataset.cmpt;
        c.a = pCurKey(c.t);
        c.b = pPrev(c.t, c.a);
        haptic('light');
        render();
      })
  );
  if ($('cmpA'))
    $('cmpA').onchange = () => {
      c.a = $('cmpA').value;
      if (c.b && c.b === c.a) c.b = pPrev(c.t, c.a);
      haptic('light');
      render();
    };
  $('cmpB').onchange = () => {
    c.b = $('cmpB').value;
    haptic('light');
    render();
  };
  $('cmpTabB').onclick = () => cmpTable();
}

/* ---------- a change badge: ▲ 120,000 · 12% ---------- */
function dl(now, then, bad) {
  if (then == null) return '';
  const d = now - then;
  if (Math.abs(d) < 0.5) return `<span class="wdl eq">= </span>`;
  if (!then)
    return `<span class="wdl ${d > 0 !== !!bad ? 'up' : 'down'}">${T('cmpNew')} ${d > 0 ? '+' : '−'}${fmt(Math.abs(d))}</span>`;
  const p = (Math.abs(d) / Math.abs(then)) * 100;
  return `<span class="wdl ${d > 0 !== !!bad ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${fmt(Math.abs(d))} · ${pctS(p)}</span>`;
}

/* ---------- asset values over time ---------- */
function wSnapAssets() {
  const k = pCurKey('m');
  const v = {};
  for (const a of assetsLive()) if (!a.excl) v[a.id] = Math.round(assetVal(a));
  S.wSnap = S.wSnap || {};
  S.wSnap[k] = v;
  const ks = Object.keys(S.wSnap).sort();
  while (ks.length > 60) delete S.wSnap[ks.shift()];
}
const wSnapFirst = () => Object.keys(S.wSnap || {}).sort()[0] || '';
/* {list, val: {id: value}, est} on day E (null = now) */
function wAssetsAt(E) {
  if (!E || E >= todayS()) {
    const list = assetsLive().filter(a => !a.excl);
    const val = {};
    list.forEach(a => (val[a.id] = assetVal(a)));
    return {list, val, est: false};
  }
  const mk = E.slice(0, 7);
  /* the month key whose period holds E */
  const snapK = Object.keys(S.wSnap || {}).find(k => {
    const [a, b] = pRange('m', k);
    return E >= a && E <= b;
  });
  const snap = (S.wSnap || {})[snapK || mk];
  const all = S.assets || [];
  if (snap) {
    const list = all.filter(a => snap[a.id] != null && !a.excl);
    return {list, val: {...snap}, est: false};
  }
  const list = all.filter(a => !a.excl && (!a.buy || a.buy <= E) && (!a.sold || a.sold.d > E));
  const val = {};
  list.forEach(a => (val[a.id] = assetVal(a)));
  return {list, val, est: true};
}

/* ---------- the table: months / years side by side ---------- */
function cmpRow(t, k) {
  const d = wData('', pEnd(t, k));
  const f = wFlow(null, t, k);
  return {k, d, f};
}
function cmpTable() {
  const c = cmpState();
  const rows = pList(c.t, c.t === 'y' ? 20 : 24).map(k => cmpRow(c.t, k));
  const cell = (v, prev, bad, est) =>
    `<td><b class="${v < 0 ? 'exp' : ''}">${est ? '≈' : ''}${fmt(v)}</b>${prev != null ? `<br>${dl(v, prev, bad)}` : ''}</td>`;
  const body = rows
    .map((r, i) => {
      const p = rows[i + 1];
      return `<tr class="${r.k === c.a ? 'on' : ''}" data-cmprow="${r.k}"><th>${esc(pLabel(c.t, r.k))}</th>${cell(r.d.net, p && p.d.net, 0, r.d.est)}${cell(r.d.cashT, p && p.d.cashT)}${cell(r.d.assT, p && p.d.assT, 0, r.d.est)}${cell(r.d.liabT, p && p.d.liabT, 1)}${cell(r.f.incT, p && p.f.incT)}${cell(r.f.expT, p && p.f.expT, 1)}</tr>`;
    })
    .join('');
  openModal(`<h2>📋 ${T('cmpTabT')}<button class="iconbtn" data-close>✕</button></h2>
  <div class="seg" style="margin-bottom:8px"><button class="${c.t === 'm' ? 'on' : ''}" data-tbt="m">${T('cmpM')}</button><button class="${c.t === 'y' ? 'on' : ''}" data-tbt="y">${T('cmpY')}</button></div>
  <p class="muted" style="margin:0 0 8px">${T('cmpHint')}</p>
  <div class="wtabw"><table class="wtab"><thead><tr><th>${T('cmpPer')}</th><th>${T('wNet')}</th><th>${T('wCash')}</th><th>${T('wAss')}</th><th>${T('wLiab')}</th><th>${T('wIn')}</th><th>${T('wOut')}</th></tr></thead><tbody>${body}</tbody></table></div>`);
  const m = $('modal');
  m.querySelectorAll('[data-tbt]').forEach(
    b =>
      (b.onclick = () => {
        c.t = b.dataset.tbt;
        c.a = pCurKey(c.t);
        c.b = pPrev(c.t, c.a);
        render();
        cmpTable();
      })
  );
  m.querySelectorAll('[data-cmprow]').forEach(
    tr =>
      (tr.onclick = () => {
        c.a = tr.dataset.cmprow;
        c.b = pPrev(c.t, c.a);
        closeModal();
        if (U.tab === 'accounts' && (U.accSub || subFirst('accounts')) === 'assets') U.accSub = 'overview';
        haptic('light');
        render();
      })
  );
}

/* ---------- Cash tab: the period it shows ---------- */
function cashEnd() {
  if (U.tab !== 'accounts' || U.acctView || (U.accSub || subFirst('accounts')) !== 'accounts' || !U.cmp) return null;
  const x = cmpCtx();
  return x.cur ? null : x.EA;
}

/* ---------- Assets tab: compare now with a past period ---------- */
hook('assets:after', () => {
  if (U.tab !== 'accounts' || (U.accSub || subFirst('accounts')) !== 'assets') return;
  const m = $('main');
  if (!$('wCmp')) {
    const hero = m.querySelector('.hero');
    if (hero) hero.insertAdjacentHTML('afterend', cmpBarHTML(true));
    cmpBind();
  }
  const x = cmpCtx(true);
  if (!x.EB) return;
  const who = typeof asWho === 'function' ? asWho() : '';
  const dA = wData(who, null),
    dB = wData(who, x.EB);
  const big = m.querySelector('.hero .big');
  if (big && !m.querySelector('.hero .wchg'))
    big.insertAdjacentHTML(
      'afterend',
      `<div class="wchg">${dl(dA.net, dB.net)} ${T('cmpVs', esc(pLabel(x.t, x.b)))}</div>`
    );
  /* each asset: its value then (when it is known, not estimated) */
  if (!dB.est)
    m.querySelectorAll('#asList [data-asset]').forEach(r => {
      if (r.querySelector('.wdl')) return;
      const a = (S.assets || []).find(z => z.id === r.dataset.asset);
      if (!a) return;
      const then = dB.vals[a.id] != null ? dB.vals[a.id] : 0;
      const end = r.lastElementChild;
      if (end) end.insertAdjacentHTML('beforeend', `<div>${dl(assetVal(a), then)}</div>`);
    });
  m.querySelectorAll('#asList .asgrp').forEach(g => {
    const h = g.querySelector('h3 > span:last-child');
    if (!h || g.querySelector('h3 .wdl')) return;
    const ids = [...g.querySelectorAll('[data-asset]')].map(r => r.dataset.asset);
    const now = ids.reduce((s, id) => s + dA.val(id), 0),
      then = ids.reduce((s, id) => s + dB.val(id), 0);
    h.insertAdjacentHTML('beforeend', ` ${dl(now, then)}`);
  });
});
