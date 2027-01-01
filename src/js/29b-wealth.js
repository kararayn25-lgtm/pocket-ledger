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
/* who: '' = everyone, a person id, or 'none' (assets held for others); E: the day (null = now) */
function wData(who, E) {
  const past = E && E < todayS();
  const accs = S.accounts
    .filter(a => !isExcl(a) && (!who || accOwner(a) === who))
    .map(a => ({a, v: balance(a.id, past ? E : null, MAIN())}))
    .filter(x => Math.abs(x.v) > 0.005);
  const cash = accs.filter(x => !x.a.loanId && x.v > 0),
    lent = accs.filter(x => x.a.loanId && x.v > 0),
    liab = accs.filter(x => x.v < 0);
  const AV = wAssetsAt(past ? E : null);
  const assets = AV.list.filter(a => (!who || asOwner(a) === who) && AV.val[a.id] > 0);
  const sum = l => l.reduce((s, x) => s + x.v, 0);
  const d = {who, E, cash, lent, liab, assets, vals: AV.val, est: AV.est};
  d.val = a => AV.val[typeof a === 'string' ? a : a.id] || 0;
  d.accV = id => {
    const x = accs.find(y => y.a.id === id);
    return x ? x.v : 0;
  };
  d.cashT = sum(cash);
  d.lentT = sum(lent);
  d.liabT = -sum(liab);
  d.assT = assets.reduce((s, a) => s + d.val(a), 0);
  d.gross = d.cashT + d.lentT + d.assT;
  d.net = d.gross - d.liabT;
  return d;
}
/* money in and out of a set of accounts during a period (default: this month) */
function wFlow(accIds, t, k) {
  t = t || 'm';
  k = k || pCurKey(t);
  const [a, b] = pRange(t, k);
  const ids = accIds ? new Set(accIds) : null;
  const l = txIn(a, b).filter(x => x.type !== 'tr' && (!ids || ids.has(x.accountId)));
  const inc = l.filter(x => x.type === 'inc'),
    exp = l.filter(x => x.type === 'exp');
  const s = ll => ll.reduce((v, x) => v + conv(x.amount, txCur(x)), 0);
  const days = Math.max(1, Math.round((parseD(todayS() < b ? todayS() : b) - parseD(a)) / 864e5) + 1);
  return {a, b, inc, exp, incT: s(inc), expT: s(exp), days};
}
const wMonth = accIds => wFlow(accIds);
const wPeople = () => (typeof khPs === 'function' ? khPs() : [{id: 'me', me: 1, name: ''}]);
const wPName = id => (id === 'none' ? T('wNotMine') : typeof khPer === 'function' ? khPN(khPer(id)) : '');
const wIds = () => {
  const ids = wPeople().map(p => p.id);
  if (assetsLive().some(a => !a.excl && asOwner(a) === 'none')) ids.push('none');
  return ids;
};

/* ---------- one details sheet for every number; with a comparison, each row also shows its value then ---------- */
function wSheet(o) {
  const tot = o.rows.reduce((s, r) => s + Math.abs(r.v), 0);
  const max = Math.max(0, ...o.rows.map(r => Math.abs(r.v)));
  const X = o.x;
  const rows = o.rows
    .slice()
    .sort((a, b) => (o.keep ? 0 : Math.abs(b.v) - Math.abs(a.v)))
    .map(
      (r, i) =>
        `<div class="wrow${r.attr ? ' click' : ''}" ${r.attr || ''} style="animation-delay:${Math.min(i, 12) * 0.03}s"><div class="ic" style="${chipBg(r.col || (r.v < 0 ? 'var(--exp)' : 'var(--accent)'))}">${r.icon || '•'}</div><div class="grow"><div class="wrt"><b>${r.name}</b><b class="${r.v < 0 ? 'exp' : ''}">${r.txt || fmt(r.v)}</b></div><div class="bar"><i style="width:${max ? (Math.abs(r.v) / max) * 100 : 0}%;background:${r.col || (r.v < 0 ? 'var(--exp)' : 'var(--accent)')}"></i></div><div class="wrs muted"><span>${r.sub || ''}</span><span>${o.noPct ? '' : pctS(pct(Math.abs(r.v), tot))}</span></div>${
          X && r.p != null && !o.noCmp
            ? `<div class="wrs wrc"><span class="muted">${T('cmpWas', (r.pTxt || fmt(r.p)) + '')}</span>${r.pDl != null ? r.pDl : dl(r.v, r.p, r.bad)}</div>`
            : ''
        }</div></div>`
    )
    .join('');
  const stats = (o.stats || [])
    .filter(Boolean)
    .map(([l, v, cls, d]) => `<div class="wst"><span>${l}</span><b class="${cls || ''}">${v}</b>${d || ''}</div>`)
    .join('');
  const per = X
    ? `<div class="wper">📅 ${esc(pLabelX(X.t, X.a))}${X.b ? ` · ${T('cmpVs', esc(pLabel(X.t, X.b)))}` : ''}</div>`
    : '';
  openModal(`<h2>${o.title}<button class="iconbtn" data-close>✕</button></h2>${per}
  <div class="wbig ${o.total < 0 ? 'exp' : ''}" ${o.totalTxt ? '' : `data-count="${o.total}"`}>${o.totalTxt || fmt(o.total)}</div>
  ${X && X.b && o.p != null ? `<div class="wbigc">${T('cmpWas', o.pTxt || fmt(o.p))} ${o.pDl != null ? o.pDl : dl(o.total, o.p, o.bad)}</div>` : ''}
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
const wAccRow = (x, B) => {
  const g = grp(x.a.groupId);
  return {
    icon: x.a.loanId ? '🤝' : g?.icon || '🏦',
    name: esc(nm(x.a)),
    sub: esc(g ? nm(g) : '') + (wPeople().length > 1 ? ' · ' + esc(wPName(accOwner(x.a))) : ''),
    v: x.v,
    p: B ? B.accV(x.a.id) : null,
    bad: x.v < 0,
    attr: `data-wacc="${x.a.id}"`
  };
};
const wAssRow = (a, D, B) => {
  const K = AKIND[a.kind] || AKIND.other;
  const v = D.val(a);
  const c = assetCost(a),
    g = c > 0 && !asNeedPrice(a) ? v - c : null;
  return {
    icon: K[0],
    col: K[2],
    name: esc(asName(a)),
    sub: T(K[1]) + (g != null ? ` · <span class="${g < 0 ? 'exp' : 'inc'}">${g >= 0 ? '+' : ''}${fmt(g)}</span>` : ''),
    v,
    p: B ? B.val(a) : null,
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
/* rows of B that are no longer in A (a closed account, a sold asset) */
const wGoneAcc = (A, B, key) =>
  B
    ? B[key]
        .filter(y => !A[key].some(x => x.a.id === y.a.id))
        .map(y => ({...wAccRow({a: y.a, v: 0}, B), sub: T('cmpGone')}))
    : [];
const wGoneAss = (A, B, l) =>
  B
    ? B.assets
        .filter(a => l(a) && !A.assets.some(z => z.id === a.id))
        .map(a => ({...wAssRow(a, A, B), v: 0, sub: T('cmpGone')}))
    : [];
function wx(k, who) {
  who = who != null ? who : U.wxWho || '';
  U.wxWho = who;
  const X = cmpCtx(U.tab === 'accounts' && (U.accSub || subFirst('accounts')) === 'assets');
  const d = wData(who, X.EA),
    B = X.EB ? wData(who, X.EB) : null;
  const nmW = who ? ' · ' + esc(wPName(who)) : '';
  const est = d.est || (B && B.est) ? ' ≈' : '';
  const parts = [
    {icon: '💵', name: T('wCash'), v: d.cashT, p: B && B.cashT, attr: 'data-wx="cash"', col: 'var(--inc)'},
    {icon: '💎', name: T('wAss') + est, v: d.assT, p: B && B.assT, attr: 'data-wx="assets"', col: '#d4a017'},
    {icon: '🤝', name: T('wLent'), v: d.lentT, p: B && B.lentT, attr: 'data-wx="lent"', col: '#3b82f6'}
  ].filter(r => r.v || r.p);
  const S0 = {x: X};
  if (k === 'net' || k === 'gross') {
    const rows = parts.concat(
      k === 'net' && (d.liabT || (B && B.liabT))
        ? [
            {
              icon: '📉',
              name: T('wLiab'),
              v: -d.liabT,
              p: B && -B.liabT,
              bad: 1,
              attr: 'data-wx="liab"',
              col: 'var(--exp)'
            }
          ]
        : []
    );
    return wSheet({
      ...S0,
      title: (k === 'net' ? '🧮 ' + T('wNet') : '📦 ' + T('wGross')) + nmW,
      total: k === 'net' ? d.net : d.gross,
      p: B ? (k === 'net' ? B.net : B.gross) : null,
      formula:
        k === 'net'
          ? `${T('wCash')} ${fmt(d.cashT)} + ${T('wAss')} ${fmt(d.assT)} + ${T('wLent')} ${fmt(d.lentT)} − ${T('wLiab')} ${fmt(d.liabT)}`
          : `${T('wCash')} + ${T('wAss')} + ${T('wLent')}`,
      stats: [
        [T('wDebt'), pctS(pct(d.liabT, d.gross)), '', B ? dlP(pct(d.liabT, d.gross), pct(B.liabT, B.gross), 1) : ''],
        [T('wLiq'), pctS(pct(d.cashT, d.gross)), '', B ? dlP(pct(d.cashT, d.gross), pct(B.cashT, B.gross)) : '']
      ],
      rows,
      keep: 1
    });
  }
  if (k === 'cash' || k === 'lent' || k === 'liab') {
    const l = d[k];
    const t = k === 'cash' ? d.cashT : k === 'lent' ? d.lentT : -d.liabT;
    return wSheet({
      ...S0,
      title: (k === 'cash' ? '💵 ' + T('wCash') : k === 'lent' ? '🤝 ' + T('wLent') : '📉 ' + T('wLiab')) + nmW,
      total: t,
      p: B ? (k === 'cash' ? B.cashT : k === 'lent' ? B.lentT : -B.liabT) : null,
      bad: k === 'liab',
      stats: wListStats(l, d.gross),
      rows: l.map(x => wAccRow(x, B)).concat(wGoneAcc(d, B, k))
    });
  }
  if (k === 'assets' || k.startsWith('kind:')) {
    const kind = k.startsWith('kind:') ? k.slice(5) : null;
    const f = a => !kind || a.kind === kind;
    const l = d.assets.filter(f);
    const cost = l.reduce((s, a) => s + (assetCost(a) || 0), 0);
    const gl = l.filter(a => assetCost(a) > 0 && !asNeedPrice(a)).reduce((s, a) => s + d.val(a) - assetCost(a), 0);
    const tot = l.reduce((s, a) => s + d.val(a), 0);
    return wSheet({
      ...S0,
      title:
        (kind ? (AKIND[kind] || AKIND.other)[0] + ' ' + T((AKIND[kind] || AKIND.other)[1]) : '💎 ' + T('wAss')) +
        nmW +
        est,
      total: tot,
      p: B ? B.assets.filter(f).reduce((s, a) => s + B.val(a), 0) : null,
      stats: [
        ...wListStats(
          l.map(a => ({v: d.val(a)})),
          d.gross
        ),
        cost ? [T('wCost'), fmt(cost)] : null,
        cost ? [T('wGL'), (gl >= 0 ? '+' : '') + fmt(gl), gl < 0 ? 'exp' : 'inc'] : null
      ],
      rows: l.map(a => wAssRow(a, d, B)).concat(wGoneAss(d, B, f))
    });
  }
  if (k === 'people') {
    return wSheet({
      ...S0,
      title: '👪 ' + T('wPeople'),
      total: d.net,
      p: B ? B.net : null,
      rows: wIds().map(id => {
        const x = wData(id, X.EA),
          y = B ? wData(id, X.EB) : null;
        return {
          icon: id === 'me' ? '👤' : id === 'none' ? '📦' : '🧑',
          name: esc(wPName(id)),
          sub: `💵 ${fmt(x.cashT)} · 💎 ${fmt(x.assT)}${x.liabT ? ` · 📉 ${fmt(x.liabT)}` : ''}`,
          v: x.net,
          p: y ? y.net : null,
          attr: `data-wx="person:${id}"`
        };
      })
    });
  }
  if (k.startsWith('person:')) {
    const id = k.slice(7);
    const x = wData(id, X.EA),
      y = B ? wData(id, X.EB) : null;
    U.wxWho = id;
    return wSheet({
      ...S0,
      title: (id === 'me' ? '👤 ' : '🧑 ') + esc(wPName(id)),
      total: x.net,
      p: y ? y.net : null,
      formula: `${fmt(x.cashT)} + ${fmt(x.assT)} + ${fmt(x.lentT)} − ${fmt(x.liabT)}`,
      stats: [
        [T('wCash'), fmt(x.cashT), '', y ? dl(x.cashT, y.cashT) : ''],
        [T('wAss'), fmt(x.assT), '', y ? dl(x.assT, y.assT) : ''],
        x.lentT ? [T('wLent'), fmt(x.lentT), '', y ? dl(x.lentT, y.lentT) : ''] : null,
        x.liabT ? [T('wLiab'), fmt(x.liabT), 'exp', y ? dl(x.liabT, y.liabT, 1) : ''] : null,
        [T('wShare', ''), pctS(pct(x.net, wData('', X.EA).net))]
      ],
      rows: [
        ...x.cash.map(z => wAccRow(z, y)),
        ...x.lent.map(z => wAccRow(z, y)),
        ...x.assets.map(a => wAssRow(a, x, y)),
        ...x.liab.map(z => wAccRow(z, y))
      ]
    });
  }
  if (k === 'trend') {
    const h = wSeries(X.t, X.t === 'y' ? 10 : 12);
    const rows = h.map((m, i) => {
      const prev = h[i + 1];
      return {
        icon: '📅',
        name: esc(pLabel(X.t, m.k)) + (m.est ? ' ≈' : ''),
        sub: prev ? dl(m.net, prev.net) : '',
        v: m.net,
        attr: `data-wper="${m.k}"`
      };
    });
    wSheet({
      ...S0,
      title: '📈 ' + T('wTrend'),
      total: d.net,
      p: B ? B.net : null,
      top:
        h.length > 1
          ? `<div class="wspark">${nwSpark(h.map(x => x.net).reverse(), 320, 60)}</div>`
          : `<p class="muted">${T('wNoHist')}</p>`,
      rows,
      keep: 1,
      noPct: 1,
      noCmp: 1
    });
    $('modal')
      .querySelectorAll('[data-wper]')
      .forEach(
        el =>
          (el.onclick = () => {
            const c = cmpState();
            c.a = el.dataset.wper;
            c.b = pPrev(c.t, c.a);
            closeModal();
            render();
          })
      );
    return;
  }
  if (k === 'debt' || k === 'liq' || k === 'cover') {
    const r = z => (k === 'debt' ? pct(z.liabT, z.gross) : k === 'liq' ? pct(z.cashT, z.gross) : pct(z.cashT, z.liabT));
    const v = r(d);
    const f =
      k === 'debt'
        ? `${fmt(d.liabT)} ÷ ${fmt(d.gross)}`
        : k === 'liq'
          ? `${fmt(d.cashT)} ÷ ${fmt(d.gross)}`
          : `${fmt(d.cashT)} ÷ ${fmt(d.liabT)}`;
    return wSheet({
      ...S0,
      title: (k === 'debt' ? '⚖️ ' + T('wDebt') : k === 'liq' ? '💧 ' + T('wLiq') : '🛡️ ' + T('wCover')) + nmW,
      total: v,
      totalTxt: k === 'cover' && !d.liabT ? '∞' : pctS(v),
      p: B ? r(B) : null,
      pTxt: B ? (k === 'cover' && !B.liabT ? '∞' : pctS(r(B))) : '',
      pDl: B ? dlP(v, r(B), k === 'debt') : '',
      formula: T(k === 'debt' ? 'wDebtF' : k === 'liq' ? 'wLiqF' : 'wCoverF') + '<br>' + f,
      rows: k === 'liq' ? parts : k === 'debt' ? d.liab.map(x => wAccRow(x, B)) : d.cash.map(x => wAccRow(x, B))
    });
  }
  if (k === 'min' || k === 'mout' || k === 'msave') {
    const ids = who ? S.accounts.filter(a => accOwner(a) === who).map(a => a.id) : null;
    const M = wFlow(ids, X.t, X.a),
      MB = X.b ? wFlow(ids, X.t, X.b) : null;
    const pl = ' · ' + esc(pLabel(X.t, X.a));
    if (k === 'msave') {
      const sv = M.incT - M.expT,
        svB = MB ? MB.incT - MB.expT : null;
      return wSheet({
        ...S0,
        title: '🐷 ' + T('wSaved') + pl + nmW,
        total: sv,
        p: svB,
        formula: `${T('wIn')} ${fmt(M.incT)} − ${T('wOut')} ${fmt(M.expT)}<br>${T('wRate')} = ${T('wRateF')}`,
        stats: [
          [
            T('wRate'),
            M.incT ? pctS(pct(sv, M.incT)) : '—',
            sv < 0 ? 'exp' : 'inc',
            MB && MB.incT && M.incT ? dlP(pct(sv, M.incT), pct(svB, MB.incT)) : ''
          ]
        ],
        rows: [
          {icon: '⬇️', name: T('wIn'), v: M.incT, p: MB && MB.incT, attr: 'data-wx="min"', col: 'var(--inc)'},
          {icon: '⬆️', name: T('wOut'), v: -M.expT, p: MB && -MB.expT, attr: 'data-wx="mout"', col: 'var(--exp)'}
        ],
        keep: 1
      });
    }
    const by = (FL, ty) => {
      const o = {};
      for (const t of FL[ty]) {
        const c = cat(t.type, t.catId);
        const key = c ? c.id : 'x';
        const z = (o[key] = o[key] || {c, v: 0, n: 0});
        z.v += conv(t.amount, txCur(t));
        z.n++;
      }
      return o;
    };
    const ty = k === 'min' ? 'inc' : 'exp';
    const cA = by(M, ty),
      cB = MB ? by(MB, ty) : {};
    const keys = [...new Set([...Object.keys(cA), ...Object.keys(cB)])];
    const l = M[ty];
    const tot = k === 'min' ? M.incT : M.expT;
    const totB = MB ? (k === 'min' ? MB.incT : MB.expT) : null;
    const big = l.slice().sort((a, b) => conv(b.amount, txCur(b)) - conv(a.amount, txCur(a)))[0];
    return wSheet({
      ...S0,
      title: (k === 'min' ? '⬇️ ' + T('wIn') : '⬆️ ' + T('wOut')) + pl + nmW,
      total: tot,
      p: totB,
      bad: k === 'mout',
      stats: [
        [T('wCount'), l.length, '', MB ? dlN(l.length, MB[ty].length, k === 'mout') : ''],
        [T('wPerDay'), fmt(tot / M.days), '', MB ? dl(tot / M.days, totB / MB.days, k === 'mout') : ''],
        big ? [T('wLargest'), fmt(conv(big.amount, txCur(big)))] : null
      ],
      rows: keys.map(key => {
        const o = cA[key] || {c: cB[key].c, v: 0, n: 0};
        return {
          icon: o.c ? o.c.icon : '•',
          name: o.c ? esc(nm(o.c)) : T('wOther'),
          sub: o.n ? `${o.n} × · ${T('wAvg')} ${fmt(o.v / o.n)}` : '',
          v: o.v,
          p: MB ? (cB[key] ? cB[key].v : 0) : null,
          bad: k === 'mout',
          col: k === 'min' ? 'var(--inc)' : 'var(--exp)'
        };
      })
    });
  }
}
/* percentage points and counts */
function dlP(now, then, bad) {
  if (then == null || !isFinite(then) || !isFinite(now)) return '';
  const d = now - then;
  if (Math.abs(d) < 0.05) return `<span class="wdl eq">= </span>`;
  return `<span class="wdl ${d > 0 !== !!bad ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(Math.abs(d) >= 10 ? 0 : 1)} pt</span>`;
}
function dlN(now, then, bad) {
  const d = now - then;
  if (!d) return `<span class="wdl eq">= </span>`;
  return `<span class="wdl ${d > 0 !== !!bad ? 'up' : 'down'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}</span>`;
}
/* net worth at the end of each period, newest first */
function wSeries(t, n) {
  return pList(t, n).map(k => {
    const d = wData('', pEnd(t, k));
    return {k, net: d.net, est: d.est};
  });
}

/* ---------- Overview sub-tab ---------- */
function renderOverview() {
  $('title').textContent = T('titleAcc');
  const X = cmpCtx();
  const now = wData('');
  if (typeof nwSnap === 'function') {
    nwSnap(now.net);
    save();
  }
  const d = X.cur ? now : wData('', X.EA),
    B = X.EB ? wData('', X.EB) : null;
  U.wxWho = '';
  const vsT = B ? ` ${T('cmpVs', esc(pLabel(X.t, X.b)))}` : '';
  const tile = (k, ic, l, v, p, sub, cls, bad) =>
    `<button type="button" class="kpi wk" data-wx="${k}"><span class="l">${ic} ${l}</span><span class="v ${cls || ''}" data-count="${v}">${fmt(v)}</span><span class="d muted">${sub}</span>${B ? dl(v, p, bad) : ''}</button>`;
  const seg = [
    ['cash', d.cashT, 'var(--inc)', '💵 ' + T('wCash')],
    ['assets', d.assT, '#d4a017', '💎 ' + T('wAss')],
    ['lent', d.lentT, '#3b82f6', '🤝 ' + T('wLent')]
  ].filter(x => x[1] > 0);
  const est = d.est || (B && B.est);
  let o = cmpBarHTML(false);
  o += `<div class="hero"><div data-wx="net"><div class="lbl xp"><span class="w">${T('wNet')}${X.cur ? '' : ' · ' + esc(pLabel(X.t, X.a))}${est ? ' ≈' : ''}</span></div><div class="big" data-count="${d.net}">${fmt(d.net)}</div>${
    B ? `<div class="wchg">${dl(d.net, B.net)}${vsT}</div>` : ''
  }</div>
  <div class="two"><div data-wx="gross"><span class="lbl xp">${T('wGross')}</span><b>${fmt(d.gross)}</b>${B ? dl(d.gross, B.gross) : ''}</div><div data-wx="liab"><span class="lbl xp">${T('wLiab')}</span><b>${fmt(d.liabT ? -d.liabT : 0)}</b>${B ? dl(d.liabT, B.liabT, 1) : ''}</div></div></div>`;
  o += `<div class="kpis wkpis">${tile('cash', '💵', T('wCash'), d.cashT, B && B.cashT, pctS(pct(d.cashT, d.gross)))}${tile('assets', '💎', T('wAss') + (est ? ' ≈' : ''), d.assT, B && B.assT, pctS(pct(d.assT, d.gross)))}${tile('lent', '🤝', T('wLent'), d.lentT, B && B.lentT, pctS(pct(d.lentT, d.gross)))}${tile('liab', '📉', T('wLiab'), d.liabT, B && B.liabT, pctS(pct(d.liabT, d.gross)), d.liabT ? 'exp' : '', 1)}</div>`;
  if (d.gross > 0)
    o += `<div class="card cpad"><div class="asdist">${seg.map(x => `<i data-wx="${x[0]}" style="width:${pct(x[1], d.gross).toFixed(2)}%;background:${x[2]}"></i>`).join('')}</div><div class="aslegend">${seg.map(x => `<span data-wx="${x[0]}"><i style="background:${x[2]}"></i>${x[3]} ${pctS(pct(x[1], d.gross))}</span>`).join('')}</div></div>`;
  /* trend: the last 12 months (or years) worked out from transactions */
  const h = wSeries(X.t, X.t === 'y' ? 10 : 12);
  const hp = h[1];
  o += `<div class="card"><h3 data-wx="trend" class="click"><span>📈 ${T('wTrend')}</span><span class="muted">›</span></h3><div class="wpad" data-wx="trend">${
    h.length > 1
      ? `<div class="wspark">${nwSpark(h.map(x => x.net).reverse(), 320, 50)}</div>`
      : `<div class="muted">${T('wNoHist')}</div>`
  }<div class="wsts">${hp ? `<div class="wst"><span>${T(X.t === 'y' ? 'cmpThisY' : 'wChgM')}</span><b>${fmt(h[0].net)}</b>${dl(h[0].net, hp.net)}</div>` : ''}${h.length > 2 ? `<div class="wst"><span>${esc(pLabel(X.t, h[h.length - 1].k))}</span><b>${fmt(h[h.length - 1].net)}</b>${dl(h[0].net, h[h.length - 1].net)}</div>` : ''}</div></div></div>`;
  /* people */
  if (wPeople().length > 1) {
    o += `<div class="card"><h3 data-wx="people" class="click"><span>👪 ${T('wPeople')}</span><span class="muted">›</span></h3><div class="list">${wIds()
      .map(id => {
        const x = wData(id, X.EA),
          y = B ? wData(id, X.EB) : null;
        return `<div class="li click" data-wx="person:${id}"><div class="grow" style="min-width:0"><b>${id === 'me' ? '👤' : id === 'none' ? '📦' : '🧑'} ${esc(wPName(id))}</b><div class="muted wppl">💵 ${fmt(x.cashT)} · 💎 ${fmt(x.assT)}${x.liabT ? ` · <span class="exp">📉 ${fmt(x.liabT)}</span>` : ''}</div></div><div class="wend"><b class="${x.net < 0 ? 'exp' : ''}">${fmt(x.net)}</b>${y ? dl(x.net, y.net) : ''}</div></div>`;
      })
      .join('')}</div></div>`;
  }
  /* accounts by group */
  const all = x => x.cash.concat(x.lent, x.liab);
  const gl = S.groups.map(g => ({g, l: all(d).filter(x => x.a.groupId === g.id)})).filter(x => x.l.length);
  if (gl.length)
    o += `<div class="card"><h3 data-wx="cash" class="click"><span>🏦 ${T('wGroups')}</span><span class="muted">›</span></h3><div class="list">${gl
      .map(x => {
        const v = x.l.reduce((s, y) => s + y.v, 0);
        const p = B
          ? all(B)
              .filter(y => y.a.groupId === x.g.id)
              .reduce((s, y) => s + y.v, 0)
          : null;
        return `<div class="li click" data-wgrp="${x.g.id}"><div class="grow"><b>${x.g.icon} ${esc(nm(x.g))}</b><div class="muted">${x.l.length} · ${pctS(pct(Math.max(0, v), d.gross))}</div></div><div class="wend"><b class="${v < 0 ? 'exp' : ''}">${fmt(v)}</b>${B ? dl(v, p) : ''}</div></div>`;
      })
      .join('')}</div></div>`;
  /* assets by type */
  const kinds = Object.keys(AKIND).filter(k => d.assets.some(a => a.kind === k));
  if (kinds.length)
    o += `<div class="card"><h3 data-wx="assets" class="click"><span>💎 ${T('wKinds')}${est ? ' ≈' : ''}</span><span class="muted">›</span></h3><div class="list">${kinds
      .map(k => {
        const l = d.assets.filter(a => a.kind === k);
        const v = l.reduce((s, a) => s + d.val(a), 0);
        const p = B ? B.assets.filter(a => a.kind === k).reduce((s, a) => s + B.val(a), 0) : null;
        return `<div class="li click" data-wx="kind:${k}"><div class="ic" style="${chipBg(AKIND[k][2])}">${AKIND[k][0]}</div><div class="grow"><b>${T(AKIND[k][1])}</b><div class="muted">${l.length} · ${pctS(pct(v, d.assT))}</div></div><div class="wend"><b>${fmt(v)}</b>${B ? dl(v, p) : ''}</div></div>`;
      })
      .join('')}</div></div>`;
  /* indicators + the period's money in and out */
  const M = wFlow(null, X.t, X.a),
    MB = X.b ? wFlow(null, X.t, X.b) : null;
  const sv = M.incT - M.expT,
    svB = MB ? MB.incT - MB.expT : null;
  const st = (k, l, v, cls, dd) =>
    `<button type="button" class="wst click" data-wx="${k}"><span>${l}</span><b class="${cls || ''}">${v}</b>${dd || ''}</button>`;
  const r = z => [pct(z.liabT, z.gross), pct(z.cashT, z.gross), z.liabT ? pct(z.cashT, z.liabT) : null];
  const rA = r(d),
    rB = B ? r(B) : null;
  o += `<div class="card"><h3><span>🩺 ${T('wHealth')}</span></h3><div class="wsts">${st('debt', T('wDebt'), pctS(rA[0]), rA[0] > 40 ? 'exp' : '', rB ? dlP(rA[0], rB[0], 1) : '')}${st('liq', T('wLiq'), pctS(rA[1]), '', rB ? dlP(rA[1], rB[1]) : '')}${st('cover', T('wCover'), rA[2] != null ? pctS(rA[2]) : '∞', '', rB && rA[2] != null && rB[2] != null ? dlP(rA[2], rB[2]) : '')}</div></div>`;
  const perT = X.cur ? T(X.t === 'y' ? 'cmpThisY' : 'wMonth') : esc(pLabel(X.t, X.a));
  o += `<div class="card"><h3><span>🗓️ ${perT}</span><span class="muted" style="font-size:12px">${vsT}</span></h3><div class="wsts">${st('min', T('wIn'), fmt(M.incT), 'inc', MB ? dl(M.incT, MB.incT) : '')}${st('mout', T('wOut'), fmt(M.expT), 'exp', MB ? dl(M.expT, MB.expT, 1) : '')}${st('msave', T('wSaved'), fmt(sv), sv < 0 ? 'exp' : 'inc', MB ? dl(sv, svB) : '')}${st('msave', T('wRate'), M.incT ? pctS(pct(sv, M.incT)) : '—', '', MB && MB.incT && M.incT ? dlP(pct(sv, M.incT), pct(svB, MB.incT)) : '')}</div></div>`;
  if (U.tab === 'accounts')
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
  if ($('wTabs')) $('wTabs').onclick = () => subTabsEditor('accounts');
  cmpBind();
}
addSubView('accounts', {id: 'overview', label: 'acSubO', render: () => renderOverview()}, 'accounts');

/* ---------- Cash sub-tab: one tab per family member, any period ---------- */
function accScope() {
  if (U.tab !== 'accounts' || U.acctView || (U.accSub || subFirst('accounts')) !== 'accounts') return null;
  const w = U.acWho;
  if (!w || typeof khPer !== 'function' || !khPer(w)) return null;
  return a => accOwner(a) === w;
}
const cashWho = () => (accScope() ? U.acWho : '');
function cashHeroLbl() {
  const w = cashWho();
  const x = cmpCtx();
  return (w ? T('wCashOf', esc(wPName(w))) : T('wCashAll')) + (x.cur ? '' : ' · ' + esc(pLabel(x.t, x.a)));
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
  return bar + cmpBarHTML(false);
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
  cmpBind();
  const w = cashWho();
  const X = cmpCtx();
  const ids = w ? S.accounts.filter(a => accOwner(a) === w).map(a => a.id) : null;
  const hero = m.querySelector('.hero');
  if (!hero || $('wCashM')) return;
  const al = hero.querySelector('[data-explain="assets"] .w');
  if (al) al.textContent = T('wBal');
  /* the comparison: hero, each account */
  if (X.EB) {
    const inSc = a => !isExcl(a) && (!w || accOwner(a) === w);
    const tot = E => S.accounts.filter(inSc).reduce((s, a) => s + balance(a.id, E, MAIN()), 0);
    const big = hero.querySelector('.big');
    if (big)
      big.insertAdjacentHTML(
        'afterend',
        `<div class="wchg">${dl(tot(X.cur ? null : X.EA), tot(X.EB))} ${T('cmpVs', esc(pLabel(X.t, X.b)))}</div>`
      );
    m.querySelectorAll('.li[data-acct]').forEach(r => {
      const end = r.lastElementChild;
      if (!end || end.querySelector('.wdl')) return;
      const id = r.dataset.acct;
      const now = balance(id, X.cur ? null : X.EA, MAIN()),
        then = balance(id, X.EB, MAIN());
      end.insertAdjacentHTML('beforeend', `<div>${dl(now, then, now < 0)}</div>`);
    });
  }
  /* the period's money in and out */
  const M = wFlow(ids, X.t, X.a),
    MB = X.b ? wFlow(ids, X.t, X.b) : null;
  const sv = M.incT - M.expT;
  const perT = X.cur ? T(X.t === 'y' ? 'cmpThisY' : 'wMonth') : esc(pLabel(X.t, X.a));
  const b = (k, l, v, cls, dd) =>
    `<button type="button" class="wst click" data-cwx="${k}"><span>${l}</span><b class="${cls}">${fmt(v)}</b>${dd || ''}</button>`;
  hero.insertAdjacentHTML(
    'afterend',
    `<div class="card" id="wCashM"><h3><span>🗓️ ${perT}</span></h3><div class="wsts">${b('min', T('wIn'), M.incT, 'inc', MB ? dl(M.incT, MB.incT) : '')}${b('mout', T('wOut'), M.expT, 'exp', MB ? dl(M.expT, MB.expT, 1) : '')}${b('msave', T('wSaved'), sv, sv < 0 ? 'exp' : 'inc', MB ? dl(sv, MB.incT - MB.expT) : '')}</div></div>`
  );
  $('wCashM')
    .querySelectorAll('[data-cwx]')
    .forEach(
      el =>
        (el.onclick = () => {
          haptic('light');
          wx(el.dataset.cwx, w);
        })
    );
});

/* ---------- rename and reorder sub-tabs ---------- */
function subTabsEditor(tab, back) {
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
      if (back) setTimeout(back, 250);
    };
    $('wtReset').onclick = () => {
      delete S.settings.subCfg[tab];
      save();
      closeModal();
      render();
      if (back) setTimeout(back, 250);
    };
  };
  draw();
}
/* long-press any sub-tab to move and rename them */
(() => {
  let tm = null;
  const which = () => (U.tab === 'loans' ? (U.loanView ? 'loan' : 'loans') : U.tab);
  const can = () => U.search === null && !U.acctView && !!SUBVIEWS[which()] && SUBVIEWS[which()].length > 1;
  const go = () => {
    tm = null;
    haptic('heavy');
    subTabsEditor(which());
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
