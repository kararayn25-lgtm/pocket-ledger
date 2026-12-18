/* ================= Accounts › Overview, Cash per person, tab editor =================
   Overview: net worth = cash + assets + owed to you − liabilities, every number opens its details.
   Cash: the old accounts list, with one sub-tab per family member (U.acWho).
   Sub-tabs of Accounts (and Budget) can be renamed and reordered (S.settings.subCfg). */
Object.assign(I18N.en, {
  acSubO: 'Overview',
  wNet: 'Net worth',
  wGross: 'What you own',
  wCash: 'Cash',
  wAss: 'Assets',
  wLent: 'Owed to you',
  wLiab: 'Liabilities',
  wShare: '{0} of what you own',
  wPeople: 'By family member',
  wGroups: 'Accounts by group',
  wBal: 'Balances',
  wKinds: 'Assets by type',
  wTrend: 'Net worth over time',
  wChgM: 'Since last month',
  wChgY: 'In 12 months',
  wNoHist: 'The trend appears once your net worth has been seen in two different months.',
  wHealth: 'Indicators',
  wDebt: 'Debt ratio',
  wDebtF: 'Liabilities ÷ what you own',
  wLiq: 'Liquidity',
  wLiqF: 'Cash ÷ what you own',
  wCover: 'Debt cover',
  wCoverF: 'Cash ÷ liabilities',
  wMonth: 'This month',
  wIn: 'Income',
  wOut: 'Spending',
  wSaved: 'Saved',
  wRate: 'Saving rate',
  wRateF: '(income − spending) ÷ income',
  wItems: 'Items',
  wLargest: 'Largest',
  wAvg: 'Average',
  wCount: 'Transactions',
  wPerDay: 'Per day',
  wFormula: 'How it is worked out',
  wNotMine: 'Held for others',
  wCashOf: '{0} · cash',
  wCashAll: 'Total cash',
  wTabs: 'Arrange & rename tabs',
  wTabsH: 'Rename a tab or move it up and down. Leave a name empty to use the default.',
  wReset: 'Default',
  wNone: 'Nothing here yet.',
  wCost: 'Total cost',
  wGL: 'Gain / loss',
  wOther: 'Other',
  wTransfer: 'Transfers'
});
Object.assign(I18N.ar, {
  acSubO: 'الكلي',
  wNet: 'صافي الثروة',
  wGross: 'مجموع ما تملك',
  wCash: 'النقد',
  wAss: 'الأصول',
  wLent: 'ديون لك',
  wLiab: 'الالتزامات',
  wShare: '{0} مما تملك',
  wPeople: 'حسب أفراد العائلة',
  wGroups: 'الحسابات حسب المجموعة',
  wBal: 'الأرصدة',
  wKinds: 'الأصول حسب النوع',
  wTrend: 'تطوّر صافي الثروة',
  wChgM: 'منذ الشهر الماضي',
  wChgY: 'خلال 12 شهراً',
  wNoHist: 'يظهر التطور بعد أن تُسجَّل ثروتك في شهرين مختلفين.',
  wHealth: 'المؤشرات',
  wDebt: 'نسبة الديون',
  wDebtF: 'الالتزامات ÷ مجموع ما تملك',
  wLiq: 'السيولة',
  wLiqF: 'النقد ÷ مجموع ما تملك',
  wCover: 'تغطية الديون',
  wCoverF: 'النقد ÷ الالتزامات',
  wMonth: 'هذا الشهر',
  wIn: 'الدخل',
  wOut: 'المصروف',
  wSaved: 'المدّخر',
  wRate: 'نسبة الادخار',
  wRateF: '(الدخل − المصروف) ÷ الدخل',
  wItems: 'العناصر',
  wLargest: 'الأكبر',
  wAvg: 'المتوسط',
  wCount: 'المعاملات',
  wPerDay: 'باليوم',
  wFormula: 'طريقة الحساب',
  wNotMine: 'أمانات لغيري',
  wCashOf: 'نقد {0}',
  wCashAll: 'مجموع النقد',
  wTabs: 'ترتيب وتسمية التبويبات',
  wTabsH: 'غيّر اسم التبويب أو حرّكه للأعلى والأسفل. اترك الاسم فارغاً ليعود للاسم الافتراضي.',
  wReset: 'الافتراضي',
  wNone: 'لا يوجد شيء بعد.',
  wCost: 'مجموع الكلفة',
  wGL: 'الربح / الخسارة',
  wOther: 'أخرى',
  wTransfer: 'تحويلات'
});

/* ---------- the numbers ---------- */
const pct = (a, b) => (b ? (a / b) * 100 : 0);
const pctS = x => (Math.abs(x) >= 10 || x === 0 ? Math.round(x) : x.toFixed(1)) + '%';
/* who: '' = everyone, a person id, or 'none' (assets held for others) */
function wData(who) {
  const accs = S.accounts
    .filter(a => !isExcl(a) && (!who || accOwner(a) === who))
    .map(a => ({a, v: balance(a.id, null, MAIN())}))
    .filter(x => Math.abs(x.v) > 0.005);
  const cash = accs.filter(x => !x.a.loanId && x.v > 0),
    lent = accs.filter(x => x.a.loanId && x.v > 0),
    liab = accs.filter(x => x.v < 0);
  const assets = assetsLive().filter(a => !a.excl && (!who || asOwner(a) === who) && assetVal(a) > 0);
  const sum = l => l.reduce((s, x) => s + x.v, 0);
  const d = {who, cash, lent, liab, assets};
  d.cashT = sum(cash);
  d.lentT = sum(lent);
  d.liabT = -sum(liab);
  d.assT = assets.reduce((s, a) => s + assetVal(a), 0);
  d.gross = d.cashT + d.lentT + d.assT;
  d.net = d.gross - d.liabT;
  return d;
}
/* this month's money in and out of a set of accounts */
function wMonth(accIds) {
  const t = parseD(todayS());
  let [a, b] = monthRange(t.getFullYear(), t.getMonth());
  if (todayS() < a) [a, b] = monthRange(t.getFullYear(), t.getMonth() - 1);
  const ids = accIds ? new Set(accIds) : null;
  const l = txIn(a, b).filter(x => x.type !== 'tr' && (!ids || ids.has(x.accountId)));
  const inc = l.filter(x => x.type === 'inc'),
    exp = l.filter(x => x.type === 'exp');
  const s = ll => ll.reduce((v, x) => v + conv(x.amount, txCur(x)), 0);
  const days = Math.max(1, Math.round((parseD(todayS() < b ? todayS() : b) - parseD(a)) / 864e5) + 1);
  return {a, b, inc, exp, incT: s(inc), expT: s(exp), days};
}
const wPeople = () => (typeof khPs === 'function' ? khPs() : [{id: 'me', me: 1, name: ''}]);
const wPName = id => (id === 'none' ? T('wNotMine') : typeof khPer === 'function' ? khPN(khPer(id)) : '');

/* ---------- one details sheet for every number ---------- */
function wSheet(o) {
  const tot = o.rows.reduce((s, r) => s + Math.abs(r.v), 0);
  const max = Math.max(0, ...o.rows.map(r => Math.abs(r.v)));
  const rows = o.rows
    .slice()
    .sort((a, b) => (o.keep ? 0 : Math.abs(b.v) - Math.abs(a.v)))
    .map(
      (r, i) =>
        `<div class="wrow${r.attr ? ' click' : ''}" ${r.attr || ''} style="animation-delay:${Math.min(i, 12) * 0.03}s"><div class="ic" style="${chipBg(r.col || (r.v < 0 ? 'var(--exp)' : 'var(--accent)'))}">${r.icon || '•'}</div><div class="grow"><div class="wrt"><b>${r.name}</b><b class="${r.v < 0 ? 'exp' : ''}">${r.txt || fmt(r.v)}</b></div><div class="bar"><i style="width:${max ? (Math.abs(r.v) / max) * 100 : 0}%;background:${r.col || (r.v < 0 ? 'var(--exp)' : 'var(--accent)')}"></i></div><div class="wrs muted"><span>${r.sub || ''}</span><span>${o.noPct ? '' : pctS(pct(Math.abs(r.v), tot))}</span></div></div></div>`
    )
    .join('');
  const stats = (o.stats || [])
    .filter(Boolean)
    .map(([l, v, cls]) => `<div class="wst"><span>${l}</span><b class="${cls || ''}">${v}</b></div>`)
    .join('');
  openModal(`<h2>${o.title}<button class="iconbtn" data-close>✕</button></h2>
  <div class="wbig ${o.total < 0 ? 'exp' : ''}" ${o.totalTxt ? '' : `data-count="${o.total}"`}>${o.totalTxt || fmt(o.total)}</div>
  ${o.formula ? `<div class="wform"><span>${T('wFormula')}</span><div>${o.formula}</div></div>` : ''}
  ${o.top || ''}
  ${stats ? `<div class="wsts">${stats}</div>` : ''}
  ${rows ? `<div class="wrows">${rows}</div>` : `<div class="empty">${T('wNone')}</div>`}`);
  wSheetBind($('modal'));
  animateCounts();
}
function wSheetBind(m) {
  m.querySelectorAll('[data-wacc]').forEach(
    el =>
      (el.onclick = () => {
        closeModal();
        U.tab = 'accounts';
        U.acctView = el.dataset.wacc;
        render();
      })
  );
  m.querySelectorAll('[data-wasset]').forEach(el => (el.onclick = () => assetView(el.dataset.wasset)));
  m.querySelectorAll('[data-wx]').forEach(el => (el.onclick = () => wx(el.dataset.wx)));
  m.querySelectorAll('[data-wtx]').forEach(
    el =>
      (el.onclick = () => {
        const t = S.tx.find(x => x.id === el.dataset.wtx);
        if (t) txForm(t);
      })
  );
}
const wAccRow = x => {
  const g = grp(x.a.groupId);
  return {
    icon: x.a.loanId ? '🤝' : g?.icon || '🏦',
    name: esc(nm(x.a)),
    sub: esc(g ? nm(g) : '') + (wPeople().length > 1 ? ' · ' + esc(wPName(accOwner(x.a))) : ''),
    v: x.v,
    attr: `data-wacc="${x.a.id}"`
  };
};
const wAssRow = a => {
  const K = AKIND[a.kind] || AKIND.other;
  const c = assetCost(a),
    g = c > 0 && !asNeedPrice(a) ? assetVal(a) - c : null;
  return {
    icon: K[0],
    col: K[2],
    name: esc(asName(a)),
    sub: T(K[1]) + (g != null ? ` · <span class="${g < 0 ? 'exp' : 'inc'}">${g >= 0 ? '+' : ''}${fmt(g)}</span>` : ''),
    v: assetVal(a),
    attr: `data-wasset="${a.id}"`
  };
};
const wListStats = (l, gross) => {
  const v = l.map(x => Math.abs(x.v));
  const t = v.reduce((s, x) => s + x, 0);
  return [
    [T('wItems'), v.length],
    v.length ? [T('wLargest'), fmt(Math.max(...v))] : null,
    v.length > 1 ? [T('wAvg'), fmt(t / v.length)] : null,
    gross ? [T('wShare', ''), pctS(pct(t, gross))] : null
  ];
};
function wx(k, who) {
  who = who != null ? who : U.wxWho || '';
  const d = wData(who);
  const nmW = who ? ' · ' + esc(wPName(who)) : '';
  const parts = [
    {icon: '💵', name: T('wCash'), v: d.cashT, attr: 'data-wx="cash"', col: 'var(--inc)'},
    {icon: '💎', name: T('wAss'), v: d.assT, attr: 'data-wx="assets"', col: '#d4a017'},
    {icon: '🤝', name: T('wLent'), v: d.lentT, attr: 'data-wx="lent"', col: '#3b82f6'}
  ].filter(r => r.v);
  U.wxWho = who;
  if (k === 'net' || k === 'gross') {
    const rows = parts.concat(
      k === 'net' && d.liabT
        ? [{icon: '📉', name: T('wLiab'), v: -d.liabT, attr: 'data-wx="liab"', col: 'var(--exp)'}]
        : []
    );
    const h = wHist();
    return wSheet({
      title: (k === 'net' ? '🧮 ' + T('wNet') : '📦 ' + T('wGross')) + nmW,
      total: k === 'net' ? d.net : d.gross,
      formula:
        k === 'net'
          ? `${T('wCash')} ${fmt(d.cashT)} + ${T('wAss')} ${fmt(d.assT)} + ${T('wLent')} ${fmt(d.lentT)} − ${T('wLiab')} ${fmt(d.liabT)}`
          : `${T('wCash')} + ${T('wAss')} + ${T('wLent')}`,
      stats: [
        [T('wDebt'), pctS(pct(d.liabT, d.gross))],
        [T('wLiq'), pctS(pct(d.cashT, d.gross))],
        !who && h.m != null ? [T('wChgM'), (h.m >= 0 ? '+' : '') + fmt(h.m), h.m < 0 ? 'exp' : 'inc'] : null
      ],
      rows,
      keep: 1
    });
  }
  if (k === 'cash' || k === 'lent' || k === 'liab') {
    const l = d[k];
    const t = k === 'cash' ? d.cashT : k === 'lent' ? d.lentT : -d.liabT;
    return wSheet({
      title: (k === 'cash' ? '💵 ' + T('wCash') : k === 'lent' ? '🤝 ' + T('wLent') : '📉 ' + T('wLiab')) + nmW,
      total: t,
      stats: wListStats(l, d.gross),
      rows: l.map(wAccRow)
    });
  }
  if (k === 'assets' || k.startsWith('kind:')) {
    const kind = k.startsWith('kind:') ? k.slice(5) : null;
    const l = d.assets.filter(a => !kind || a.kind === kind);
    const cost = l.reduce((s, a) => s + (assetCost(a) || 0), 0);
    const gl = l.filter(a => assetCost(a) > 0 && !asNeedPrice(a)).reduce((s, a) => s + assetVal(a) - assetCost(a), 0);
    const tot = l.reduce((s, a) => s + assetVal(a), 0);
    return wSheet({
      title:
        (kind ? (AKIND[kind] || AKIND.other)[0] + ' ' + T((AKIND[kind] || AKIND.other)[1]) : '💎 ' + T('wAss')) + nmW,
      total: tot,
      stats: [
        ...wListStats(
          l.map(a => ({v: assetVal(a)})),
          d.gross
        ),
        cost ? [T('wCost'), fmt(cost)] : null,
        cost ? [T('wGL'), (gl >= 0 ? '+' : '') + fmt(gl), gl < 0 ? 'exp' : 'inc'] : null
      ],
      rows: l.map(wAssRow)
    });
  }
  if (k === 'people') {
    const ids = wPeople().map(p => p.id);
    if (assetsLive().some(a => !a.excl && asOwner(a) === 'none')) ids.push('none');
    return wSheet({
      title: '👪 ' + T('wPeople'),
      total: wData('').net,
      rows: ids.map(id => {
        const x = wData(id);
        return {
          icon: id === 'me' ? '👤' : id === 'none' ? '📦' : '🧑',
          name: esc(wPName(id)),
          sub: `💵 ${fmt(x.cashT)} · 💎 ${fmt(x.assT)}${x.liabT ? ` · 📉 ${fmt(x.liabT)}` : ''}`,
          v: x.net,
          attr: `data-wx="person:${id}"`
        };
      })
    });
  }
  if (k.startsWith('person:')) {
    const id = k.slice(7);
    const x = wData(id);
    U.wxWho = id;
    return wSheet({
      title: (id === 'me' ? '👤 ' : '🧑 ') + esc(wPName(id)),
      total: x.net,
      formula: `${fmt(x.cashT)} + ${fmt(x.assT)} + ${fmt(x.lentT)} − ${fmt(x.liabT)}`,
      stats: [
        [T('wCash'), fmt(x.cashT)],
        [T('wAss'), fmt(x.assT)],
        x.lentT ? [T('wLent'), fmt(x.lentT)] : null,
        x.liabT ? [T('wLiab'), fmt(x.liabT), 'exp'] : null,
        [T('wShare', ''), pctS(pct(x.net, wData('').net))]
      ],
      rows: [...x.cash.map(wAccRow), ...x.lent.map(wAccRow), ...x.assets.map(wAssRow), ...x.liab.map(wAccRow)]
    });
  }
  if (k === 'trend') {
    const h = wHist();
    const rows = h.l
      .slice()
      .reverse()
      .map((m, i, arr) => {
        const prev = arr[i + 1];
        const ch = prev ? m.v - prev.v : null;
        return {
          icon: '📅',
          name: fdate(m.k + '-01').replace(/^\d+\s*/, ''),
          sub: ch != null ? `<span class="${ch < 0 ? 'exp' : 'inc'}">${ch >= 0 ? '+' : ''}${fmt(ch)}</span>` : '',
          v: m.v
        };
      });
    return wSheet({
      title: '📈 ' + T('wTrend'),
      total: wData('').net,
      top:
        h.l.length > 1
          ? `<div class="wspark">${nwSpark(
              h.l.map(x => x.v),
              320,
              60
            )}</div>`
          : `<p class="muted">${T('wNoHist')}</p>`,
      stats: [
        h.m != null ? [T('wChgM'), (h.m >= 0 ? '+' : '') + fmt(h.m), h.m < 0 ? 'exp' : 'inc'] : null,
        h.y != null ? [T('wChgY'), (h.y >= 0 ? '+' : '') + fmt(h.y), h.y < 0 ? 'exp' : 'inc'] : null
      ],
      rows,
      keep: 1,
      noPct: 1
    });
  }
  if (k === 'debt' || k === 'liq' || k === 'cover') {
    const v = k === 'debt' ? pct(d.liabT, d.gross) : k === 'liq' ? pct(d.cashT, d.gross) : pct(d.cashT, d.liabT);
    const f =
      k === 'debt'
        ? `${fmt(d.liabT)} ÷ ${fmt(d.gross)}`
        : k === 'liq'
          ? `${fmt(d.cashT)} ÷ ${fmt(d.gross)}`
          : `${fmt(d.cashT)} ÷ ${fmt(d.liabT)}`;
    return wSheet({
      title: (k === 'debt' ? '⚖️ ' + T('wDebt') : k === 'liq' ? '💧 ' + T('wLiq') : '🛡️ ' + T('wCover')) + nmW,
      total: v,
      totalTxt: k === 'cover' && !d.liabT ? '∞' : pctS(v),
      formula: T(k === 'debt' ? 'wDebtF' : k === 'liq' ? 'wLiqF' : 'wCoverF') + '<br>' + f,
      rows: k === 'liq' ? parts : k === 'debt' ? d.liab.map(wAccRow) : d.cash.map(wAccRow)
    });
  }
  if (k === 'min' || k === 'mout' || k === 'msave') {
    const ids = who ? S.accounts.filter(a => accOwner(a) === who).map(a => a.id) : null;
    const M = wMonth(ids);
    if (k === 'msave') {
      const sv = M.incT - M.expT;
      return wSheet({
        title: '🐷 ' + T('wSaved') + nmW,
        total: sv,
        formula: `${T('wIn')} ${fmt(M.incT)} − ${T('wOut')} ${fmt(M.expT)}<br>${T('wRate')} = ${T('wRateF')}`,
        stats: [[T('wRate'), M.incT ? pctS(pct(sv, M.incT)) : '—', sv < 0 ? 'exp' : 'inc']],
        rows: [
          {icon: '⬇️', name: T('wIn'), v: M.incT, attr: 'data-wx="min"', col: 'var(--inc)'},
          {icon: '⬆️', name: T('wOut'), v: -M.expT, attr: 'data-wx="mout"', col: 'var(--exp)'}
        ],
        keep: 1
      });
    }
    const l = k === 'min' ? M.inc : M.exp;
    const by = {};
    for (const t of l) {
      const c = cat(t.type, t.catId);
      const key = c ? c.id : 'x';
      const o = (by[key] = by[key] || {c, v: 0, n: 0});
      o.v += conv(t.amount, txCur(t));
      o.n++;
    }
    const tot = k === 'min' ? M.incT : M.expT;
    const big = l.slice().sort((a, b) => conv(b.amount, txCur(b)) - conv(a.amount, txCur(a)))[0];
    return wSheet({
      title: (k === 'min' ? '⬇️ ' + T('wIn') : '⬆️ ' + T('wOut')) + ' · ' + T('wMonth') + nmW,
      total: tot,
      stats: [
        [T('wCount'), l.length],
        [T('wPerDay'), fmt(tot / M.days)],
        big ? [T('wLargest'), fmt(conv(big.amount, txCur(big)))] : null
      ],
      rows: Object.values(by).map(o => ({
        icon: o.c ? o.c.icon : '•',
        name: o.c ? esc(nm(o.c)) : T('wOther'),
        sub: `${o.n} × · ${T('wAvg')} ${fmt(o.v / o.n)}`,
        v: o.v,
        col: k === 'min' ? 'var(--inc)' : 'var(--exp)'
      }))
    });
  }
}
function wHist() {
  const ks = Object.keys(S.nwHist || {}).sort();
  const l = ks.map(k => ({k, v: S.nwHist[k]}));
  const cur = wData('').net;
  const last = l[l.length - 1];
  const prev = l.length > 1 ? l[l.length - 2] : null;
  const yr = l.length > 1 ? l[Math.max(0, l.length - 13)] : null;
  return {l, m: prev ? cur - prev.v : null, y: yr && yr !== last ? cur - yr.v : null};
}

/* ---------- Overview sub-tab ---------- */
function renderOverview() {
  $('title').textContent = T('titleAcc');
  const d = wData('');
  if (typeof nwSnap === 'function') {
    nwSnap(d.net);
    save();
  }
  U.wxWho = '';
  const h = wHist();
  const tile = (k, ic, l, v, sub, cls) =>
    `<button type="button" class="kpi wk" data-wx="${k}"><span class="l">${ic} ${l}</span><span class="v ${cls || ''}" data-count="${v}">${fmt(v)}</span><span class="d muted">${sub}</span></button>`;
  const seg = [
    ['cash', d.cashT, 'var(--inc)', '💵 ' + T('wCash')],
    ['assets', d.assT, '#d4a017', '💎 ' + T('wAss')],
    ['lent', d.lentT, '#3b82f6', '🤝 ' + T('wLent')]
  ].filter(x => x[1] > 0);
  let o = `<div class="hero"><div data-wx="net"><div class="lbl xp"><span class="w">${T('wNet')}</span></div><div class="big" data-count="${d.net}">${fmt(d.net)}</div>${
    h.m != null ? `<div class="wchg">${h.m >= 0 ? '▲' : '▼'} ${fmt(Math.abs(h.m))} · ${T('wChgM')}</div>` : ''
  }</div>
  <div class="two"><div data-wx="gross"><span class="lbl xp">${T('wGross')}</span><b>${fmt(d.gross)}</b></div><div data-wx="liab"><span class="lbl xp">${T('wLiab')}</span><b>${fmt(d.liabT ? -d.liabT : 0)}</b></div></div></div>`;
  o += `<div class="kpis wkpis">${tile('cash', '💵', T('wCash'), d.cashT, pctS(pct(d.cashT, d.gross)))}${tile('assets', '💎', T('wAss'), d.assT, pctS(pct(d.assT, d.gross)))}${tile('lent', '🤝', T('wLent'), d.lentT, pctS(pct(d.lentT, d.gross)))}${tile('liab', '📉', T('wLiab'), d.liabT, pctS(pct(d.liabT, d.gross)), d.liabT ? 'exp' : '')}</div>`;
  if (d.gross > 0)
    o += `<div class="card cpad"><div class="asdist">${seg.map(x => `<i data-wx="${x[0]}" style="width:${pct(x[1], d.gross).toFixed(2)}%;background:${x[2]}"></i>`).join('')}</div><div class="aslegend">${seg.map(x => `<span data-wx="${x[0]}"><i style="background:${x[2]}"></i>${x[3]} ${pctS(pct(x[1], d.gross))}</span>`).join('')}</div></div>`;
  /* trend */
  o += `<div class="card"><h3 data-wx="trend" class="click"><span>📈 ${T('wTrend')}</span><span class="muted">›</span></h3><div class="wpad" data-wx="trend">${
    h.l.length > 1
      ? `<div class="wspark">${nwSpark(
          h.l.map(x => x.v),
          320,
          50
        )}</div>`
      : `<div class="muted">${T('wNoHist')}</div>`
  }<div class="wsts">${h.m != null ? `<div class="wst"><span>${T('wChgM')}</span><b class="${h.m < 0 ? 'exp' : 'inc'}">${h.m >= 0 ? '+' : ''}${fmt(h.m)}</b></div>` : ''}${h.y != null ? `<div class="wst"><span>${T('wChgY')}</span><b class="${h.y < 0 ? 'exp' : 'inc'}">${h.y >= 0 ? '+' : ''}${fmt(h.y)}</b></div>` : ''}</div></div></div>`;
  /* people */
  const ps = wPeople();
  if (ps.length > 1) {
    const ids = ps.map(p => p.id);
    if (assetsLive().some(a => !a.excl && asOwner(a) === 'none')) ids.push('none');
    o += `<div class="card"><h3 data-wx="people" class="click"><span>👪 ${T('wPeople')}</span><span class="muted">›</span></h3><div class="list">${ids
      .map(id => {
        const x = wData(id);
        return `<div class="li click" data-wx="person:${id}"><div class="grow" style="min-width:0"><b>${id === 'me' ? '👤' : id === 'none' ? '📦' : '🧑'} ${esc(wPName(id))}</b><div class="muted wppl">💵 ${fmt(x.cashT)} · 💎 ${fmt(x.assT)}${x.liabT ? ` · <span class="exp">📉 ${fmt(x.liabT)}</span>` : ''}</div></div><b class="${x.net < 0 ? 'exp' : ''}" style="white-space:nowrap">${fmt(x.net)}</b></div>`;
      })
      .join('')}</div></div>`;
  }
  /* cash by group */
  const gl = S.groups
    .map(g => ({g, l: d.cash.concat(d.lent, d.liab).filter(x => x.a.groupId === g.id)}))
    .filter(x => x.l.length);
  if (gl.length)
    o += `<div class="card"><h3 data-wx="cash" class="click"><span>🏦 ${T('wGroups')}</span><span class="muted">›</span></h3><div class="list">${gl
      .map(x => {
        const v = x.l.reduce((s, y) => s + y.v, 0);
        return `<div class="li click" data-wgrp="${x.g.id}"><div class="grow"><b>${x.g.icon} ${esc(nm(x.g))}</b><div class="muted">${x.l.length} · ${pctS(pct(Math.max(0, v), d.gross))}</div></div><b class="${v < 0 ? 'exp' : ''}" style="white-space:nowrap">${fmt(v)}</b></div>`;
      })
      .join('')}</div></div>`;
  /* assets by type */
  const kinds = Object.keys(AKIND).filter(k => d.assets.some(a => a.kind === k));
  if (kinds.length)
    o += `<div class="card"><h3 data-wx="assets" class="click"><span>💎 ${T('wKinds')}</span><span class="muted">›</span></h3><div class="list">${kinds
      .map(k => {
        const l = d.assets.filter(a => a.kind === k);
        const v = l.reduce((s, a) => s + assetVal(a), 0);
        return `<div class="li click" data-wx="kind:${k}"><div class="ic" style="${chipBg(AKIND[k][2])}">${AKIND[k][0]}</div><div class="grow"><b>${T(AKIND[k][1])}</b><div class="muted">${l.length} · ${pctS(pct(v, d.assT))}</div></div><b style="white-space:nowrap">${fmt(v)}</b></div>`;
      })
      .join('')}</div></div>`;
  /* indicators + this month */
  const M = wMonth(null);
  const sv = M.incT - M.expT;
  const st = (k, l, v, cls) =>
    `<button type="button" class="wst click" data-wx="${k}"><span>${l}</span><b class="${cls || ''}">${v}</b></button>`;
  o += `<div class="card"><h3><span>🩺 ${T('wHealth')}</span></h3><div class="wsts">${st('debt', T('wDebt'), pctS(pct(d.liabT, d.gross)), pct(d.liabT, d.gross) > 40 ? 'exp' : '')}${st('liq', T('wLiq'), pctS(pct(d.cashT, d.gross)))}${st('cover', T('wCover'), d.liabT ? pctS(pct(d.cashT, d.liabT)) : '∞')}</div></div>`;
  o += `<div class="card"><h3><span>🗓️ ${T('wMonth')}</span></h3><div class="wsts">${st('min', T('wIn'), fmt(M.incT), 'inc')}${st('mout', T('wOut'), fmt(M.expT), 'exp')}${st('msave', T('wSaved'), fmt(sv), sv < 0 ? 'exp' : 'inc')}${st('msave', T('wRate'), M.incT ? pctS(pct(sv, M.incT)) : '—')}</div></div>`;
  o += `<div class="row" style="justify-content:center;margin:4px 0 12px"><button class="btn ghost sm" id="wTabs">✏️ ${T('wTabs')}</button></div>`;
  $('main').innerHTML = o;
  const m = $('main');
  m.querySelectorAll('[data-wx]').forEach(
    el =>
      (el.onclick = e => {
        e.stopPropagation();
        haptic('light');
        wx(el.dataset.wx, '');
      })
  );
  m.querySelectorAll('[data-wgrp]').forEach(
    el =>
      (el.onclick = () => {
        haptic('light');
        explain('grp:' + el.dataset.wgrp);
      })
  );
  $('wTabs').onclick = () => subTabsEditor('accounts');
}
addSubView('accounts', {id: 'overview', label: 'acSubO', render: () => renderOverview()}, 'accounts');

/* ---------- Cash sub-tab: one tab per family member ---------- */
function accScope() {
  if (U.tab !== 'accounts' || U.acctView || (U.accSub || subFirst('accounts')) !== 'accounts') return null;
  const w = U.acWho;
  if (!w || typeof khPer !== 'function' || !khPer(w)) return null;
  return a => accOwner(a) === w;
}
const cashWho = () => (accScope() ? U.acWho : '');
function cashHeroLbl() {
  const w = cashWho();
  return w ? T('wCashOf', esc(wPName(w))) : T('wCashAll');
}
hook('accounts:top', () => {
  const w = cashWho();
  const ps = wPeople();
  const cnt = id => S.accounts.filter(a => !a.loanId && (!id || accOwner(a) === id)).length;
  const chip = (id, label) =>
    `<button type="button" class="chip ${w === id ? 'on' : ''}" data-acwho="${id}" aria-pressed="${w === id}">${label} <small>${cnt(id)}</small></button>`;
  const bar =
    typeof khPs === 'function'
      ? `<div class="aswho" role="tablist">${chip('', '👪 ' + T('asWhoAll'))}${ps.map(p => chip(p.id, (p.me ? '👤 ' : '🧑 ') + esc(khPN(p)))).join('')}<button type="button" class="chip ghost" id="acWhoAdd" aria-label="${T('asWhoAdd')}">＋ ${T('asWhoAdd')}</button></div>`
      : '';
  return bar;
});
hook('accounts:after', () => {
  if (U.tab !== 'accounts' || U.acctView) return;
  const m = $('main');
  m.querySelectorAll('[data-acwho]').forEach(
    b =>
      (b.onclick = () => {
        U.acWho = b.dataset.acwho;
        haptic('light');
        render();
        window.scrollTo(0, 0);
      })
  );
  if ($('acWhoAdd')) $('acWhoAdd').onclick = () => khPersonForm();
  /* this month for the accounts shown */
  const w = cashWho();
  const ids = w ? S.accounts.filter(a => accOwner(a) === w).map(a => a.id) : null;
  const M = wMonth(ids);
  const sv = M.incT - M.expT;
  const hero = m.querySelector('.hero');
  if (!hero || $('wCashM')) return;
  const al = hero.querySelector('[data-explain="assets"] .w');
  if (al) al.textContent = T('wBal');
  hero.insertAdjacentHTML(
    'afterend',
    `<div class="card" id="wCashM"><h3><span>🗓️ ${T('wMonth')}</span></h3><div class="wsts"><button type="button" class="wst click" data-cwx="min"><span>${T('wIn')}</span><b class="inc">${fmt(M.incT)}</b></button><button type="button" class="wst click" data-cwx="mout"><span>${T('wOut')}</span><b class="exp">${fmt(M.expT)}</b></button><button type="button" class="wst click" data-cwx="msave"><span>${T('wSaved')}</span><b class="${sv < 0 ? 'exp' : 'inc'}">${fmt(sv)}</b></button></div></div>`
  );
  $('wCashM')
    .querySelectorAll('[data-cwx]')
    .forEach(
      b =>
        (b.onclick = () => {
          haptic('light');
          wx(b.dataset.cwx, w);
        })
    );
});

/* ---------- rename and reorder sub-tabs ---------- */
function subTabsEditor(tab) {
  const c = subCfg(tab);
  let l = subOrder(tab).map(v => ({id: v.id, def: T(v.label), name: (c.names || {})[v.id] || ''}));
  let first = true;
  const draw = () => {
    openModal(
      `<h2>✏️ ${T('wTabs')}<button class="iconbtn" data-close>✕</button></h2><p class="muted">${T('wTabsH')}</p>
    <div class="wted">${l
      .map(
        (x, i) =>
          `<div class="wtrow"><span class="wtic">${SUBI[x.id] || '•'}</span><input class="i" data-wtn="${i}" value="${esc(x.name)}" placeholder="${esc(x.def)}" maxlength="24"><button class="iconbtn" data-wtm="${i}|-1" ${i ? '' : 'disabled'} aria-label="▲">▲</button><button class="iconbtn" data-wtm="${i}|1" ${i < l.length - 1 ? '' : 'disabled'} aria-label="▼">▼</button></div>`
      )
      .join('')}</div>
    <div class="row"><button class="btn grow" id="wtSave">💾 ${T('save')}</button><button class="btn ghost" id="wtReset">↩️ ${T('wReset')}</button></div>`,
      !first
    );
    first = false;
    const read = () =>
      $('modal')
        .querySelectorAll('[data-wtn]')
        .forEach(el => (l[+el.dataset.wtn].name = el.value.trim()));
    $('modal')
      .querySelectorAll('[data-wtm]')
      .forEach(
        b =>
          (b.onclick = () => {
            read();
            const [i, d] = b.dataset.wtm.split('|').map(Number);
            [l[i], l[i + d]] = [l[i + d], l[i]];
            haptic('light');
            draw();
          })
      );
    $('wtSave').onclick = () => {
      read();
      c.order = l.map(x => x.id);
      c.names = {};
      l.forEach(x => x.name && x.name !== x.def && (c.names[x.id] = x.name));
      save();
      haptic('success');
      closeModal();
      render();
      toast(T('saved'));
    };
    $('wtReset').onclick = () => {
      delete S.settings.subCfg[tab];
      save();
      closeModal();
      render();
    };
  };
  draw();
}
/* long-press a sub-tab of Accounts or Budget to edit them */
(() => {
  let tm = null;
  const can = () => U.tab === 'accounts' || U.tab === 'budget';
  const go = () => {
    tm = null;
    haptic('heavy');
    subTabsEditor(U.tab);
  };
  document.addEventListener('contextmenu', e => {
    if (can() && e.target.closest && e.target.closest('#subtabs button')) {
      e.preventDefault();
      if (tm) clearTimeout(tm), (tm = null);
      go();
    }
  });
  document.addEventListener(
    'touchstart',
    e => {
      if (!can() || !e.target.closest || !e.target.closest('#subtabs button')) return;
      tm = setTimeout(go, 600);
    },
    {passive: true}
  );
  ['touchend', 'touchmove', 'touchcancel'].forEach(ev =>
    document.addEventListener(
      ev,
      () => {
        if (tm) clearTimeout(tm), (tm = null);
      },
      {passive: true}
    )
  );
})();
