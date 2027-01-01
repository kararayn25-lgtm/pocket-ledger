/* ================= UI state ================= */
const now = new Date();
const U = {
  tab: 'tx',
  sub: 'today',
  y: now.getFullYear(),
  m: now.getMonth(),
  statType: 'exp',
  statRange: 'month',
  selDay: null,
  acctView: null,
  loanView: null,
  loanSub: 'schedule',
  loanFilter: 'active',
  search: null,
  statSub: 'cats',
  budSub: 'budget',
  rp: {preset: 'thisM', from: '', to: ''},
  fcH: 30,
  fcAvg: false
};
const TABS = [
  ['tx', '📒', 'tabTx'],
  ['stats', '📊', 'tabStats'],
  ['accounts', '🏦', 'tabAcc'],
  ['loans', '🤝', 'tabLoans'],
  ['budget', '🎯', 'tabBudget'],
  ['more', '⚙️', 'tabMore']
];
/* the bottom tabs in the order chosen in Settings › Tabs order (S.settings.tabOrder) */
function tabsOrd() {
  const o = (S && S.settings && S.settings.tabOrder) || [];
  const at = k => (o.indexOf(k) < 0 ? 99 + TABS.findIndex(t => t[0] === k) : o.indexOf(k));
  return TABS.slice().sort((a, b) => at(a[0]) - at(b[0]));
}
const $ = id => document.getElementById(id);
const isYearly = () =>
  (U.tab === 'stats' && U.statSub === 'cats' && U.statRange === 'year') || (U.tab === 'tx' && U.sub === 'monthly');
function curRange() {
  return isYearly() ? [U.y + '-01-01', U.y + '-12-31'] : monthRange(U.y, U.m);
}
function shift(n) {
  if (isYearly()) U.y += n;
  else {
    U.m += n;
    if (U.m < 0) {
      U.m = 11;
      U.y--;
    }
    if (U.m > 11) {
      U.m = 0;
      U.y++;
    }
  }
  U.selDay = null;
  render();
}
const backArrow = () => (L() === 'ar' ? '›' : '‹');

function render() {
  applyTheme();
  try {
    profChip();
  } catch (e) {}
  const rtl = L() === 'ar';
  $('prev').textContent = rtl ? '›' : '‹';
  $('next').textContent = rtl ? '‹' : '›';
  $('langBtn').textContent = rtl ? 'EN' : 'ع';
  $('langBtn').title = T('language');
  $('searchBtn').title = T('titleSearch');
  $('themeBtn').title = T('theme');
  const tk =
    L() +
    tabsOrd()
      .map(t => t[0])
      .join();
  if ($('tabs').dataset.lang !== tk) {
    $('tabs').dataset.lang = tk;
    $('tabs').innerHTML =
      '<span class="pill"></span>' +
      tabsOrd()
        .map(
          ([k, e, l]) =>
            `<button data-tab="${k}" title="${T(l)}" aria-label="${T(l)}"><span class="e">${e}</span><span class="tl">${T(l)}</span></button>`
        )
        .join('');
  }
  $('tabs')
    .querySelectorAll('[data-tab]')
    .forEach(b => {
      const on = b.dataset.tab === U.tab;
      if (on && !b.classList.contains('on')) {
        b.classList.add('just');
        setTimeout(() => b.classList.remove('just'), 450);
      }
      b.classList.toggle('on', on);
    });
  const showNav =
    ['tx', 'stats', 'budget'].includes(U.tab) &&
    U.search === null &&
    !(U.tab === 'stats' && U.statSub !== 'cats') &&
    !(U.tab === 'budget' && U.budSub === 'goals');
  $('mnav').style.visibility = showNav ? 'visible' : 'hidden';
  $('mnav').style.display = showNav ? '' : 'none'; /* hidden nav gives its room to the title */
  $('period').textContent = isYearly() ? U.y : MS(U.m) + ' ' + U.y;
  $('fab').style.display =
    U.tab === 'tx' || (U.tab === 'accounts' && !U.acctView) || (U.tab === 'loans' && !U.loanView) ? 'block' : 'none';
  $('fab').title = U.tab === 'loans' ? T('addLoan') : T('addTx');
  $('subtabs').innerHTML = '';
  $('summary').innerHTML = '';
  $('summary').style.display = 'none';
  const nav = navKey();
  const dir = navDir(LASTNAV, nav);
  const prevInd = LASTNAV && LASTNAV.tab === nav.tab && LASTNAV.view === nav.view ? LASTIND : null;
  ({
    tx: renderTx,
    stats: renderStats,
    accounts: renderAccounts,
    loans: renderLoans,
    budget: renderBudget,
    more: renderMore
  })[U.tab]();
  const mn = $('main');
  mn.classList.remove('anim-up', 'anim-f', 'anim-b');
  if (dir) {
    void mn.offsetWidth;
    mn.classList.add('anim-' + dir);
  }
  $('subtabs')
    .querySelectorAll('button')
    .forEach(b => {
      if (b.querySelector('.si')) return;
      const k =
        b.dataset.sub || b.dataset.ssub || b.dataset.bsub || b.dataset.asub || b.dataset.lfilter || b.dataset.lsub;
      const ic = SUBI[k];
      if (ic) {
        b.title = b.textContent.trim();
        b.setAttribute('aria-label', b.title);
        b.innerHTML = `<span class="si">${ic}</span><span class="sl">${b.innerHTML}</span>`;
      }
    });
  mn.classList.toggle(
    'cols',
    U.search === null &&
      ((U.tab === 'tx' && U.sub === 'today') ||
        (U.tab === 'accounts' && !U.acctView) ||
        (U.tab === 'loans' && !U.loanView) ||
        (U.tab === 'budget' && U.budSub === 'budget'))
  );
  OPEN = null;
  if (U.selKind) {
    selPaint();
    selBar();
  }
  gestHint();
  LASTNAV = nav;
  placePill();
  placeInd(prevInd);
  animateCounts();
  if (U._flash)
    setTimeout(() => {
      U._flash = null;
    }, 50);
}
let LASTNAV = null,
  LASTIND = null;
const SUBI = {
  daily: '📋',
  calendar: '🗓️',
  weekly: '📆',
  monthly: '🗃️',
  notes: '📝',
  cats: '🍩',
  report: '📑',
  forecast: '🔮',
  insights: '💡',
  compare: '📈',
  prices: '🛒',
  smart: '🧺',
  budget: '🎯',
  goals: '🏁',
  active: '⏳',
  closed: '✅',
  schedule: '🗓️',
  payments: '💳',
  balanceChart: '📈',
  overview: '📊',
  accounts: '💰',
  assets: '💎',
  khums: '🕌',
  env: '✉️',
  bills: '🧾'
};
/* ================= Extension points =================
   Newer features add to older screens here, instead of wrapping their functions.
   - hook(name, fn): register. The screen calls the hook at one fixed, named place (see ARCHITECTURE.md).
   - runHooks(name, ...args): call every fn; a failing one is reported but the screen still draws.
   - hookHTML(name, ...args): the same, joining the HTML strings the fns return.
   - addSubView(tab, view, beforeId): a sub-tab for an older tab: {id, label (i18n key), render()}. */
const HOOKS = {};
function hook(name, fn) {
  (HOOKS[name] = HOOKS[name] || []).push(fn);
}
function runHooks(name, ...args) {
  for (const fn of HOOKS[name] || [])
    try {
      fn(...args);
    } catch (e) {
      setTimeout(() => {
        throw e;
      });
    }
}
function hookHTML(name, ...args) {
  let h = '';
  for (const fn of HOOKS[name] || [])
    try {
      h += fn(...args) || '';
    } catch (e) {
      setTimeout(() => {
        throw e;
      });
    }
  return h;
}
const sv = (...l) => l.map(([id, label]) => ({id, label: label || id}));
const SUBVIEWS = {
  tx: sv(['today'], ['daily'], ['calendar'], ['weekly'], ['monthly'], ['notes']),
  stats: sv(
    ['cats', 'sCats'],
    ['insights', 'sInsights'],
    ['compare', 'sCmp'],
    ['smart', 'sSmart'],
    ['prices', 'sPrices'],
    ['report', 'sReport'],
    ['forecast', 'sForecast']
  ),
  loans: sv(['active'], ['closed']),
  loan: sv(['schedule'], ['payments'], ['balanceChart']),
  accounts: [{id: 'accounts', label: 'acSubA'}],
  budget: [
    {id: 'budget', label: 'bBudget'},
    {id: 'goals', label: 'bGoals', render: () => renderGoals()}
  ]
};
function addSubView(tab, view, beforeId) {
  const l = SUBVIEWS[tab],
    i = beforeId ? l.findIndex(x => x.id === beforeId) : -1;
  if (i < 0) l.push(view);
  else l.splice(i, 0, view);
}
/* the user can rename and reorder sub-tabs: S.settings.subCfg[tab] = {order: [ids], names: {id: text}} */
const subCfg = tab => ((S.settings.subCfg = S.settings.subCfg || {})[tab] = S.settings.subCfg[tab] || {});
function subOrder(tab) {
  const o = subCfg(tab).order || [];
  const at = id => (o.indexOf(id) < 0 ? 99 + SUBVIEWS[tab].findIndex(v => v.id === id) : o.indexOf(id));
  return SUBVIEWS[tab].slice().sort((a, b) => at(a.id) - at(b.id));
}
const subLabel = (tab, v) => (subCfg(tab).names || {})[v.id] || T(v.label);
const subFirst = tab => subOrder(tab)[0].id;
function subBarHTML(tab, cur, attr) {
  return subOrder(tab)
    .map(v => `<button class="${cur === v.id ? 'on' : ''}" data-${attr}="${v.id}">${esc(subLabel(tab, v))}</button>`)
    .join('');
}
const subViewOf = (tab, cur) => SUBVIEWS[tab].find(v => v.id === cur && v.render);
/* sub-tab ids in the order the user chose (swipe direction follows it) */
const subIds = tab => subOrder(tab).map(v => v.id);
const SUBS = {
  get tx() {
    return subIds('tx');
  },
  get stats() {
    return subIds('stats');
  },
  get budget() {
    return subIds('budget');
  },
  get lsub() {
    return subIds('loan');
  },
  get lf() {
    return subIds('loans');
  }
};
function navKey() {
  const t = U.tab;
  let sub = '',
    si = 0;
  if (U.search !== null) sub = 'search';
  else if (t === 'tx') {
    sub = U.sub;
    si = SUBS.tx.indexOf(sub);
  } else if (t === 'stats') {
    sub = U.statSub;
    si = SUBS.stats.indexOf(sub);
  } else if (t === 'budget') {
    sub = U.budSub;
    si = SUBS.budget.indexOf(sub);
  } else if (t === 'loans') {
    sub = U.loanView ? U.loanSub : U.loanFilter;
    si = U.loanView ? SUBS.lsub.indexOf(sub) : SUBS.lf.indexOf(sub);
  }
  return {
    tab: t,
    ti: tabsOrd().findIndex(x => x[0] === t),
    sub,
    si,
    view: U.acctView || U.loanView || (t === 'more' ? U.moreSec || '' : ''),
    per: U.y * 12 + U.m
  };
}
function navDir(a, b) {
  if (!a) return 'up';
  if (a.tab !== b.tab) return b.ti > a.ti ? 'f' : 'b';
  if (a.view !== b.view) return b.view ? 'up' : 'b';
  if (a.sub !== b.sub) return b.si > a.si ? 'f' : 'b';
  if (a.per !== b.per) return b.per > a.per ? 'f' : 'b';
  return '';
}
function placePill() {
  const on = $('tabs').querySelector('button.on'),
    pill = $('tabs').querySelector('.pill');
  if (!on || !pill) return;
  pill.style.left = on.offsetLeft + 'px';
  pill.style.width = on.offsetWidth + 'px';
  pill.style.top = on.offsetTop + 'px';
  pill.style.height = on.offsetHeight + 'px';
  pill.style.bottom = 'auto';
}
setTimeout(() => {
  try {
    placePill();
  } catch (e) {}
}, 400);
function placeInd(prev) {
  const st = $('subtabs');
  const on = st.querySelector('button.on');
  LASTIND = null;
  if (!on) return;
  const ind = document.createElement('i');
  ind.className = 'ind';
  st.appendChild(ind);
  const to = {l: on.offsetLeft, w: on.offsetWidth};
  LASTIND = to;
  if (prev) {
    ind.style.transition = 'none';
    ind.style.left = prev.l + 'px';
    ind.style.width = prev.w + 'px';
    void ind.offsetWidth;
    ind.style.transition = '';
  }
  ind.style.left = to.l + 'px';
  ind.style.width = to.w + 'px';
}
window.addEventListener('resize', () => {
  if (S && (S.settings.uiSize || 'auto') === 'auto') applyTheme();
  placePill();
  const st = $('subtabs'),
    on = st.querySelector('button.on'),
    ind = st.querySelector('.ind');
  if (on && ind) {
    ind.style.left = on.offsetLeft + 'px';
    ind.style.width = on.offsetWidth + 'px';
  }
});
/* tap ripple */
document.addEventListener(
  'pointerdown',
  e => {
    const el =
      e.target.closest &&
      e.target.closest(
        '.btn,.chip,.txrow,.list .li.click,nav.tabs button,.seg button,.subtabs button,.iconbtn,.qab,.tile'
      );
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect(),
      z = parseFloat(document.documentElement.style.zoom) || 1;
    const d = (Math.max(r.width, r.height) * 2.2) / z;
    const sp = document.createElement('span');
    sp.className = 'rip';
    haptic('tick');
    sp.style.width = sp.style.height = d + 'px';
    sp.style.left = (e.clientX - r.left) / z - d / 2 + 'px';
    sp.style.top = (e.clientY - r.top) / z - d / 2 + 'px';
    el.appendChild(sp);
    setTimeout(() => sp.remove(), 600);
  },
  {passive: true}
);
/* haptics */
let HAPT = 0;
function haptic(k) {
  try {
    if (S && S.settings.haptics === false) return;
    const n = Date.now();
    if (n - HAPT < 70) return;
    HAPT = n;
    if (window.AndroidBridge && AndroidBridge.haptic) {
      AndroidBridge.haptic(k || 'light');
      return;
    }
    if (navigator.vibrate) {
      navigator.vibrate(k === 'heavy' ? [14, 50, 14] : k === 'success' ? 20 : 8);
      return;
    }
    if (IOSW) iosTick();
  } catch (e) {}
}
/* iPhone (Safari / home-screen app): no vibrate API, but iOS 18+ gives a system haptic tick when a switch control toggles */
const IOSW =
  !window.AndroidBridge &&
  (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
let IOSL = null;
function iosTick() {
  if (!IOSL) {
    IOSL = document.createElement('label');
    IOSL.id = 'iosH';
    IOSL.setAttribute('aria-hidden', 'true');
    IOSL.style.cssText =
      'position:fixed;left:-50px;top:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none';
    IOSL.innerHTML = '<input type="checkbox" switch tabindex="-1">';
    document.body.appendChild(IOSL);
  }
  const ua = navigator.userActivation;
  if (ua && !ua.isActive) {
    IOSP = Date.now();
    return;
  }
  IOSP = 0;
  IOSL.click();
}
let IOSP = 0;
['pointerup', 'touchend'].forEach(ev =>
  document.addEventListener(
    ev,
    () => {
      if (IOSP && Date.now() - IOSP < 700) {
        IOSP = 0;
        try {
          IOSL.click();
        } catch (e) {}
      }
    },
    {capture: true, passive: true}
  )
);
window.addEventListener(
  'click',
  e => {
    if (e.target && e.target.closest && e.target.closest('#iosH')) e.stopPropagation();
  },
  true
);
/* hide the + button while scrolling down */
let lastY = 0;
window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY;
    const f = $('fab');
    if (y > lastY + 8 && y > 120) f.classList.add('hide');
    else if (y < lastY - 8 || y < 60) f.classList.remove('hide');
    lastY = y;
  },
  {passive: true}
);
let EXPL = {list: [], range: null, acc: null};
function explain(kind) {
  const rowH = (
    o,
    max,
    total,
    i
  ) => `<div class="xrow" ${o.attr || ''} style="animation-delay:${Math.min(i, 12) * 0.03}s"><div class="ic" style="${o.bg || ''}">${o.icon || '•'}</div><div class="grow" style="min-width:0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${o.name}</b><b class="${o.v < 0 ? 'exp' : 'inc'}" style="white-space:nowrap">${fmt(o.v)}</b></div>
    <div class="bar"><i style="width:${max ? (Math.abs(o.v) / max) * 100 : 0}%;background:${o.col || 'var(--accent)'};animation-delay:${Math.min(i, 12) * 0.03 + 0.1}s"></i></div><div class="muted" style="display:flex;justify-content:space-between;margin-top:2px"><span>${o.sub || ''}</span><span>${total ? ((Math.abs(o.v) / Math.abs(total)) * 100).toFixed(1) + '%' : ''}</span></div></div></div>`;
  let title = '',
    total = 0,
    body = '',
    cls = '';
  if (kind === 'nw' || kind === 'assets' || kind === 'liab' || kind.startsWith('grp:')) {
    const gid = kind.startsWith('grp:') ? kind.slice(4) : null;
    const sc = typeof accScope === 'function' ? accScope() : null;
    let accs = S.accounts
      .filter(a => (!gid || a.groupId === gid) && (!sc || sc(a)))
      .map(a => ({a, v: balance(a.id, typeof cashEnd === 'function' ? cashEnd() : null, MAIN())}));
    const ex = accs.filter(x => isExcl(x.a) && Math.abs(x.v) > 0.005);
    let inc = accs.filter(x => !isExcl(x.a));
    if (gid && !inc.length) inc = accs;
    if (kind === 'assets') inc = inc.filter(x => x.v > 0);
    if (kind === 'liab') inc = inc.filter(x => x.v < 0);
    inc = inc.filter(x => Math.abs(x.v) > 0.005);
    total = inc.reduce((s, x) => s + x.v, 0);
    const max = Math.max(0, ...inc.map(x => Math.abs(x.v)));
    title = gid ? `${grp(gid).icon} ${esc(nm(grp(gid)))}` : T(kind === 'nw' ? 'netWorth' : kind);
    let i = 0;
    for (const g of S.groups) {
      const l = inc.filter(x => x.a.groupId === g.id).sort((x, y) => Math.abs(y.v) - Math.abs(x.v));
      if (!l.length) continue;
      if (!gid)
        body += `<div class="xgrp"><span>${g.icon} ${esc(nm(g))}</span><span>${fmt(l.reduce((s, x) => s + x.v, 0))}</span></div>`;
      body += l
        .map(x =>
          rowH(
            {
              name: esc(nm(x.a)),
              v: x.v,
              icon: x.a.loanId ? '🤝' : g.icon,
              sub: curBreak(x.a.id).replace(/<\/?div[^>]*>/g, ''),
              col: x.v < 0 ? 'var(--exp)' : 'var(--inc)',
              attr: `data-acct="${x.a.id}"`,
              bg: chipBg(x.v < 0 ? 'var(--exp)' : 'var(--inc)')
            },
            max,
            total,
            i++
          )
        )
        .join('');
    }
    if (!gid && kind === 'nw') {
      const as = inc.filter(x => x.v > 0).reduce((s, x) => s + x.v, 0),
        li = -inc.filter(x => x.v < 0).reduce((s, x) => s + x.v, 0);
      if (as + li > 0)
        cls = `<div class="xsplit"><i style="width:${(as / (as + li)) * 100}%;background:var(--inc)"></i><i style="width:${(li / (as + li)) * 100}%;background:var(--exp);animation-delay:.15s"></i></div><div class="muted" style="display:flex;justify-content:space-between"><span>${T('assets')} ${fmt(as)}</span><span>${T('liab')} ${fmt(-li)}</span></div>`;
    }
    if (ex.length && !(gid && inc === accs))
      body +=
        `<div class="xgrp" style="padding-top:16px"><span>${T('xNot')}</span></div>` +
        ex
          .map(
            x =>
              `<div class="xrow faded" data-acct="${x.a.id}"><div class="grow">${esc(nm(x.a))}</div><b class="${x.v < 0 ? 'exp' : 'inc'}">${fmt(x.v)}</b></div>`
          )
          .join('');
    body = `<div class="muted">${T('xAcc', inc.length)} · ${T('xTap')}</div>${cls}${body || `<div class="empty">${T('xNone')}</div>`}`;
  } else {
    const A = EXPL.acc;
    let L0 = EXPL.list || [];
    const pick = ty => {
      const m = {};
      for (const t of L0) {
        const c = txCur(t);
        let key, o;
        if (ty === 'inc' && t.type === 'inc' && (!A || t.accountId === A)) {
          key = 'c' + t.catId;
          o = {type: 'inc', id: t.catId, v: conv(t.amount, c)};
        } else if (ty === 'exp' && t.type === 'exp' && (!A || t.accountId === A)) {
          key = 'c' + t.catId;
          o = {type: 'exp', id: t.catId, v: conv(t.amount, c)};
        } else if (ty === 'exp' && !A && t.type === 'tr' && t.fee) {
          key = 'fee';
          o = {fee: 1, v: conv(t.fee, c)};
        } else if (A && t.type === 'tr' && ty === 'inc' && t.toAccountId === A) {
          key = 'ti' + t.accountId;
          o = {tr: t.accountId, dir: 'in', v: conv(txToAmt(t), txToCur(t))};
        } else if (A && t.type === 'tr' && ty === 'exp' && t.accountId === A) {
          key = 'to' + (t.assetId ? 'as' : t.toAccountId);
          o = {tr: t.assetId ? 'as:' + t.assetId : t.toAccountId, dir: 'out', v: conv(t.amount + (t.fee || 0), c)};
        }
        if (!key) continue;
        if (!m[key]) m[key] = Object.assign({}, o, {v: 0, n: 0});
        m[key].v += o.v;
        m[key].n++;
      }
      return Object.values(m)
        .sort((x, y) => y.v - x.v)
        .map(o => {
          if (o.fee)
            return {
              name: T('trFees'),
              icon: '💱',
              v: o.v,
              sub: T('xTx', o.n),
              bg: chipBg('var(--sOther)'),
              col: 'var(--sOther)'
            };
          if (o.tr) {
            const ac = acc(o.tr);
            return {
              name: esc(
                T(
                  o.dir === 'in' ? 'xTrIn' : 'xTrOut',
                  ac ? nm(ac) : String(o.tr).startsWith('as:') ? '💎 ' + T('nwAss') : '?'
                )
              ),
              icon: '💱',
              v: o.v,
              sub: T('xTx', o.n),
              bg: chipBg('var(--sOther)'),
              col: 'var(--sOther)',
              attr: ac ? `data-acct="${ac.id}"` : ''
            };
          }
          const c = cat(o.type, o.id);
          const col = catColor(o.type, o.id);
          return {
            name: esc(c ? nm(c) : T('uncat')),
            icon: c?.icon || '❓',
            v: o.v,
            sub: T('xTx', o.n),
            bg: chipBg(col),
            col,
            attr: `data-xcat="${o.type}|${o.id}"`
          };
        });
    };
    const k = kind === 'ain' ? 'inc' : kind === 'aout' ? 'exp' : kind;
    const sec = ty => {
      const rows = pick(ty);
      const tot = rows.reduce((s, r) => s + r.v, 0);
      const max = Math.max(0, ...rows.map(r => r.v));
      return {tot, html: rows.map((r, i) => rowH(r, max, tot, i)).join('')};
    };
    if (k === 'net') {
      const a = sec('inc'),
        b = sec('exp');
      total = a.tot - b.tot;
      title = T('net');
      body = `<div class="muted">${T('xNetEq')}</div>${a.tot + b.tot > 0 ? `<div class="xsplit"><i style="width:${(a.tot / (a.tot + b.tot)) * 100}%;background:var(--inc)"></i><i style="width:${(b.tot / (a.tot + b.tot)) * 100}%;background:var(--exp);animation-delay:.15s"></i></div>` : ''}
        <div class="xgrp"><span>↓ ${T('income')}</span><span class="inc">${fmt(a.tot)}</span></div>${a.html || `<div class="muted">${T('xNone')}</div>`}<div class="xgrp"><span>↑ ${T('expenses')}</span><span class="exp">${fmt(b.tot)}</span></div>${b.html || `<div class="muted">${T('xNone')}</div>`}`;
    } else {
      const a = sec(k);
      total = k === 'exp' ? a.tot : a.tot;
      title = kind === 'ain' ? T('inn') : kind === 'aout' ? T('out') : T(k === 'inc' ? 'income' : 'expenses');
      body = `<div class="muted">${T('xTap')}</div>${a.html || `<div class="empty">${T('xNone')}</div>`}`;
    }
    if (EXPL.range)
      title += ` <span class="muted" style="font-weight:500">${fdate(EXPL.range[0])} – ${fdate(EXPL.range[1])}</span>`;
  }
  openModal(
    `<h2><span>${title}</span><button class="iconbtn" data-close>✕</button></h2><div class="muted" style="font-weight:600">${T('xFrom')}</div><div style="font-size:26px;font-weight:700;margin:2px 0 6px;letter-spacing:-.5px" class="${total < 0 ? 'exp' : ''}" data-count="${total}">${fmt(total)}</div>${body}`
  );
  runHooks('explain:after', kind, $('modal'));
  animateCounts();
}
function setSummary(t, extra, list, range) {
  if (list) EXPL = {list, range: range || null, acc: null};
  $('summary').style.display = 'grid';
  $('summary').innerHTML =
    `<div ${list ? 'data-explain="inc"' : ''} title="${T('income')}"><span class="w">${T('income')}</span><b class="inc">${fmt(t.inc)}</b></div><div ${list ? 'data-explain="exp"' : ''} title="${T('expenses')}"><span class="w">${T('expenses')}</span><b class="exp">${fmt(t.exp)}</b></div><div ${list ? 'data-explain="net"' : ''} title="${esc(String(extra || T('total')))}"><span class="w">${extra || T('total')}</span><b>${fmt(t.net)}</b></div>`;
}
function animateCounts() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const v = +el.dataset.count;
    const cu = el.dataset.cur;
    const t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / 450);
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(k < 1 ? v * e : v, cu);
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
