/* ================= Helpers ================= */
const acc = id => S.accounts.find(a => a.id === id);
const grp = id => S.groups.find(g => g.id === id);
const cat = (type, id) => (S.categories[type] || []).find(c => c.id === id);
const loanById = id => S.loans.find(l => l.id === id);
function numStr(n, dec) {
  return Math.abs(n).toLocaleString('en-US', {minimumFractionDigits: dec, maximumFractionDigits: dec});
}
const CUR_CODES =
  'IQD USD EUR AED AFN ALL AMD ANG AOA ARS AUD AWG AZN BAM BBD BDT BGN BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IRR ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX UYU UZS VES VND VUV WST XAF XCD XOF XPF YER ZAR ZMW ZWL'.split(
    ' '
  );
const CUR = {};
for (const c of CUR_CODES) {
  let dec = 2,
    sym = c;
  try {
    dec = new Intl.NumberFormat('en', {style: 'currency', currency: c}).resolvedOptions().maximumFractionDigits;
  } catch (e) {}
  try {
    const p = new Intl.NumberFormat('en', {style: 'currency', currency: c, currencyDisplay: 'narrowSymbol'})
      .formatToParts(1)
      .find(x => x.type === 'currency');
    if (p && p.value.length <= 2 && !/[A-Za-z]/.test(p.value)) sym = p.value;
  } catch (e) {}
  CUR[c] = {dec, sym};
}
CUR.IQD = {dec: 0, sym: {en: 'IQD', ar: 'د.ع'}};
CUR.USD.sym = '$';
CUR.EUR.sym = '€';
const CURS = CUR_CODES;
const POP_CURS = ['IQD', 'USD', 'EUR'];
const _cn = {};
function curName(c) {
  const k = L() + c;
  if (_cn[k]) return _cn[k];
  let n = c;
  try {
    n = new Intl.DisplayNames([L()], {type: 'currency'}).of(c);
  } catch (e) {}
  return (_cn[k] = n);
}
function curOpts(sel) {
  const o = c => `<option value="${c}" ${c === sel ? 'selected' : ''}>${c} — ${esc(curName(c))}</option>`;
  return `<optgroup label="${T('popularCur')}">${POP_CURS.map(o).join('')}</optgroup><optgroup label="${T('allCur')}">${CUR_CODES.filter(
    c => !POP_CURS.includes(c)
  )
    .map(o)
    .join('')}</optgroup>`;
}
function ensureRate(c) {
  if (!c || c === 'IQD' || +S.settings.rates[c] > 0) return true;
  const v = calc(prompt(T('askRate', c, curName(c))));
  if (v > 0) {
    S.settings.rates[c] = v;
    save();
    return true;
  }
  toast(T('rateNeeded'));
  return false;
}
function usedCurs() {
  const u = new Set(['USD', 'EUR']);
  S.accounts.forEach(a => {
    u.add(a.cur);
    Object.keys(a.inits || {}).forEach(c => u.add(c));
  });
  S.tx.forEach(t => {
    if (t.cur) u.add(t.cur);
    if (t.toCur) u.add(t.toCur);
  });
  S.loans.forEach(l => u.add(l.cur));
  S.goals.forEach(g => u.add(g.cur));
  Object.keys(S.settings.rates).forEach(c => u.add(c));
  u.delete('IQD');
  u.delete(undefined);
  return [...u];
}
const MAIN = () => S.settings.main || 'IQD';
const decOf = c => (CUR[c] ? CUR[c].dec : 2);
const curSym = c => {
  const x = CUR[c] ? CUR[c].sym : c;
  return typeof x === 'object' ? x[L()] : x;
};
const rateOf = c => (c === 'IQD' ? 1 : +S.settings.rates[c] || 1); // IQD per 1 unit
const conv = (a, from, to) => {
  from = from || MAIN();
  to = to || MAIN();
  return from === to ? a : (a * rateOf(from)) / rateOf(to);
};
const accCur = id => {
  const a = acc(id);
  return (a && a.cur) || MAIN();
};
const txCur = t => t.cur || accCur(t.accountId);
const txToCur = t => t.toCur || (t.toAmount != null ? accCur(t.toAccountId) : txCur(t));
const txToAmt = t =>
  txToCur(t) !== txCur(t) ? (t.toAmount != null ? t.toAmount : conv(t.amount, txCur(t), txToCur(t))) : t.amount;
function stampCur() {
  for (const t of S.tx) {
    if (!t.cur) t.cur = accCur(t.accountId);
    if (t.type === 'tr' && !t.toCur && t.toAmount != null) t.toCur = accCur(t.toAccountId);
  }
}
const rnd = (v, c) => {
  const k = Math.pow(10, decOf(c || MAIN()));
  return Math.round(v * k) / k;
};
function fmt(n, cur) {
  cur = cur || MAIN();
  const dec = decOf(cur);
  n = Math.round(n * 1e6) / 1e6;
  let t = numStr(n, dec);
  const sy = curSym(cur);
  const word = /^[A-Za-z\u0600-\u06FF.]+$/.test(sy);
  t = word ? (S.settings.symbolAfter ? t + ' ' + sy : sy + ' ' + t) : sy + t;
  if (n < 0 && Math.abs(n) >= Math.pow(10, -dec) / 2) t = '-' + t;
  return '\u2066' + t + '\u2069';
}
function compact(n) {
  const c = MAIN();
  const p = c === 'IQD' ? '' : curSym(c);
  return (
    p +
    (n >= 1e6
      ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M'
      : n >= 1e4
        ? Math.round(n / 1e3) + 'K'
        : numStr(n, c === 'IQD' ? 0 : 0))
  );
}
function balances(id, upTo) {
  const a = acc(id);
  const m = {};
  if (!a) return m;
  const add = (c, v) => {
    m[c] = (m[c] || 0) + v;
  };
  add(a.cur || MAIN(), +a.initial || 0);
  for (const [c, v] of Object.entries(a.inits || {})) add(c, +v || 0);
  for (const t of S.tx) {
    if (upTo && t.date > upTo) continue;
    if (t.type === 'inc' && t.accountId === id) add(txCur(t), t.amount);
    else if (t.type === 'exp' && t.accountId === id) add(txCur(t), -t.amount);
    else if (t.type === 'tr') {
      if (t.accountId === id) add(txCur(t), -(t.amount + (t.fee || 0)));
      if (t.toAccountId === id) add(txToCur(t), txToAmt(t));
    }
  }
  for (const c in m) if (Math.abs(m[c]) < 1e-9 && c !== (a.cur || MAIN())) delete m[c];
  return m;
}
function balance(id, upTo, inCur) {
  const m = balances(id, upTo);
  inCur = inCur || accCur(id);
  let b = 0;
  for (const c in m) b += conv(m[c], c, inCur);
  return b;
}
/* ---- loans between accounts: a transfer with t.iou = money the receiving account owes back ----
   Money sent A → B adds to what B owes A, either as a loan or as paying back what A owed B.
   Counted in the sender's amount, so both sides always match. */
const isIou = t =>
  t.type === 'tr' &&
  !!t.iou &&
  !!t.toAccountId &&
  !String(t.toAccountId).startsWith('as:') &&
  t.toAccountId !== t.accountId;
/* {otherId: value in the main currency} — positive: the other account owes this one; negative: this one owes it */
function iouPairs(id, upTo, skip) {
  const m = {};
  for (const t of S.tx) {
    if (!isIou(t) || (upTo && t.date > upTo) || t.id === skip) continue;
    const v = conv(t.amount, txCur(t));
    if (t.accountId === id) m[t.toAccountId] = (m[t.toAccountId] || 0) + v;
    else if (t.toAccountId === id) m[t.accountId] = (m[t.accountId] || 0) - v;
  }
  for (const k in m) if (Math.abs(m[k]) < 0.005) delete m[k];
  return m;
}
function iouSum(id, upTo) {
  let lent = 0,
    borrowed = 0;
  for (const v of Object.values(iouPairs(id, upTo))) v > 0 ? (lent += v) : (borrowed -= v);
  return {lent, borrowed, net: lent - borrowed};
}
/* an account's total money: the cash in it + what other accounts owe it − what it owes them (main currency) */
const accTotal = (id, upTo) => balance(id, upTo, MAIN()) + iouSum(id, upTo).net;
const isExcl = a => !!(a && a.hidden && !a.loanId);
function curBreak(id) {
  const m = balances(id);
  const ks = Object.keys(m).filter(c => Math.abs(m[c]) >= Math.pow(10, -decOf(c)) / 2);
  if (!ks.length || (ks.length === 1 && ks[0] === MAIN())) return '';
  const a = acc(id);
  ks.sort((x, y) => (x === a.cur ? -1 : y === a.cur ? 1 : POP_CURS.indexOf(y) - POP_CURS.indexOf(x)));
  return `<div class="curbrk">${ks.map(c => fmt(m[c], c)).join(' · ')}</div>`;
}
function monthRange(y, m) {
  const sd = S.settings.monthStart || 1;
  return [ymd(new Date(y, m, sd)), ymd(new Date(y, m + 1, sd - 1))];
}
function txIn(a, b) {
  return S.tx.filter(t => t.date >= a && t.date <= b);
}
function totals(list) {
  let inc = 0,
    exp = 0;
  for (const t of list) {
    const c = txCur(t);
    if (t.type === 'inc') inc += conv(t.amount, c);
    else if (t.type === 'exp') exp += conv(t.amount, c);
    else if (t.type === 'tr' && t.fee) exp += conv(t.fee, c);
  }
  return {inc, exp, net: inc - exp};
}
function toast(m) {
  const t = $('toast');
  t.textContent = m;
  t.style.display = 'block';
  t.classList.remove('show');
  void t.offsetWidth;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.style.display = 'none'), 2400);
}
function undoable(fn, msg) {
  const snap = JSON.stringify(S);
  fn();
  save();
  render();
  haptic('heavy');
  const t = $('toast');
  t.innerHTML = `${esc(msg || T('deleted'))}<button id="undoBtn">↶ ${T('undo')}</button>`;
  t.style.display = 'block';
  clearTimeout(toast._t);
  $('undoBtn').onclick = () => {
    S = JSON.parse(snap);
    save();
    render();
    t.style.display = 'none';
    toast('↶ ' + T('undo'));
  };
  toast._t = setTimeout(() => (t.style.display = 'none'), 6000);
}
function sortTx(l) {
  return l.slice().sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0));
}
const SER = ['--s1', '--s2', '--s3', '--s4', '--s5', '--s6', '--s7', '--s8'];
const catColor = (type, id) => {
  const i = (S.categories[type] || []).findIndex(c => c.id === id);
  return `var(${SER[(i < 0 ? 0 : i) % 8]})`;
};
const chipBg = col => `background:color-mix(in srgb,${col} 16%,transparent)`;
const accOpts = (sel, excludeLoans) =>
  S.groups
    .map(g => {
      const l = S.accounts.filter(a => a.groupId === g.id && !(excludeLoans && a.loanId));
      return l.length
        ? `<optgroup label="${esc(g.icon + ' ' + nm(g))}">${l.map(a => `<option value="${a.id}" ${a.id === sel ? 'selected' : ''}>${esc(nm(a))}</option>`).join('')}</optgroup>`
        : '';
    })
    .join('');
const firstPlainAcc = () => S.accounts.find(a => !a.loanId)?.id;
const plain = s => String(s).replace(/[⁦⁩]/g, '');

/* ================= Accent themes ================= */
let ACCENTS = {
  blue: ['#257de0', '#1757ac', '#338ced', '#1b64be'],
  emerald: ['#0d9b74', '#08715a', '#14b38a', '#0b8566'],
  violet: ['#6a4ce2', '#4a32b0', '#8a76ec', '#5b41c9'],
  rose: ['#d63a6a', '#a8244f', '#e85a87', '#c23b67'],
  amber: ['#c9731a', '#9a5410', '#e8913a', '#c06e1d'],
  slate: ['#3d5a80', '#293f5c', '#6f8fb8', '#4a6a94']
};
/* item 16: Material You — the phone's accent colours as one more choice (Android 12+) */
try {
  const sc = window.AndroidBridge && AndroidBridge.sysColors && AndroidBridge.sysColors();
  const a = sc ? String(sc).split(',') : [];
  if (a.length === 4 && a.every(x => /^#[0-9a-f]{6}$/i.test(x))) ACCENTS = {you: a, ...ACCENTS};
} catch (e) {}
/* readable colours: an accent is darkened until text in it, and white text on it, reach WCAG AA (4.5:1).
   Light mode: --accent is used for both. Dark mode: --accent stays bright for text on the dark background,
   and --accent-solid is a deeper shade for filled buttons and chips with white text. */
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const relLum = c => {
  const f = x => ((x /= 255) <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
  const [r, g, b] = c.map(f);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const x = relLum(hexRGB(a)),
    y = relLum(hexRGB(b));
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
function readableShade(hex, against) {
  let c = hex;
  for (let k = 1; k > 0.4 && against.some(b => contrast(c, b) < 4.6); k -= 0.01)
    c =
      '#' +
      hexRGB(hex)
        .map(v =>
          Math.round(v * k)
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
  return c;
}
/* dark mode: lighten towards white until text in the accent reads on the dark surfaces */
function brightShade(hex, against) {
  let c = hex;
  for (let k = 0; k < 0.6 && against.some(b => contrast(c, b) < 4.6); k += 0.02)
    c =
      '#' +
      hexRGB(hex)
        .map(v =>
          Math.round(v + (255 - v) * k)
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
  return c;
}
(function () {
  let css = '';
  for (let [k, [l1, l2, d1, d2]] of Object.entries(ACCENTS)) {
    const lt = readableShade(l1, ['#ffffff', '#eef1f6']),
      ds = readableShade(d1, ['#ffffff']);
    d1 = brightShade(d1, ['#191919', '#242527', '#2f3134']);
    css += `:root[data-accent="${k}"]{--accent:${lt};--accent2:${l2};--accent-solid:${lt}}`;
    css += `@media (prefers-color-scheme:dark){:root:where(:not([data-theme="light"]))[data-accent="${k}"]{--accent:${d1};--accent2:${d2};--accent-solid:${ds}}}`;
    css += `:root[data-theme="dark"][data-accent="${k}"]{--accent:${d1};--accent2:${d2};--accent-solid:${ds}}`;
  }
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);
})();
const UIZ = {xs: 0.84, sm: 0.92, md: 1, lg: 1.1, xl: 1.22};
function autoZ() {
  const w = Math.min(innerWidth, innerHeight);
  return w <= 340 ? 0.84 : w <= 375 ? 0.9 : w <= 440 ? 0.92 : w < 640 ? 0.96 : 1.04;
}
function applyTheme() {
  const r = document.documentElement;
  const s = S ? S.settings : {theme: M.theme || 'auto', accent: M.accent || 'blue'};
  if (s.theme === 'auto') r.removeAttribute('data-theme');
  else r.dataset.theme = s.theme;
  r.dataset.accent = s.accent || 'blue';
  const zk = (S ? S.settings.uiSize : M.uiSize) || 'auto';
  const z = zk === 'auto' ? autoZ() : UIZ[zk] || 0.92;
  r.dataset.tlbl = (S ? S.settings.tabLabels : M.tabLabels) || 'active';
  r.style.zoom = z;
  r.style.setProperty('--z', z);
  const mo = S ? S.settings.motion : M.motion;
  r.dataset.motion = mo === false ? 'off' : 'on';
  r.lang = L();
  r.dir = L() === 'ar' ? 'rtl' : 'ltr';
  document.title = T('app');
  const col = getComputedStyle(r).getPropertyValue('--accent').trim();
  document.querySelector('meta[name=theme-color]').content = col;
  if (window.AndroidBridge && AndroidBridge.setBarColor && col)
    try {
      AndroidBridge.setBarColor(col);
    } catch (e) {}
  if (window.AndroidBridge && AndroidBridge.setNavBar)
    try {
      const sf = getComputedStyle(r).getPropertyValue('--surface').trim() || '#ffffff';
      const h = sf.match(/^#([0-9a-f]{6})$/i);
      if (h) {
        const n = parseInt(h[1], 16),
          lum = (((n >> 16) & 255) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000;
        AndroidBridge.setNavBar(sf, lum > 140);
      }
    } catch (e) {}
}

/* ================= Recurring engine ================= */
function addPeriod(ds, freq, n = 1) {
  const d = parseD(ds);
  if (freq === 'daily') d.setDate(d.getDate() + n);
  else if (freq === 'weekly') d.setDate(d.getDate() + 7 * n);
  else if (freq === 'monthly' || freq === 'quarterly') {
    const k = freq === 'quarterly' ? 3 * n : n;
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + k);
    const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
  } else if (freq === 'yearly') d.setFullYear(d.getFullYear() + n);
  return ymd(d);
}
function runRecurring() {
  const today = todayS();
  let made = 0;
  for (const r of S.recurring) {
    if (!r.active) continue;
    let g = 0;
    while (r.next <= today && (!r.end || r.next <= r.end) && g++ < 1000) {
      S.tx.push(Object.assign({}, r.tpl, {id: uid(), date: r.next, recId: r.id, ts: Date.now()}));
      r.next = addPeriod(r.next, r.freq);
      made++;
    }
  }
  if (made) {
    save();
    setTimeout(() => toast(T('recAdded', made)), 400);
  }
}

/* ================= Loans engine ================= */
const PPY = {weekly: 52, monthly: 12, quarterly: 4, yearly: 1};
function loanAutoInst(Ln) {
  const P = +Ln.principal || 0,
    n = Math.max(1, +Ln.term || 1),
    ppy = PPY[Ln.freq || 'monthly'],
    r = (+Ln.rate || 0) / 100 / ppy;
  if (Ln.method === 'amort' && r > 0) return (P * r) / (1 - Math.pow(1 + r, -n));
  if (Ln.method === 'flat') return P / n + (P * (+Ln.rate || 0)) / 100 / ppy;
  return P / n;
}
function loanSchedule(Ln) {
  const P = +Ln.principal || 0,
    n = Math.max(1, +Ln.term || 1),
    ppy = PPY[Ln.freq || 'monthly'],
    r = (+Ln.rate || 0) / 100 / ppy;
  const custom = +Ln.inst > 0;
  const pay = custom ? +Ln.inst : loanAutoInst(Ln);
  const rows = [];
  let bal = P;
  for (let i = 0; i < 600 && bal > 0.005; i++) {
    let int = 0,
      prin;
    if (Ln.method === 'amort') int = bal * r;
    else if (Ln.method === 'flat') int = (P * (+Ln.rate || 0)) / 100 / ppy;
    if (Ln.method === 'flat' && !custom) prin = P / n;
    else prin = pay - int;
    if (prin <= 0) break; // installment too small to ever repay
    if (!custom && i === n - 1) prin = bal;
    prin = Math.min(bal, prin);
    bal = Math.max(0, bal - prin);
    rows.push({n: i + 1, date: addPeriod(Ln.first, Ln.freq || 'monthly', i), pay: prin + int, prin, int, bal});
  }
  return rows;
}
function loanState(Ln) {
  const sign = Ln.kind === 'borrowed' ? -1 : 1;
  const remaining = Math.max(0, sign * balance(Ln.accountId));
  const pays = S.tx.filter(t => t.loanId === Ln.id && t.role === 'pay');
  const ints = S.tx.filter(t => t.loanId === Ln.id && t.role === 'int');
  const payIds = [...new Set(pays.map(t => t.payId || t.id))];
  const paidCount = (+Ln.paidBefore || 0) + payIds.length;
  const intPaid = ints.reduce((s, t) => s + conv(t.amount, txCur(t), Ln.cur || MAIN()), 0);
  const P = +Ln.principal || 0;
  const prinPaid = Math.max(0, P - remaining);
  const pct = P ? Math.min(100, (prinPaid / P) * 100) : 0;
  const sched = loanSchedule(Ln);
  const done = remaining <= 0.005;
  const freq = Ln.freq || 'monthly';
  const next = done
    ? null
    : sched[paidCount]
      ? Object.assign({}, sched[paidCount])
      : {n: paidCount + 1, date: addPeriod(Ln.first, freq, paidCount), pay: remaining, prin: remaining, int: 0};
  if (next && next.prin > remaining) {
    next.pay = next.pay - next.prin + remaining;
    next.prin = remaining;
  }
  const totalInt = sched.reduce((s, r) => s + r.int, 0);
  // projected payoff: simulate from the actual remaining balance with the planned installment
  let payoff = null;
  if (!done) {
    const ppy = PPY[freq],
      r = (+Ln.rate || 0) / 100 / ppy;
    const inst = +Ln.inst > 0 ? +Ln.inst : loanAutoInst(Ln);
    let b = remaining,
      k = 0;
    while (b > 0.005 && k < 600) {
      let int = Ln.method === 'amort' ? b * r : Ln.method === 'flat' ? (P * (+Ln.rate || 0)) / 100 / ppy : 0;
      let pr = Ln.method === 'flat' && !(+Ln.inst > 0) ? P / Math.max(1, +Ln.term) : inst - int;
      if (pr <= 0) break;
      b -= pr;
      k++;
    }
    payoff = addPeriod(next.date, freq, Math.max(0, k - 1));
  }
  let stKey,
    cls,
    days = null;
  if (Ln.closed && !done) {
    stKey = 'stClosed';
    cls = 'st-mute';
  } else if (done) {
    stKey = 'stDone';
    cls = 'st-ok';
  } else {
    days = daysBetween(todayS(), next.date);
    if (days < 0) {
      stKey = 'stOver';
      cls = 'st-crit';
    } else if (days <= 5) {
      stKey = 'stSoon';
      cls = 'st-warn';
    } else {
      stKey = 'stOnTrack';
      cls = 'st-ok';
    }
  }
  return {
    remaining,
    prinPaid,
    pct,
    paidCount,
    intPaid,
    sched,
    next,
    done,
    totalInt,
    payoff,
    status: {label: T(stKey), cls, days},
    payIds,
    sign
  };
}
function loanIntCat(type) {
  let c = S.categories[type].find(x => x.key === 'cLoanInt' || x.sys === 'loanint');
  if (!c) {
    c = {id: uid(), icon: '🏦', key: 'cLoanInt', name: I18N.en.cLoanInt, subs: [], sys: 'loanint'};
    S.categories[type].push(c);
  }
  return c.id;
}
function dueText(st) {
  if (st.days === null) return '';
  return st.days < 0 ? T('daysLate', -st.days) : st.days === 0 ? T('today') : T('inDays', st.days);
}
