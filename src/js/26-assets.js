/* ================= Assets: their own sub-tab under Accounts, detailed records, net worth, prices & rates ================= */
Object.assign(I18N.en, {
  acSubA: 'Accounts',
  acSubS: 'Assets',
  nwAll: 'Total net worth',
  nwAcc: 'Accounts',
  nwAss: 'Assets',
  nwInc: 'incl. assets {0}',
  nwAdd: '+ Add asset',
  nwNone: 'Add gold, cash at home, a house, land, a car or an investment — each one counts in your net worth.',
  asGold: 'Gold',
  asSilver: 'Silver',
  asCash: 'Cash / currency',
  asProp: 'Property',
  asLand: 'Land',
  asCar: 'Car',
  asInv: 'Investment',
  asOther: 'Other',
  asName: 'Name',
  asKind: 'Type',
  asWeight: 'Weight',
  asUnit: 'Unit',
  asKarat: 'Karat',
  asPieces: 'Pieces',
  asForm: 'Form',
  asForms: ['Jewellery', 'Coin', 'Bar'],
  asAmt: 'Amount',
  asCur: 'Currency',
  asCost: 'Purchase cost',
  asBuy: 'Purchase date',
  asVal: 'Current value',
  asValH: 'Leave empty to use the purchase cost',
  asArea: 'Area (m²)',
  asLoc: 'Location / where it is kept',
  asRef: 'Number (deed, plate, serial…)',
  asModel: 'Make & model',
  asYear: 'Year',
  asDep: 'Yearly depreciation %',
  asDepH: 'Used when no current value is set',
  asUnits: 'Units / shares',
  asUPrice: 'Price per unit',
  asRent: 'Monthly income (rent, profit)',
  asNotes: 'Notes',
  asExcl: 'Leave out of net worth',
  asSave: 'Save',
  asDel: 'Delete asset',
  asDelQ: 'Delete this asset?',
  asEdit: 'Edit',
  asUpd: 'Update value',
  asSell: 'Sold',
  asSellQ: 'Sale amount',
  asSellAcc: 'Put the money in',
  asSellNone: 'Nowhere (just record)',
  asSold: 'Sold',
  asSoldOn: 'Sold {0} for {1}',
  asGain: 'Gain',
  asLoss: 'Loss',
  asHeld: 'Held {0}',
  asYrs: '{0} y',
  asMos: '{0} mo',
  asPerG: '{0} / g',
  asHist: 'Value history',
  asNoPrice: 'Set the {0} price to value this',
  asTot: 'Assets total',
  asCostT: 'Total cost',
  asGL: 'Gain / loss',
  asCount: '{0} assets',
  asRentY: 'Income {0} / month',
  asDetails: 'Details',
  asSaleInc: 'Sale of {0}',
  rtT: 'Prices & exchange rates',
  rtUsd: 'US dollar',
  rtEur: 'Euro',
  rtGold: 'Gold 21k',
  rtSilver: 'Silver',
  rtAuto: 'Auto',
  rtMan: 'Manual',
  rtUpd: 'Update now',
  rtLast: 'Updated {0}',
  rtNever: 'Not updated yet',
  rtFail: 'Could not update — check the internet. Your last prices are kept.',
  rtOk: 'Prices updated',
  rtMode: 'How to set it',
  rtAutoH:
    'Updates by itself (needs internet). Free sources give the global / official rate — the Baghdad exchange (البورصة) is often higher, so you can add the difference.',
  rtAdj: 'Add / subtract %',
  rtVal: 'Price',
  rtPer: 'per',
  rtNet: 'Turn on internet once, then prices update by themselves every few hours.',
  rtWhich:
    'Source: open.er-api.com (currencies), gold-api.com (gold, silver). Only the price is downloaded — nothing about you is sent.',
  rtPerUsd: 'IQD for 1 USD',
  rtPerEur: 'IQD for 1 EUR',
  asOwn: 'Belongs to (account)',
  asOwnNone: '— Not linked',
  asOwnT: 'Assets of this account',
  asBuyTr: '💎 Buy a new asset…',
  asTrG: 'Assets',
  asFund: 'Paid {0} from {1}',
  asFundT: 'Bought: {0}',
  asDelGone: '(deleted asset)',
  axTot: 'How your assets add up',
  axCost: 'What you paid',
  axGL: 'Gain / loss, asset by asset',
  axShare: '{0} of the total',
  axNoCost: 'No purchase cost entered — not counted in gain / loss',
  axExcl: 'Left out of net worth',
  axHow: 'How it’s valued',
  axEnt: 'current value you entered',
  axSame: '= purchase cost (no current value entered)',
  axDep: 'cost × (1 − {0}%) ^ {1} years',
  axRet: '{0} a year on average',
  axBest: 'Best',
  axWorst: 'Weakest',
  axTap: 'Tap an asset for its details',
  axGains: 'Gains',
  axLosses: 'Losses',
  axNet: 'Net',
  axMix: 'By type'
});
Object.assign(I18N.ar, {
  acSubA: 'الحسابات',
  acSubS: 'الأصول',
  nwAll: 'صافي الثروة الكلي',
  nwAcc: 'الحسابات',
  nwAss: 'الأصول',
  nwInc: 'مع الأصول {0}',
  nwAdd: '+ إضافة أصل',
  nwNone: 'أضف الذهب أو النقد في البيت أو البيت أو الأرض أو السيارة أو الاستثمار — كل أصل يُحسب ضمن ثروتك.',
  asGold: 'ذهب',
  asSilver: 'فضة',
  asCash: 'نقد / عملة',
  asProp: 'عقار',
  asLand: 'أرض',
  asCar: 'سيارة',
  asInv: 'استثمار',
  asOther: 'أخرى',
  asName: 'الاسم',
  asKind: 'النوع',
  asWeight: 'الوزن',
  asUnit: 'الوحدة',
  asKarat: 'العيار',
  asPieces: 'عدد القطع',
  asForm: 'الشكل',
  asForms: ['مصوغات', 'ليرة / عملة', 'سبيكة'],
  asAmt: 'المبلغ',
  asCur: 'العملة',
  asCost: 'سعر الشراء',
  asBuy: 'تاريخ الشراء',
  asVal: 'القيمة الحالية',
  asValH: 'اتركها فارغة ليُستخدم سعر الشراء',
  asArea: 'المساحة (م²)',
  asLoc: 'الموقع / مكان الحفظ',
  asRef: 'الرقم (السند، اللوحة، التسلسل…)',
  asModel: 'الشركة والموديل',
  asYear: 'سنة الصنع',
  asDep: 'نسبة الاستهلاك السنوي %',
  asDepH: 'تُستخدم عند عدم إدخال قيمة حالية',
  asUnits: 'الوحدات / الأسهم',
  asUPrice: 'سعر الوحدة',
  asRent: 'الدخل الشهري (إيجار، أرباح)',
  asNotes: 'ملاحظات',
  asExcl: 'لا تحسبه ضمن الثروة',
  asSave: 'حفظ',
  asDel: 'حذف الأصل',
  asDelQ: 'حذف هذا الأصل؟',
  asEdit: 'تعديل',
  asUpd: 'تحديث القيمة',
  asSell: 'بيع',
  asSellQ: 'مبلغ البيع',
  asSellAcc: 'أضف المبلغ إلى',
  asSellNone: 'لا شيء (تسجيل فقط)',
  asSold: 'مُباعة',
  asSoldOn: 'بيعت في {0} بمبلغ {1}',
  asGain: 'ربح',
  asLoss: 'خسارة',
  asHeld: 'منذ {0}',
  asYrs: '{0} سنة',
  asMos: '{0} شهر',
  asPerG: '{0} / غ',
  asHist: 'تاريخ القيمة',
  asNoPrice: 'ضع سعر {0} لتقييم هذا الأصل',
  asTot: 'مجموع الأصول',
  asCostT: 'مجموع الكلفة',
  asGL: 'الربح / الخسارة',
  asCount: '{0} أصول',
  asRentY: 'دخل {0} شهرياً',
  asDetails: 'التفاصيل',
  asSaleInc: 'بيع {0}',
  rtT: 'الأسعار وأسعار الصرف',
  rtUsd: 'الدولار',
  rtEur: 'اليورو',
  rtGold: 'ذهب عيار 21',
  rtSilver: 'الفضة',
  rtAuto: 'تلقائي',
  rtMan: 'يدوي',
  rtUpd: 'تحديث الآن',
  rtLast: 'آخر تحديث {0}',
  rtNever: 'لم يُحدَّث بعد',
  rtFail: 'تعذّر التحديث — تأكد من الإنترنت. بقيت آخر أسعارك كما هي.',
  rtOk: 'تم تحديث الأسعار',
  rtMode: 'طريقة الإدخال',
  rtAutoH:
    'يتحدث وحده (يحتاج إنترنت). المصادر المجانية تعطي السعر العالمي / الرسمي — وسعر البورصة في بغداد غالباً أعلى، فيمكنك إضافة الفرق.',
  rtAdj: 'إضافة / طرح %',
  rtVal: 'السعر',
  rtPer: 'لكل',
  rtNet: 'شغّل الإنترنت مرة، وبعدها تتحدث الأسعار وحدها كل بضع ساعات.',
  rtWhich: 'المصدر: open.er-api.com (العملات)، gold-api.com (الذهب والفضة). يُنزَّل السعر فقط — ولا يُرسل أي شيء عنك.',
  rtPerUsd: 'دينار مقابل 1 دولار',
  rtPerEur: 'دينار مقابل 1 يورو',
  asOwn: 'تابع لـ (الحساب)',
  asOwnNone: '— غير مرتبط',
  asOwnT: 'أصول هذا الحساب',
  asBuyTr: '💎 شراء أصل جديد…',
  asTrG: 'الأصول',
  asFund: 'دُفع {0} من {1}',
  asFundT: 'شراء: {0}',
  asDelGone: '(أصل محذوف)',
  axTot: 'كيف يتكوّن مجموع أصولك',
  axCost: 'ما دفعته',
  axGL: 'الربح / الخسارة لكل أصل',
  axShare: '{0} من المجموع',
  axNoCost: 'بلا سعر شراء — لا يدخل في حساب الربح / الخسارة',
  axExcl: 'غير محسوب ضمن الثروة',
  axHow: 'طريقة التقييم',
  axEnt: 'القيمة الحالية التي أدخلتها',
  axSame: '= سعر الشراء (لا توجد قيمة حالية)',
  axDep: 'الكلفة × (1 − {0}%) ^ {1} سنة',
  axRet: '{0} سنوياً بالمتوسط',
  axBest: 'الأفضل',
  axWorst: 'الأضعف',
  axTap: 'اضغط على أي أصل لتفاصيله',
  axGains: 'الأرباح',
  axLosses: 'الخسائر',
  axNet: 'الصافي',
  axMix: 'حسب النوع'
});

const AKIND = {
  gold: ['🪙', 'asGold', '#d4a017'],
  silver: ['🥈', 'asSilver', '#94a3b8'],
  cash: ['💵', 'asCash', '#16a34a'],
  prop: ['🏠', 'asProp', '#2563eb'],
  land: ['🌍', 'asLand', '#65a30d'],
  car: ['🚗', 'asCar', '#ea580c'],
  inv: ['📈', 'asInv', '#7c3aed'],
  other: ['💎', 'asOther', '#db2777']
};
const OZ = 31.1035;
/* gold is stored as the 21k price per gram or per mithqal; silver per gram (999) */
function goldPG() {
  const g = S.settings.gold;
  if (!g || !(+g.price > 0)) return 0;
  return conv(+g.price / (g.unit === 'mq' ? 5 : 1), g.cur || MAIN());
}
function silverPG() {
  const g = S.settings.silver;
  if (!g || !(+g.price > 0)) return 0;
  return conv(+g.price / (g.unit === 'mq' ? 5 : 1), g.cur || MAIN());
}
const asGrams = a => (+a.qty || 0) * (a.unit === 'mq' ? 5 : 1);
function asYears(a, to) {
  if (!a.buy) return 0;
  return Math.max(0, (parseD(to || todayS()) - parseD(a.buy)) / (365.25 * 864e5));
}
function assetVal(a) {
  if (a.sold) return 0;
  if (a.kind === 'gold') return (asGrams(a) * goldPG() * (+a.karat || 21)) / 21;
  if (a.kind === 'silver') return asGrams(a) * silverPG();
  if (a.kind === 'cash') return conv(+a.qty || 0, a.cur || MAIN());
  if (a.kind === 'inv' && +a.units > 0 && +a.uprice > 0) return conv(+a.units * +a.uprice, a.cur || MAIN());
  if (+a.value > 0) return conv(+a.value, a.cur || MAIN());
  const cost = conv(+a.cost || 0, a.costCur || a.cur || MAIN());
  if (a.kind === 'car' && +a.dep > 0) return cost * Math.pow(1 - Math.min(90, +a.dep) / 100, asYears(a));
  return cost;
}
const assetCost = a => conv(+a.cost || 0, a.costCur || a.cur || MAIN());
const assetsLive = () => (S.assets || []).filter(a => !a.sold);
function assetsTotal() {
  return assetsLive()
    .filter(a => !a.excl)
    .reduce((s, a) => s + assetVal(a), 0);
}
function accNet() {
  let n = 0;
  S.accounts.forEach(a => {
    if (!isExcl(a)) n += balance(a.id, null, MAIN());
  });
  return n;
}
/* person sub-tabs in Assets: '' = everyone, else a family member's id (khums people) */
const asWho = () =>
  U.tab === 'accounts' && U.accSub === 'assets' && U.asWho && typeof khPer === 'function' && khPer(U.asWho)
    ? U.asWho
    : '';
const asMine = a => !asWho() || asOwner(a) === asWho();
const assetsScope = () => assetsLive().filter(asMine);
function accNetScope() {
  const w = asWho();
  if (!w) return accNet();
  let n = 0;
  S.accounts.forEach(a => {
    if (!isExcl(a) && accOwner(a) === w) n += balance(a.id, null, MAIN());
  });
  return n;
}
function asWhoBar() {
  if (typeof khPs !== 'function') return '';
  const w = asWho();
  const cnt = id => assetsLive().filter(a => !id || asOwner(a) === id).length;
  const chip = (id, label) =>
    `<button type="button" class="chip ${w === id ? 'on' : ''}" data-aswho="${id}" aria-pressed="${w === id}">${label} <small>${cnt(id)}</small></button>`;
  return `<div class="aswho" role="tablist">${chip('', '👪 ' + T('asWhoAll'))}${khPs()
    .map(p => chip(p.id, (p.me ? '👤 ' : '🧑 ') + esc(khPN(p))))
    .join(
      ''
    )}<button type="button" class="chip ghost" id="asWhoAdd" title="${T('asWhoAdd')}" aria-label="${T('asWhoAdd')}">＋ ${T('asWhoAdd')}</button></div>`;
}
function nwSnap(total) {
  const k = todayS().slice(0, 7);
  S.nwHist = S.nwHist || {};
  if (Math.round(S.nwHist[k] || 0) !== Math.round(total)) {
    S.nwHist[k] = Math.round(total);
    const ks = Object.keys(S.nwHist).sort();
    while (ks.length > 36) delete S.nwHist[ks.shift()];
  }
}
function nwSpark(v, W, H, col) {
  if (v.length < 2) return '';
  const mn = Math.min(...v),
    mx = Math.max(...v);
  const pts = v
    .map(
      (x, i) =>
        `${((i / (v.length - 1)) * W).toFixed(1)},${(H - 4 - (mx > mn ? (x - mn) / (mx - mn) : 0.5) * (H - 8)).toFixed(1)}`
    )
    .join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="nwsp" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="${col || 'var(--accent)'}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
function asHeld(a) {
  const y = asYears(a);
  if (!a.buy) return '';
  return T('asHeld', y >= 1 ? T('asYrs', y.toFixed(y < 10 ? 1 : 0)) : T('asMos', Math.max(0, Math.round(y * 12))));
}
function asSub(a) {
  const u = L() === 'ar' ? {g: 'غ', mq: 'مثقال'} : {g: 'g', mq: 'mithqal'};
  if (a.kind === 'gold')
    return `${+a.qty || 0} ${u[a.unit || 'g']} · ${a.karat || 21}k${+a.pieces > 1 ? ' · ×' + a.pieces : ''}`;
  if (a.kind === 'silver') return `${+a.qty || 0} ${u[a.unit || 'g']}`;
  if (a.kind === 'cash') return fmt(+a.qty || 0, a.cur || MAIN());
  if (a.kind === 'inv' && +a.units > 0) return `${+a.units} × ${fmt(+a.uprice || 0, a.cur || MAIN())}`;
  if (a.kind === 'car') return [a.model, a.year].filter(Boolean).map(esc).join(' · ');
  if (a.kind === 'prop' || a.kind === 'land')
    return [a.area ? a.area + ' م²'.replace('م²', L() === 'ar' ? 'م²' : 'm²') : '', esc(a.loc || '')]
      .filter(Boolean)
      .join(' · ');
  return esc(a.loc || '');
}
function glHTML(v, c) {
  if (!(c > 0)) return '';
  const d = v - c,
    p = (d / c) * 100;
  return `<span class="asgl ${d >= 0 ? 'up' : 'dn'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(p).toFixed(p >= 10 || p <= -10 ? 0 : 1)}%</span>`;
}
function asNeedPrice(a) {
  return (a.kind === 'gold' && !goldPG()) || (a.kind === 'silver' && !silverPG());
}

/* ---------- prices & rates: manual or automatic ---------- */
const RT = [
  ['USD', 'rtUsd', '💵'],
  ['EUR', 'rtEur', '💶'],
  ['gold', 'rtGold', '🪙'],
  ['silver', 'rtSilver', '🥈']
];
const rtCfg = k => (S.settings.rateAuto || {})[k] || {on: false, adj: 0};
const rtAnyAuto = () => RT.some(([k]) => rtCfg(k).on);
function rtShow(k) {
  if (k === 'gold') {
    const g = S.settings.gold;
    return g && +g.price > 0 ? `${fmt(+g.price, g.cur || MAIN())} / ${T(g.unit === 'mq' ? 'gpMq' : 'gpG')}` : '—';
  }
  if (k === 'silver') {
    const g = S.settings.silver;
    return g && +g.price > 0 ? `${fmt(+g.price, g.cur || MAIN())} / ${T(g.unit === 'mq' ? 'gpMq' : 'gpG')}` : '—';
  }
  const r = +S.settings.rates[k];
  return r > 0 ? fmt(r, 'IQD') : '—';
}
async function rtFetchJSON(url) {
  const c = new AbortController();
  const tm = setTimeout(() => c.abort(), 9000);
  try {
    const r = await fetch(url, {signal: c.signal, cache: 'no-store'});
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally {
    clearTimeout(tm);
  }
}
let rtBusy = false;
async function ratesUpdate(force) {
  if (rtBusy) return false;
  const U0 = S.settings.rateUpd || {};
  if (!force && (!rtAnyAuto() || Date.now() - (U0.t || 0) < 6 * 36e5)) return false;
  rtBusy = true;
  let ok = false,
    err = '';
  try {
    const fx = ['USD', 'EUR'].filter(k => rtCfg(k).on),
      mt = ['gold', 'silver'].filter(k => rtCfg(k).on);
    if (fx.length || mt.length) {
      const j = await rtFetchJSON('https://open.er-api.com/v6/latest/USD');
      const iq = +(j && j.rates && j.rates.IQD);
      if (!(iq > 0)) throw new Error('no IQD');
      for (const k of fx) {
        const adj = 1 + (+rtCfg(k).adj || 0) / 100;
        S.settings.rates[k] =
          k === 'USD' ? Math.round(iq * adj * 100) / 100 : Math.round((iq / (+j.rates.EUR || 1)) * adj * 100) / 100;
      }
      if (mt.length && !rtCfg('USD').on && !(+S.settings.rates.USD > 0)) S.settings.rates.USD = Math.round(iq);
    }
    for (const k of mt) {
      const sym = k === 'gold' ? 'XAU' : 'XAG';
      const j = await rtFetchJSON('https://api.gold-api.com/price/' + sym);
      const oz = +(j && j.price);
      if (!(oz > 0)) throw new Error('no ' + sym);
      const adj = 1 + (+rtCfg(k).adj || 0) / 100;
      const old = S.settings[k] || {};
      const unit = old.unit || (k === 'gold' ? 'mq' : 'g');
      const perG = (oz / OZ) * (k === 'gold' ? 21 / 24 : 1);
      S.settings[k] = {
        price: Math.round(perG * (unit === 'mq' ? 5 : 1) * adj * 100) / 100,
        unit,
        cur: 'USD',
        d: todayS(),
        auto: 1
      };
    }
    ok = true;
  } catch (e) {
    err = String((e && e.message) || e);
    try {
      logErr('rates', err);
    } catch (e2) {}
  }
  S.settings.rateUpd = {t: ok ? Date.now() : U0.t || 0, err: ok ? '' : err, try: Date.now()};
  rtBusy = false;
  save();
  if (U.tab === 'accounts') render();
  return ok;
}
function ratesCardHTML() {
  const u = S.settings.rateUpd || {};
  return `<div class="card cpad" id="rtCard"><h3>💱 ${T('rtT')}${rtAnyAuto() ? `<button class="btn sm" id="rtNow">${T('rtUpd')}</button>` : ''}</h3>
   <div class="list">${RT.map(([k, l, ic]) => `<div class="li click" data-rt="${k}"><div class="ic">${ic}</div><div class="grow"><b>${T(l)}</b><div class="muted">${k === 'USD' ? T('rtPerUsd') : k === 'EUR' ? T('rtPerEur') : ''}</div></div><div style="text-align:end"><b>${rtShow(k)}</b><div><span class="rtb ${rtCfg(k).on ? 'on' : ''}">${T(rtCfg(k).on ? 'rtAuto' : 'rtMan')}${rtCfg(k).on && +rtCfg(k).adj ? ` ${+rtCfg(k).adj > 0 ? '+' : ''}${+rtCfg(k).adj}%` : ''}</span></div></div></div>`).join('')}</div>
   ${rtAnyAuto() ? `<div class="muted" style="margin-top:6px">${u.t ? T('rtLast', new Date(u.t).toLocaleString(L() === 'ar' ? 'ar-IQ' : 'en-GB', {dateStyle: 'medium', timeStyle: 'short'})) : T('rtNever')}${u.err && u.try > (u.t || 0) ? ` · <span class="up-bad">${T('rtFail')}</span>` : ''}</div>` : ''}</div>`;
}
function rateForm(k) {
  const c = Object.assign({on: false, adj: 0}, rtCfg(k));
  const metal = k === 'gold' || k === 'silver';
  const g = Object.assign({price: '', unit: k === 'gold' ? 'mq' : 'g', cur: MAIN()}, S.settings[k] || {});
  const val = metal ? g.price : S.settings.rates[k] || '';
  const lbl = RT.find(x => x[0] === k);
  openModal(`<h2>${lbl[2]} ${T(lbl[1])}<button class="iconbtn" data-close>✕</button></h2>
   <span class="muted" style="font-weight:600">${T('rtMode')}</span><div class="seg" id="rtSeg" style="margin:6px 0 10px"><button data-m="0" class="${c.on ? '' : 'on'}">${T('rtMan')}</button><button data-m="1" class="${c.on ? 'on' : ''}">${T('rtAuto')}</button></div>
   <div id="rtA" class="muted" style="margin-bottom:8px">${T('rtAutoH')}</div>
   <label class="f" id="rtAdjW"><span>${T('rtAdj')}</span><input class="i" id="rtAdj" inputmode="decimal" value="${+c.adj || 0}"></label>
   <div id="rtM"><div class="grid2"><label class="f"><span>${T('rtVal')}${metal ? '' : ' (' + T(k === 'USD' ? 'rtPerUsd' : 'rtPerEur') + ')'}</span><input class="i" data-money id="rtV" inputmode="decimal" value="${esc(val)}"></label>
    ${metal ? `<label class="f"><span>${T('asCur')}</span><select class="i" id="rtC">${[...new Set([MAIN(), 'IQD', 'USD'])].map(x => `<option ${g.cur === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>` : ''}</div></div>
   ${metal ? `<label class="f"><span>${T('rtPer')}</span><select class="i" id="rtU"><option value="mq" ${g.unit === 'mq' ? 'selected' : ''}>${T('gpMq')}</option><option value="g" ${g.unit === 'g' ? 'selected' : ''}>${T('gpG')}</option></select></label>` : ''}
   <div class="muted" id="rtSrc" style="font-size:12px;margin-bottom:8px">${T('rtWhich')}</div>
   <div class="row"><button class="btn" id="rtSave">${T('save')}</button></div>`);
  let on = c.on;
  const sh = () => {
    $('rtSeg')
      .querySelectorAll('button')
      .forEach(b => b.classList.toggle('on', (b.dataset.m === '1') === on));
    ['rtA', 'rtAdjW', 'rtSrc'].forEach(id => ($(id).style.display = on ? '' : 'none'));
    $('rtM').style.display = on ? 'none' : '';
  };
  sh();
  $('rtSeg')
    .querySelectorAll('button')
    .forEach(
      b =>
        (b.onclick = () => {
          on = b.dataset.m === '1';
          sh();
        })
    );
  $('rtSave').onclick = async () => {
    const ra = (S.settings.rateAuto = S.settings.rateAuto || {});
    ra[k] = {on, adj: Math.max(-50, Math.min(100, parseFloat($('rtAdj').value) || 0))};
    if (metal && $('rtU')) g.unit = $('rtU').value;
    if (!on) {
      const v = calc($('rtV').value);
      if (!(v > 0)) return toast(T('invalidAmt'));
      if (metal) {
        const cu = $('rtC').value;
        if (!ensureRate(cu)) return;
        S.settings[k] = {price: v, unit: g.unit, cur: cu, d: todayS()};
      } else S.settings.rates[k] = v;
    } else if (metal && S.settings[k]) S.settings[k].unit = g.unit;
    save();
    closeModal();
    render();
    if (on) {
      toast('…');
      const ok = await ratesUpdate(true);
      toast(T(ok ? 'rtOk' : 'rtFail'));
    }
  };
}

/* ---------- the Assets sub-tab ---------- */
function renderAssets() {
  const as = (S.assets = S.assets || []);
  const who = asWho();
  const live = assetsScope(),
    sold = as.filter(a => a.sold && asMine(a));
  const an = accNetScope(),
    at = live.filter(a => !a.excl).reduce((s, a) => s + assetVal(a), 0),
    all = an + at;
  if (!who) nwSnap(all);
  const cost = live.filter(a => !a.excl).reduce((s, a) => s + assetCost(a), 0),
    gl = live
      .filter(a => !a.excl && +a.cost > 0 && !asNeedPrice(a))
      .reduce((s, a) => s + assetVal(a) - assetCost(a), 0);
  $('summary').style.display = 'grid';
  $('summary').innerHTML =
    `<div data-asx="tot">${T('asTot')}<b>${fmt(at)}</b></div><div data-asx="cost">${T('asCostT')}<b>${fmt(cost)}</b></div><div data-asx="gl">${T('asGL')}<b class="${gl < 0 ? 'exp' : 'inc'}">${gl >= 0 ? '+' : ''}${fmt(gl)}</b></div>`;
  $('summary')
    .querySelectorAll('[data-asx]')
    .forEach(
      el =>
        (el.onclick = () => {
          haptic('light');
          asBreak(el.dataset.asx);
        })
    );
  const byK = {};
  live.forEach(a => {
    (byK[a.kind] = byK[a.kind] || []).push(a);
  });
  const kt = k => byK[k].filter(a => !a.excl).reduce((s, a) => s + assetVal(a), 0);
  const hist = Object.keys(S.nwHist || {})
    .sort()
    .slice(-12)
    .map(k => S.nwHist[k]);
  let h = asWhoBar();
  h += `<div class="hero"><div ${who ? '' : 'data-explain="nw"'}><div class="lbl"><span class="w">${who ? T('asWhoNW', esc(khPN(khPer(who)))) : T('nwAll')}</span></div><div class="big" data-count="${all}">${fmt(all)}</div></div>
   <div class="two"><div><span class="lbl">${T('nwAcc')}</span><b>${fmt(an)}</b></div><div data-asx="tot"><span class="lbl xp">${T('nwAss')}</span><b>${fmt(at)}</b></div></div>${hist.length > 1 && !who ? `<div class="herosp">${nwSpark(hist, 300, 40, 'rgba(255,255,255,.9)')}</div>` : ''}</div>`;
  h += `<div class="row" style="justify-content:flex-end;margin-bottom:10px"><button class="btn" id="asNew">${T('nwAdd')}</button></div>`;
  if (at > 0) {
    h += `<div class="card cpad"><div class="asdist">${Object.keys(AKIND)
      .filter(k => byK[k] && kt(k) > 0)
      .map(
        k =>
          `<i style="width:${((kt(k) / at) * 100).toFixed(2)}%;background:${AKIND[k][2]}" title="${esc(T(AKIND[k][1]))}"></i>`
      )
      .join('')}</div>
    <div class="aslegend">${Object.keys(AKIND)
      .filter(k => byK[k] && kt(k) > 0)
      .map(
        k =>
          `<span><i style="background:${AKIND[k][2]}"></i>${T(AKIND[k][1])} ${((kt(k) / at) * 100).toFixed(0)}%</span>`
      )
      .join('')}</div></div>`;
  }
  if (!live.length) h += `<div class="card"><div class="empty"><span class="big">💎</span>${T('nwNone')}</div></div>`;
  if (live.length > 1) h += asSortBar(live);
  h += `<div id="asList">${asGroupsHTML(live)}</div>`;
  h += ratesCardHTML();
  if (sold.length)
    h += `<div class="card"><h3>${T('asSold')}</h3><div class="list">${sold.map(a => `<div class="li click faded" data-asset="${a.id}"><div class="ic">${(AKIND[a.kind] || AKIND.other)[0]}</div><div class="grow"><b>${esc(a.name || T((AKIND[a.kind] || AKIND.other)[1]))}</b><div class="muted">${T('asSoldOn', fdate(a.sold.d), fmt(+a.sold.amt, a.sold.cur || MAIN()))}</div></div>${+a.cost > 0 ? glHTML(conv(+a.sold.amt, a.sold.cur || MAIN()), assetCost(a)) : ''}</div>`).join('')}</div></div>`;
  $('main').innerHTML = h;
  $('asNew').onclick = () => assetForm();
  $('main')
    .querySelectorAll('[data-aswho]')
    .forEach(
      b =>
        (b.onclick = () => {
          U.asWho = b.dataset.aswho;
          U.asF = null;
          haptic('light');
          render();
          window.scrollTo(0, 0);
        })
    );
  if ($('asWhoAdd')) $('asWhoAdd').onclick = () => khPersonForm();
  $('main')
    .querySelectorAll('[data-asx]')
    .forEach(
      el =>
        (el.onclick = e => {
          e.stopPropagation();
          haptic('light');
          asBreak(el.dataset.asx);
        })
    );
  $('main')
    .querySelectorAll('[data-asset]')
    .forEach(r => (r.onclick = () => assetView(r.dataset.asset)));
  $('main')
    .querySelectorAll('[data-rt]')
    .forEach(r => (r.onclick = () => rateForm(r.dataset.rt)));
  asSortBind();
  asFiltBind();
  if ($('rtNow'))
    $('rtNow').onclick = async e => {
      e.stopPropagation();
      e.target.disabled = true;
      const ok = await ratesUpdate(true);
      toast(T(ok ? 'rtOk' : 'rtFail'));
    };
}

/* ---------- one asset: details sheet ---------- */
function assetView(id) {
  const a = (S.assets || []).find(x => x.id === id);
  if (!a) return;
  const K = AKIND[a.kind] || AKIND.other;
  const v = assetVal(a),
    c = assetCost(a);
  const rows = [];
  const R = (l, x) => {
    if (x !== '' && x != null && x !== 0) rows.push(`<tr><td class="muted">${l}</td><td>${x}</td></tr>`);
  };
  R(T('asKind'), T(K[1]));
  if (a.kind === 'gold' || a.kind === 'silver') {
    R(T('asWeight'), asSub(a));
    if (a.kind === 'gold') {
      R(T('asForm'), a.form != null ? T('asForms')[+a.form] : '');
      R(T('rtVal'), goldPG() ? T('asPerG', fmt((goldPG() * (+a.karat || 21)) / 21)) : '—');
    } else R(T('rtVal'), silverPG() ? T('asPerG', fmt(silverPG())) : '—');
  }
  if (a.kind === 'cash') R(T('asAmt'), fmt(+a.qty || 0, a.cur || MAIN()));
  if (a.kind === 'inv') {
    R(T('asUnits'), a.units || '');
    R(T('asUPrice'), +a.uprice > 0 ? fmt(+a.uprice, a.cur || MAIN()) : '');
  }
  if (a.kind === 'car') {
    R(T('asModel'), esc(a.model || ''));
    R(T('asYear'), a.year || '');
    R(T('asDep'), +a.dep > 0 ? a.dep + '%' : '');
  }
  if (a.kind === 'prop' || a.kind === 'land') R(T('asArea'), a.area || '');
  R(T('asOwn'), a.accId && acc(a.accId) ? esc(nm(acc(a.accId))) : '');
  if (typeof khSt === 'function' && !a.sold) {
    R('🕌 ' + T('khUseH'), T(khStL[khUse(a)]));
    R('🕌 ' + T('khSrcH'), T(khSrcL[khSrc(a)]) + (khSrc(a) === 'm' ? ' · ' + T('khAsP', fmt(khKP(a))) : ''));
    if (a.khBase != null) R('🕌 ' + T('khStK'), T('khAsB', fmt(+a.khBase)) + (a.khAt ? ' · ' + a.khAt : ''));
  }
  const ft = a.fundTx && S.tx.find(x => x.id === a.fundTx);
  if (ft) R(T('transfer'), T('asFund', fmt(ft.amount, txCur(ft)), esc(nm(acc(ft.accountId)))));
  R(T('asRef'), esc(a.ref || ''));
  R(T('asLoc'), esc(a.loc || ''));
  R(T('asBuy'), a.buy ? fdate(a.buy) + ' · ' + asHeld(a) : '');
  R(T('asCost'), +a.cost > 0 ? fmt(+a.cost, a.costCur || a.cur || MAIN()) : '');
  R(T('asRent'), +a.rent > 0 ? fmt(+a.rent, a.cur || MAIN()) : '');
  R(T('asNotes'), esc(a.notes || '').replace(/\n/g, '<br>'));
  const hv = (a.hist || []).map(x => x.v);
  const d = v - c;
  openModal(`<h2>${K[0]} ${esc(a.name || T(K[1]))}<button class="iconbtn" data-close>✕</button></h2>
   ${
     a.sold
       ? `<div class="banner">${T('asSoldOn', fdate(a.sold.d), fmt(+a.sold.amt, a.sold.cur || MAIN()))}</div>`
       : `<div class="muted" style="font-weight:600">${T('asVal')}</div><div style="font-size:28px;font-weight:800">${asNeedPrice(a) ? '—' : fmt(v)}</div>
   ${c > 0 && !asNeedPrice(a) ? `<div class="${d >= 0 ? 'inc' : 'exp'}" style="font-weight:700">${T(d >= 0 ? 'asGain' : 'asLoss')} ${fmt(Math.abs(d))} ${glHTML(v, c)}</div>` : ''}${a.excl ? `<div class="muted">${T('asExcl')}</div>` : ''}`
   }
   ${hv.length > 1 ? `<div class="muted" style="margin-top:10px">${T('asHist')}</div>${nwSpark(hv, 300, 50, K[2])}` : ''}
   <h3 style="margin:14px 0 4px;font-size:15px">${T('asDetails')}</h3><table class="t astab">${rows.join('')}</table>
   <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn" id="avEdit">${T('asEdit')}</button>${!a.sold && ['prop', 'land', 'car', 'inv', 'other'].includes(a.kind) ? `<button class="btn ghost" id="avUpd">${T('asUpd')}</button>` : ''}${a.sold ? '' : `<button class="btn ghost" id="avSell">${T('asSell')}</button>`}<button class="btn ghost danger" id="avDel">${T('asDel')}</button></div>`);
  $('avEdit').onclick = () => {
    closeModal();
    setTimeout(() => assetForm(a.id), 220);
  };
  if ($('avUpd'))
    $('avUpd').onclick = () => {
      closeModal();
      assetAct(a.id, 'upd');
    };
  if ($('avSell'))
    $('avSell').onclick = () => {
      closeModal();
      setTimeout(() => assetSell(a.id), 220);
    };
  $('avDel').onclick = () => {
    closeModal();
    assetAct(a.id, 'del', 1);
  };
}
/* the actions behind swipe, hold-menu and the details sheet */
function assetAct(id, act, asked) {
  const a = (S.assets || []).find(x => x.id === id);
  if (!a) return;
  if (act === 'open') return assetView(id);
  if (act === 'edit') return assetForm(id);
  if (act === 'sell') {
    if (a.sold) return assetView(id);
    return assetSell(id);
  }
  if (act === 'upd') {
    if (a.sold) return assetView(id);
    if (['gold', 'silver'].includes(a.kind)) return rateForm(a.kind);
    if (a.kind === 'cash') return assetForm(id);
    const n = calc(
      prompt(
        T('asUpd') + ' (' + (a.cur || MAIN()) + ')',
        a.kind === 'inv' && +a.units > 0 ? a.uprice || '' : a.value || ''
      )
    );
    if (!(n > 0)) return;
    if (a.kind === 'inv' && +a.units > 0) a.uprice = n;
    else a.value = n;
    asHistPush(a);
    a.mt = Date.now();
    save();
    render();
    return;
  }
  if (act === 'del') {
    if ((asked || GS().confirm) && !confirm(T('asDelQ'))) return;
    return undoable(() => {
      S.assets = S.assets.filter(x => x.id !== id);
    });
  }
}
function asHistPush(a) {
  const v = Math.round(assetVal(a));
  a.hist = (a.hist || []).filter(x => x.d !== todayS());
  a.hist.push({d: todayS(), v});
  if (a.hist.length > 60) a.hist = a.hist.slice(-60);
}
function assetSell(id) {
  const a = S.assets.find(x => x.id === id);
  const accs = S.accounts.filter(x => !x.loanId);
  openModal(`<h2>${T('asSell')} · ${esc(a.name || '')}<button class="iconbtn" data-close>✕</button></h2>
   <div class="grid2"><label class="f"><span>${T('asSellQ')}</span><input class="i" data-money id="slA" inputmode="decimal" value="${Math.round(assetVal(a)) || ''}"></label><label class="f"><span>${T('date')}</span><input class="i" type="date" id="slD" value="${todayS()}"></label></div>
   <label class="f"><span>${T('asSellAcc')}</span><select class="i" id="slAcc"><option value="">${T('asSellNone')}</option>${accs.map(x => `<option value="${x.id}">${esc(nm(x))}</option>`).join('')}</select></label>
   <div class="row"><button class="btn" id="slSave">${T('save')}</button></div>`);
  $('slSave').onclick = () => {
    const v = calc($('slA').value);
    if (!(v > 0)) return toast(T('invalidAmt'));
    const d = $('slD').value || todayS(),
      ac = $('slAcc').value;
    a.sold = {d, amt: v, cur: MAIN()};
    a.mt = Date.now();
    if (ac) {
      const ci =
        (S.categories.inc || []).find(c => c.key === 'cInvest') ||
        (S.categories.inc || []).find(c => c.key === 'cOther') ||
        (S.categories.inc || [])[0];
      S.tx.push({
        id: uid(),
        type: 'inc',
        date: d,
        amount: v,
        accountId: ac,
        catId: ci ? ci.id : '',
        note: T('asSaleInc', a.name || T((AKIND[a.kind] || AKIND.other)[1])),
        desc: '',
        ts: Date.now(),
        cur: MAIN(),
        tags: []
      });
    }
    save();
    closeModal();
    render();
  };
}

/* ---------- add / edit ---------- */
function assetForm(id, fund) {
  const old = (S.assets || []).find(x => x.id === id);
  const a = Object.assign(
    {
      kind: 'gold',
      name: '',
      qty: '',
      unit: 'g',
      karat: 21,
      pieces: '',
      form: 0,
      cur: MAIN(),
      cost: '',
      costCur: MAIN(),
      buy: '',
      value: '',
      area: '',
      loc: '',
      ref: '',
      model: '',
      year: '',
      dep: '',
      units: '',
      uprice: '',
      rent: '',
      notes: '',
      ...(!old && asWho() && asWho() !== 'me' ? {khOwner: asWho()} : {}),
      excl: false,
      accId: ''
    },
    old ? JSON.parse(JSON.stringify(old)) : {},
    fund
      ? {
          name: fund.note || '',
          cost: fund.amount,
          costCur: fund.cur,
          cur: fund.cur,
          buy: fund.date,
          accId: fund.accountId
        }
      : {}
  );
  const curs = [...new Set([MAIN(), 'IQD', 'USD', 'EUR', ...Object.keys(S.settings.rates || {})])];
  const cs = (id, v) =>
    `<select class="i" id="${id}">${curs.map(c => `<option ${v === c ? 'selected' : ''}>${c}</option>`).join('')}</select>`;
  const F = (id, l, v, o) =>
    `<label class="f" data-k="${(o && o.k) || ''}"><span>${l}</span><input class="i" id="${id}" ${o && o.t ? `type="${o.t}"` : ''} ${o && o.num ? 'inputmode="decimal"' : ''} ${o && o.money ? 'data-money' : ''} value="${esc(v ?? '')}" ${o && o.ph ? `placeholder="${esc(o.ph)}"` : ''}></label>`;
  openModal(`<h2>${old ? esc(a.name || T(AKIND[a.kind][1])) : T('nwAdd').replace('+ ', '')}<button class="iconbtn" data-close>✕</button></h2>
   <div class="chips" id="asK">${Object.keys(AKIND)
     .map(k => `<span class="chip ${a.kind === k ? 'on' : ''}" data-ak="${k}">${AKIND[k][0]} ${T(AKIND[k][1])}</span>`)
     .join('')}</div>
   ${F('asN', T('asName'), a.name)}
   <div class="grid2" data-for="gold silver">${F('asW', T('asWeight'), ['gold', 'silver'].includes(a.kind) ? a.qty : '', {num: 1})}<label class="f"><span>${T('asUnit')}</span><select class="i" id="asU"><option value="g" ${a.unit !== 'mq' ? 'selected' : ''}>${T('gpG')}</option><option value="mq" ${a.unit === 'mq' ? 'selected' : ''}>${T('gpMq')}</option></select></label></div>
   <div class="grid2" data-for="gold"><label class="f"><span>${T('asKarat')}</span><select class="i" id="asKt">${[24, 22, 21, 18, 14].map(k => `<option ${+a.karat === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    <label class="f"><span>${T('asForm')}</span><select class="i" id="asFm">${T('asForms')
      .map((x, i) => `<option value="${i}" ${+a.form === i ? 'selected' : ''}>${x}</option>`)
      .join('')}</select></label></div>
   <div data-for="gold">${F('asPc', T('asPieces'), a.pieces, {num: 1})}</div>
   <div class="grid2" data-for="cash">${F('asQ', T('asAmt'), a.kind === 'cash' ? a.qty : '', {num: 1, money: 1})}<label class="f"><span>${T('asCur')}</span>${cs('asQc', a.cur)}</label></div>
   <div class="grid2" data-for="inv">${F('asUn', T('asUnits'), a.units, {num: 1})}${F('asUp', T('asUPrice'), a.uprice, {num: 1, money: 1})}</div>
   <div class="grid2" data-for="car">${F('asMd', T('asModel'), a.model)}${F('asYr', T('asYear'), a.year, {num: 1})}</div>
   <div data-for="prop land">${F('asAr', T('asArea'), a.area, {num: 1})}</div>
   <div class="grid2" data-for="prop land car inv other">${F('asV', T('asVal'), a.value, {num: 1, money: 1, ph: T('asValH')})}<label class="f"><span>${T('asCur')}</span>${cs('asVc', a.cur)}</label></div>
   <div data-for="car">${F('asDp', T('asDep'), a.dep, {num: 1, ph: T('asDepH')})}</div>
   <div class="grid2">${F('asC', T('asCost'), a.cost, {num: 1, money: 1})}<label class="f"><span>${T('asCur')}</span>${cs('asCc', a.costCur || a.cur)}</label></div>
   ${F('asB', T('asBuy'), a.buy, {t: 'date'})}
   <label class="f"><span>${T('asOwn')}</span><select class="i" id="asOw"><option value="">${T('asOwnNone')}</option>${S.accounts
     .filter(x => !x.loanId)
     .map(x => `<option value="${x.id}" ${a.accId === x.id ? 'selected' : ''}>${esc(nm(x))}</option>`)
     .join('')}</select></label>
   ${fund ? `<div class="banner">💸 ${T('asFund', fmt(fund.amount, fund.cur), esc(nm(acc(fund.accountId))))}</div>` : ''}
   <div data-for="prop land inv other car">${F('asRn', T('asRent'), a.rent, {num: 1, money: 1})}</div>
   ${F('asL', T('asLoc'), a.loc)}${F('asR', T('asRef'), a.ref)}
   <label class="f"><span>${T('asNotes')}</span><textarea class="i" id="asNo" rows="2">${esc(a.notes)}</textarea></label>
   ${
     typeof khStL !== 'undefined'
       ? `<span class="muted" style="font-weight:600">🕌 ${T('khStH')}</span><div class="seg" id="asKs" style="margin:6px 0 4px">${['used', 'unused'].map(s => `<button type="button" data-ks="${s}">${T(khStL[s])}</button>`).join('')}</div>
   <span class="muted" style="font-size:12.5px">${T('khSrcH')}</span><div class="seg" id="asKsr" style="margin:4px 0 4px">${['k', 'n', 'm'].map(s => `<button type="button" data-ksr="${s}">${T(khSrcL[s])}</button>`).join('')}</div>
   <label class="f" id="asKpW"><span>${T('khPartQ')} (${MAIN()})</span><input class="i" data-money inputmode="decimal" id="asKp" value="${a.khPart || ''}"></label><div class="muted" id="asKsg" style="font-size:12px"></div>
   <div class="muted" style="font-size:12px;margin-bottom:8px">${T('khStHelp')}</div>${khPs().length > 1 ? khOwnerSel(a, 'asKhO').replace('value="none"', 'value="none" hidden') : ''}`
       : ''
   }
   <div class="switch" style="margin:6px 0 10px"><div>${T('asExcl')}</div><label class="tg"><input type="checkbox" id="asEx" ${a.excl ? 'checked' : ''}><span></span></label></div>
   <div class="row"><button class="btn" id="asSave">${T('asSave')}</button></div>`);
  let kind = a.kind,
    kst = old && typeof khUse === 'function' ? (old.khUse || old.khSt ? khUse(old) : '') : '',
    ksr = old && typeof khSrc === 'function' && (old.khSrc || old.khSt) ? khSrc(old) : '';
  /* buying through a transfer: suggest the source from the khumsed money you hold */
  const sg = fund && typeof khSuggest === 'function' ? khSuggest(fund.accountId, +fund.amount || 0) : null;
  if (sg && !ksr) {
    ksr = sg.src;
    if (sg.part && $('asKp')) $('asKp').value = sg.part;
  }
  if (fund && !kst) kst = 'unused';
  if (sg && $('asKsg')) $('asKsg').textContent = T('khSugg', plain(fmt(sg.av)));
  const ksh = () => {
    if (!$('asKs')) return;
    const v = kst || khDefSt({kind});
    $('asKs')
      .querySelectorAll('[data-ks]')
      .forEach(b => b.classList.toggle('on', b.dataset.ks === v));
    const r = ksr || 'n';
    $('asKsr')
      .querySelectorAll('[data-ksr]')
      .forEach(b => b.classList.toggle('on', b.dataset.ksr === r));
    $('asKpW').style.display = r === 'm' ? '' : 'none';
  };
  if ($('asKs')) {
    $('asKs')
      .querySelectorAll('[data-ks]')
      .forEach(
        b =>
          (b.onclick = () => {
            kst = b.dataset.ks;
            ksh();
          })
      );
    $('asKsr')
      .querySelectorAll('[data-ksr]')
      .forEach(
        b =>
          (b.onclick = () => {
            ksr = b.dataset.ksr;
            ksh();
          })
      );
  }
  const sh = () => {
    ksh();
    $('modal')
      .querySelectorAll('[data-for]')
      .forEach(el => (el.style.display = el.dataset.for.split(' ').includes(kind) ? '' : 'none'));
  };
  sh();
  $('asK')
    .querySelectorAll('[data-ak]')
    .forEach(
      c =>
        (c.onclick = () => {
          kind = c.dataset.ak;
          $('asK')
            .querySelectorAll('.chip')
            .forEach(x => x.classList.toggle('on', x === c));
          sh();
        })
    );
  $('asSave').onclick = () => {
    const n = x => {
      const v = calc($(x).value);
      return v > 0 ? v : '';
    };
    const o = Object.assign({}, old || {}, {
      id: old ? old.id : uid(),
      kind,
      name: $('asN').value.trim().slice(0, 50),
      ts: old ? old.ts : Date.now(),
      mt: Date.now(),
      cost: n('asC'),
      costCur: $('asCc').value,
      buy: $('asB').value || '',
      loc: $('asL').value.trim().slice(0, 80),
      ref: $('asR').value.trim().slice(0, 60),
      notes: $('asNo').value.trim().slice(0, 500),
      excl: $('asEx').checked,
      accId: $('asOw').value || ''
    });
    if (!o.accId) delete o.accId;
    if ($('asKs') && (kst || ksr)) {
      const pt = ksr === 'm' ? calc($('asKp').value) || 0 : null;
      if (ksr === 'm' && !(pt > 0)) return toast(T('khPartQ'));
      khSet(o, {use: kst || khUse(o), src: ksr || khSrc(o), part: pt});
    }
    if ($('asKhO')) {
      if ($('asKhO').value === 'me') delete o.khOwner;
      else o.khOwner = $('asKhO').value;
    }
    [
      'qty',
      'unit',
      'karat',
      'pieces',
      'form',
      'units',
      'uprice',
      'model',
      'year',
      'area',
      'value',
      'dep',
      'rent'
    ].forEach(k => delete o[k]);
    if (kind === 'gold' || kind === 'silver') {
      o.qty = n('asW');
      o.unit = $('asU').value;
      if (!o.qty) return toast(T('invalidAmt'));
      if (kind === 'gold') {
        o.karat = +$('asKt').value;
        o.form = +$('asFm').value;
        if (n('asPc')) o.pieces = n('asPc');
      }
    } else if (kind === 'cash') {
      o.qty = n('asQ');
      o.cur = $('asQc').value;
      if (!o.qty) return toast(T('invalidAmt'));
      if (!ensureRate(o.cur)) return;
    } else {
      o.cur = $('asVc').value;
      if (n('asV')) o.value = n('asV');
      if (kind === 'inv') {
        if (n('asUn')) o.units = n('asUn');
        if (n('asUp')) o.uprice = n('asUp');
      }
      if (kind === 'car') {
        o.model = $('asMd').value.trim().slice(0, 50);
        o.year = $('asYr').value.trim().slice(0, 4);
        if (n('asDp')) o.dep = n('asDp');
      }
      if (kind === 'prop' || kind === 'land') o.area = $('asAr').value.trim().slice(0, 12);
      if (n('asRn')) o.rent = n('asRn');
      if (!o.value && !o.cost && !(o.units && o.uprice)) return toast(T('invalidAmt'));
      if (!ensureRate(o.cur)) return;
    }
    if (o.cost && !ensureRate(o.costCur)) return;
    S.assets = S.assets || [];
    const i = S.assets.findIndex(x => x.id === o.id);
    if (i >= 0) S.assets[i] = o;
    else S.assets.push(o);
    asHistPush(o);
    if (fund) {
      const tx = fund.tx;
      tx.assetId = o.id;
      delete tx.toAccountId;
      if (!tx.note) tx.note = T('asFundT', o.name || T(AKIND[kind][1]));
      o.fundTx = tx.id;
      const j = S.tx.findIndex(x => x.id === tx.id);
      if (j >= 0) S.tx[j] = tx;
      else S.tx.push(tx);
      U._flash = tx.id;
      haptic('success');
    }
    save();
    closeModal();
    render();
    if (asNeedPrice(o)) setTimeout(() => rateForm(kind), 350);
  };
}

/* ---------- wiring ---------- */
const accTitled = fn => () => {
  $('title').textContent = T('titleAcc');
  return fn();
};
addSubView('accounts', {id: 'assets', label: 'acSubS', render: accTitled(() => renderAssets())});
/* the Accounts hero's net worth includes your assets */
hook('accounts:after', () => {
  const at = assetsTotal();
  if (!(at > 0)) return;
  const an = accNet();
  const big = $('main').querySelector('.hero [data-explain="nw"] .big');
  if (big) {
    big.dataset.count = an + at;
    big.textContent = fmt(an + at);
    big.insertAdjacentHTML(
      'afterend',
      `<div class="nwinc"><span data-asgo="1">${T('nwInc', fmt(at))} ›</span><span class="nwcash">${T('nwCash', fmt(an))}</span></div>`
    );
  }
  const ab = $('main').querySelector('.hero [data-explain="assets"] b');
  if (ab) {
    const pos = S.accounts.reduce((s, a) => {
      if (isExcl(a)) return s;
      const b = balance(a.id, null, MAIN());
      return b > 0 ? s + b : s;
    }, 0);
    ab.textContent = fmt(pos + at);
  }
  const g = $('main').querySelector('[data-asgo]');
  if (g)
    g.onclick = e => {
      e.stopPropagation();
      U.accSub = 'assets';
      render();
    };
});
/* tapping "Net worth" lists your assets too */
hook('explain:after', (kind, m) => {
  if (kind !== 'nw' && kind !== 'assets') return;
  const live = assetsLive().filter(a => !a.excl && assetVal(a) > 0);
  if (!live.length) return;
  const tot = live.reduce((s, a) => s + assetVal(a), 0);
  const big = m.querySelector('[data-count]');
  if (big) {
    const v = (+big.dataset.count || 0) + tot;
    big.dataset.count = v;
    big.textContent = fmt(v);
  }
  m.insertAdjacentHTML(
    'beforeend',
    `<div class="xgrp"><span>💎 ${T('nwAss')}</span><span>${fmt(tot)}</span></div>` +
      live
        .map(
          a =>
            `<div class="xrow" data-xasset="${a.id}"><div class="ic" style="${chipBg((AKIND[a.kind] || AKIND.other)[2])}">${(AKIND[a.kind] || AKIND.other)[0]}</div><div class="grow"><div class="row" style="justify-content:space-between"><b>${esc(a.name || T((AKIND[a.kind] || AKIND.other)[1]))}</b><b class="inc">${fmt(assetVal(a))}</b></div><div class="muted">${asSub(a)}</div></div></div>`
        )
        .join('')
  );
  m.querySelectorAll('[data-xasset]').forEach(
    r =>
      (r.onclick = () => {
        closeModal();
        U.tab = 'accounts';
        U.accSub = 'assets';
        render();
        setTimeout(() => assetView(r.dataset.xasset), 300);
      })
  );
});
setTimeout(() => {
  try {
    if (S) ratesUpdate(false);
  } catch (e) {}
}, 2500);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden)
    try {
      if (S) ratesUpdate(false);
    } catch (e) {}
});
/* ---------- transfer → buy an asset ---------- */
const ASTR = '__asset';
const isAsTo = v => v === ASTR || String(v || '').startsWith('as:');
const asName = a => (a ? a.name || T((AKIND[a.kind] || AKIND.other)[1]) : T('asDelGone'));
function asTrOpts(t) {
  const a = t.assetId ? (S.assets || []).find(x => x.id === t.assetId) : null;
  return `<optgroup label="💎 ${esc(T('asTrG'))}">${t.assetId ? `<option value="as:${t.assetId}" ${t.toAccountId === 'as:' + t.assetId ? 'selected' : ''}>💎 ${esc(asName(a))}</option>` : ''}<option value="${ASTR}" ${t.toAccountId === ASTR ? 'selected' : ''}>${T('asBuyTr')}</option></optgroup>`;
}
function trToName(t) {
  if (t.assetId) return '💎 ' + asName((S.assets || []).find(x => x.id === t.assetId));
  return nm(acc(t.toAccountId));
}
/* editing the money transfer keeps the asset's purchase cost in step */
function asFundSync(o) {
  const a = (S.assets || []).find(x => x.id === o.assetId);
  if (!a || a.fundTx !== o.id) return;
  a.cost = o.amount;
  a.costCur = o.cur;
  a.buy = o.date;
  if (!a.accId) a.accId = o.accountId;
  a.mt = Date.now();
}
/* an account's own page lists the assets that belong to it */
function acctAssetsHTML(id) {
  const l = assetsLive().filter(a => a.accId === id);
  if (!l.length) return '';
  const tot = l.filter(a => !a.excl).reduce((s, a) => s + assetVal(a), 0);
  return `<div class="card" id="acAs"><h3><span>💎 ${T('asOwnT')}</span><span>${fmt(tot)}</span></h3><div class="list">${l
    .map(a => {
      const K = AKIND[a.kind] || AKIND.other;
      return `<div class="li click" data-asset="${a.id}"><div class="ic" style="${chipBg(K[2])}">${K[0]}</div><div class="grow" style="min-width:0"><b>${esc(asName(a))}</b><div class="muted">${asSub(a)}</div></div><div style="text-align:end"><b>${asNeedPrice(a) ? '—' : fmt(assetVal(a))}</b><div>${glHTML(assetVal(a), assetCost(a))}</div></div></div>`;
    })
    .join('')}</div></div>`;
}
hook('account:after', a => {
  if (U.tab !== 'accounts' || $('acAs')) return;
  const h = acctAssetsHTML(a.id);
  if (!h) return;
  const hero = $('main').querySelector('.hero');
  hero ? hero.insertAdjacentHTML('afterend', h) : $('main').insertAdjacentHTML('beforeend', h);
  $('acAs')
    .querySelectorAll('[data-asset]')
    .forEach(el => (el.onclick = () => assetView(el.dataset.asset)));
});

/* ---------- tap Assets total / Total cost / Gain-loss: the exact breakdown ---------- */
function asHow(a) {
  const u = L() === 'ar' ? {g: 'غ', mq: 'مثقال'} : {g: 'g', mq: 'mithqal'};
  const g = asGrams(a);
  const n = x => (+x).toLocaleString(L() === 'ar' ? 'ar-IQ' : 'en-US', {maximumFractionDigits: 3});
  if (asNeedPrice(a)) return T('asNoPrice', T(a.kind === 'gold' ? 'asGold' : 'asSilver'));
  if (a.kind === 'gold') {
    const pg = (goldPG() * (+a.karat || 21)) / 21;
    return `${a.unit === 'mq' ? `${n(a.qty)} ${u.mq} = ` : ''}${n(g)} ${u.g} × ${fmt(pg)} / ${u.g} (${a.karat || 21}k)`;
  }
  if (a.kind === 'silver')
    return `${a.unit === 'mq' ? `${n(a.qty)} ${u.mq} = ` : ''}${n(g)} ${u.g} × ${fmt(silverPG())} / ${u.g}`;
  if (a.kind === 'cash') {
    const c = a.cur || MAIN();
    return c === MAIN() ? fmt(+a.qty || 0, c) : `${fmt(+a.qty || 0, c)} × ${n(conv(1, c))}`;
  }
  if (a.kind === 'inv' && +a.units > 0 && +a.uprice > 0) return `${n(a.units)} × ${fmt(+a.uprice, a.cur || MAIN())}`;
  if (+a.value > 0) return T('axEnt') + (a.cur && a.cur !== MAIN() ? ` · ${fmt(+a.value, a.cur)}` : '');
  if (a.kind === 'car' && +a.dep > 0) return T('axDep', +a.dep, asYears(a).toFixed(1));
  return T('axSame');
}
function asBreak(kind) {
  const live = assetsScope();
  const inc = live.filter(a => !a.excl),
    exc = live.filter(a => a.excl);
  const at = inc.reduce((s, a) => s + assetVal(a), 0);
  const pc = x => (x * 100).toFixed(Math.abs(x) >= 0.1 ? 0 : 1) + '%';
  const K = a => AKIND[a.kind] || AKIND.other;
  const row = (a, right, sub, bar, col) =>
    `<div class="xrow" data-xasset="${a.id}"><div class="ic" style="${chipBg(K(a)[2])}">${K(a)[0]}</div><div class="grow" style="min-width:0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><b style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(asName(a))}</b><b class="${col || ''}" style="white-space:nowrap">${right}</b></div><div class="muted" style="font-size:12px">${sub}</div>${bar != null ? `<div class="bar"><i style="width:${Math.max(1, Math.min(100, bar * 100)).toFixed(1)}%;background:${K(a)[2]};animation:none"></i></div>` : ''}</div></div>`;
  let title,
    big,
    body = '';
  if (kind === 'tot') {
    title = '💎 ' + T('axTot');
    big = fmt(at);
    const byK = {};
    inc.forEach(a => {
      (byK[a.kind] = byK[a.kind] || []).push(a);
    });
    const ks = Object.keys(AKIND).filter(k => byK[k]);
    if (ks.length > 1 && at > 0)
      body += `<div class="asdist" style="margin:10px 0 4px">${ks
        .map(k => {
          const v = byK[k].reduce((s, a) => s + assetVal(a), 0);
          return `<i style="width:${((v / at) * 100).toFixed(2)}%;background:${AKIND[k][2]}"></i>`;
        })
        .join('')}</div>`;
    for (const k of ks) {
      const l = byK[k].sort((x, y) => assetVal(y) - assetVal(x));
      const v = l.reduce((s, a) => s + assetVal(a), 0);
      body +=
        `<div class="xgrp"><span>${AKIND[k][0]} ${T(AKIND[k][1])} · ${at > 0 ? pc(v / at) : ''}</span><span>${fmt(v)}</span></div>` +
        l
          .map(a => {
            const x = assetVal(a);
            return row(
              a,
              asNeedPrice(a) ? '—' : fmt(x),
              `${asHow(a)}${at > 0 && x > 0 ? ' · ' + T('axShare', pc(x / at)) : ''}`,
              at > 0 ? x / at : 0
            );
          })
          .join('');
    }
  } else if (kind === 'cost') {
    const l = inc.slice().sort((x, y) => assetCost(y) - assetCost(x));
    const withC = l.filter(a => +a.cost > 0),
      noC = l.filter(a => !(+a.cost > 0));
    const ct = withC.reduce((s, a) => s + assetCost(a), 0);
    title = '🧾 ' + T('axCost');
    big = fmt(ct);
    body += withC
      .map(a => {
        const c = assetCost(a);
        const cc = a.costCur || a.cur || MAIN();
        const ft = a.fundTx && S.tx.find(x => x.id === a.fundTx);
        return row(
          a,
          fmt(c),
          [
            a.buy ? `📅 ${fdate(a.buy)} · ${asHeld(a)}` : '',
            cc !== MAIN() ? `${fmt(+a.cost, cc)} × ${conv(1, cc).toLocaleString()}` : '',
            ft ? '🏦 ' + esc(nm(acc(ft.accountId))) : a.accId && acc(a.accId) ? '🏦 ' + esc(nm(acc(a.accId))) : '',
            ct > 0 ? T('axShare', pc(c / ct)) : ''
          ]
            .filter(Boolean)
            .join(' · '),
          ct > 0 ? c / ct : 0
        );
      })
      .join('');
    if (noC.length)
      body +=
        `<div class="xgrp"><span>${T('axNoCost')}</span><span>${noC.length}</span></div>` +
        noC.map(a => row(a, '—', asHow(a))).join('');
  } else {
    const l = inc
      .filter(a => +a.cost > 0 && !asNeedPrice(a))
      .map(a => {
        const v = assetVal(a),
          c = assetCost(a);
        const y = asYears(a);
        const d = v - c;
        const r = c > 0 ? d / c : 0;
        const ann = y >= 1 && c > 0 && v > 0 ? Math.pow(v / c, 1 / y) - 1 : null;
        return {a, v, c, d, r, ann, y};
      })
      .sort((x, y) => y.d - x.d);
    const gT = l.filter(x => x.d > 0).reduce((s, x) => s + x.d, 0),
      lT = l.filter(x => x.d < 0).reduce((s, x) => s + x.d, 0),
      net = gT + lT,
      ct = l.reduce((s, x) => s + x.c, 0);
    title = '📈 ' + T('axGL');
    big = (net >= 0 ? '+' : '') + fmt(net);
    body += `<div class="grid2" style="margin:10px 0 2px"><div class="card cpad" style="margin:0"><div class="muted">${T('axGains')}</div><b class="inc">+${fmt(gT)}</b></div><div class="card cpad" style="margin:0"><div class="muted">${T('axLosses')}</div><b class="exp">${fmt(lT)}</b></div></div>`;
    if (ct > 0)
      body += `<div class="muted" style="margin:6px 2px">${T('axNet')}: ${net >= 0 ? '+' : ''}${((net / ct) * 100).toFixed(1)}% · ${T('asCostT')} ${fmt(ct)}</div>`;
    const mx = Math.max(1, ...l.map(x => Math.abs(x.d)));
    body += l
      .map((x, i) =>
        row(
          x.a,
          `${x.d >= 0 ? '+' : ''}${fmt(x.d)}`,
          `${fmt(x.c)} → ${fmt(x.v)} · ${x.d >= 0 ? '▲' : '▼'} ${Math.abs(x.r * 100).toFixed(1)}%${x.a.buy ? ' · ' + asHeld(x.a) : ''}${x.ann != null ? ' · ' + T('axRet', (x.ann * 100).toFixed(1) + '%') : ''}${l.length > 1 && i === 0 && x.d > 0 ? ' · 🏆 ' + T('axBest') : ''}`,
          Math.abs(x.d) / mx,
          x.d >= 0 ? 'inc' : 'exp'
        )
      )
      .join('');
    const noC = inc.filter(a => !(+a.cost > 0) || asNeedPrice(a));
    if (noC.length)
      body +=
        `<div class="xgrp"><span>${T('axNoCost')}</span><span>${noC.length}</span></div>` +
        noC.map(a => row(a, asNeedPrice(a) ? '—' : fmt(assetVal(a)), asHow(a))).join('');
  }
  if (exc.length)
    body +=
      `<div class="xgrp"><span>🙈 ${T('axExcl')}</span><span>${fmt(exc.reduce((s, a) => s + assetVal(a), 0))}</span></div>` +
      exc.map(a => row(a, fmt(assetVal(a)), asHow(a))).join('');
  if (!live.length) body = `<div class="empty"><span class="big">💎</span>${T('nwNone')}</div>`;
  openModal(
    `<h2>${title}<button class="iconbtn" data-close>✕</button></h2><div style="font-size:28px;font-weight:800" class="${kind === 'gl' ? (big.startsWith('+') ? 'inc' : 'exp') : ''}">${big}</div>${live.length ? `<div class="muted" style="font-size:12px">${T('axTap')}</div>` : ''}<div id="axList">${body}</div>`
  );
  $('modal')
    .querySelectorAll('[data-xasset]')
    .forEach(
      r =>
        (r.onclick = () => {
          closeModal();
          setTimeout(() => assetView(r.dataset.xasset), 220);
        })
    );
}

/* ---- v6.1: group & sort the assets list ---- */
Object.assign(I18N.en, {
  asGrp: 'Group by',
  asSrt: 'Sort by',
  asSrtB: 'Sort',
  asWhoAll: 'All',
  asWhoAdd: 'Member',
  asWhoNW: '{0} · net worth',
  asGK: 'Type',
  asGA: 'Account',
  asGO: 'Owner',
  asGS: 'Khums',
  asGG: 'Gain / loss',
  asGN: 'None',
  asSV: 'Value',
  asSG: 'Gain / loss',
  asSP: 'Gain %',
  asSC: 'Cost',
  asSD: 'Date bought',
  asSN: 'Name',
  asAll: 'All assets',
  asNoCostG: 'No purchase cost',
  asNoAcc: 'Not linked to an account',
  asDirD: 'High → low',
  asDirA: 'Low → high'
});
Object.assign(I18N.ar, {
  asGrp: 'التجميع حسب',
  asSrt: 'الترتيب حسب',
  asSrtB: 'ترتيب',
  asWhoAll: 'الكل',
  asWhoAdd: 'فرد',
  asWhoNW: 'ثروة {0}',
  asGK: 'النوع',
  asGA: 'الحساب',
  asGO: 'المالك',
  asGS: 'الخمس',
  asGG: 'الربح / الخسارة',
  asGN: 'بدون',
  asSV: 'القيمة',
  asSG: 'الربح / الخسارة',
  asSP: 'نسبة الربح',
  asSC: 'الكلفة',
  asSD: 'تاريخ الشراء',
  asSN: 'الاسم',
  asAll: 'كل الأصول',
  asNoCostG: 'بلا سعر شراء',
  asNoAcc: 'غير مرتبط بحساب',
  asDirD: 'من الأعلى للأقل',
  asDirA: 'من الأقل للأعلى'
});
const ASG = [
  ['kind', 'asGK'],
  ['acc', 'asGA'],
  ['owner', 'asGO'],
  ['khst', 'asGS'],
  ['gl', 'asGG'],
  ['none', 'asGN']
];
const ASS = [
  ['val', 'asSV'],
  ['gl', 'asSG'],
  ['glp', 'asSP'],
  ['cost', 'asSC'],
  ['date', 'asSD'],
  ['name', 'asSN']
];
function asSortCfg() {
  const c = Object.assign({g: 'kind', s: 'val', d: 'd'}, S.settings.asSort || {});
  if (!ASG.some(x => x[0] === c.g)) c.g = 'kind';
  if (!ASS.some(x => x[0] === c.s)) c.s = 'val';
  return c;
}
function asGLv(a) {
  if (!(+a.cost > 0) || asNeedPrice(a)) return null;
  return assetVal(a) - assetCost(a);
}
function asSortKey(a, s) {
  if (s === 'val') return asNeedPrice(a) ? null : assetVal(a);
  if (s === 'gl') return asGLv(a);
  if (s === 'glp') {
    const g = asGLv(a);
    return g == null ? null : g / assetCost(a);
  }
  if (s === 'cost') return +a.cost > 0 ? assetCost(a) : null;
  if (s === 'date') return a.buy || null;
  return asName(a);
}
function asSortList(l, c) {
  const c0 = c || asSortCfg(),
    m = c0.d === 'a' ? 1 : -1;
  return l.slice().sort((x, y) => {
    const a = asSortKey(x, c0.s),
      b = asSortKey(y, c0.s);
    if (a == null && b == null) return 0;
    if (a == null) return 1;
    if (b == null) return -1;
    const r = typeof a === 'string' ? a.localeCompare(b, L() === 'ar' ? 'ar' : 'en') : a - b;
    return r * m || asName(x).localeCompare(asName(y));
  });
}
function asGroupOf(a, g) {
  if (g === 'kind') {
    const k = AKIND[a.kind] ? a.kind : 'other';
    return {k, o: Object.keys(AKIND).indexOf(k), t: AKIND[k][0] + ' ' + T(AKIND[k][1])};
  }
  if (g === 'acc') {
    const x = a.accId && acc(a.accId);
    return x ? {k: x.id, o: S.accounts.indexOf(x), t: '🏦 ' + nm(x)} : {k: '_', o: 1e6, t: '— ' + T('asNoAcc')};
  }
  if (g === 'owner') {
    const o = typeof asOwner === 'function' ? asOwner(a) : 'me';
    if (o === 'none') return {k: o, o: 1e6, t: '🤝 ' + T('khNotMine')};
    const ps = typeof khPs === 'function' ? khPs() : [];
    const i = ps.findIndex(p => p.id === o);
    return {k: o, o: i < 0 ? 0 : i, t: '👤 ' + (i < 0 ? T('asGO') : khPN(ps[i]))};
  }
  if (g === 'khst') {
    const st = typeof khSt === 'function' ? khSt(a) : 'used';
    const ord = ['unused', 'mixed', 'khumsed', 'used'];
    const ic = {unused: '🔴', mixed: '🟠', khumsed: '🟢', used: '⚪'};
    return {k: st, o: ord.indexOf(st), t: ic[st] + ' ' + T(khStL[st] || 'khStU')};
  }
  if (g === 'gl') {
    const v = asGLv(a);
    return v == null
      ? {k: 'n', o: 2, t: '— ' + T('asNoCostG')}
      : v >= 0
        ? {k: 'g', o: 0, t: '▲ ' + T('asGain')}
        : {k: 'l', o: 1, t: '▼ ' + T('asLoss')};
  }
  return {k: 'all', o: 0, t: '💎 ' + T('asAll')};
}
function asRowHTML(a) {
  const k = AKIND[a.kind] ? a.kind : 'other',
    v = assetVal(a),
    np = asNeedPrice(a);
  return `<div class="li click" data-asset="${a.id}"><div class="ic" style="${chipBg(AKIND[k][2])}">${AKIND[k][0]}</div><div class="grow" style="min-width:0"><b>${esc(asName(a))}</b><div class="muted">${asSub(a)}${+a.rent > 0 ? ' · ' + T('asRentY', fmt(+a.rent, a.cur || MAIN())) : ''}${a.accId && acc(a.accId) ? ' · 🏦 ' + esc(nm(acc(a.accId))) : ''}</div></div>
   <div style="text-align:end" class="${a.excl ? 'faded' : ''}"><b>${np ? '—' : fmt(v)}</b><div>${np ? `<span class="muted">${T('asNoPrice', T(k === 'gold' ? 'asGold' : 'asSilver'))}</span>` : glHTML(v, assetCost(a))}</div></div></div>`;
}
function asGroupsHTML(live0) {
  const live = live0.filter(asMatch);
  if (live0.length && !live.length)
    return `<div class="card"><div class="empty"><span class="big">🔍</span>${T('asFNone')}<div style="margin-top:10px"><button class="btn ghost" data-asfclr>${T('asFClr')}</button></div></div></div>`;
  const c = asSortCfg(),
    G = {};
  live.forEach(a => {
    const g = asGroupOf(a, c.g);
    (G[g.k] = G[g.k] || Object.assign(g, {l: []})).l.push(a);
  });
  const tot = g => g.l.filter(a => !a.excl).reduce((s, a) => s + assetVal(a), 0);
  return Object.values(G)
    .sort((x, y) => x.o - y.o || tot(y) - tot(x))
    .map(
      g =>
        `<div class="card asgrp" data-asg="${esc(String(g.k))}"><h3><span>${esc(g.t)} <small class="muted">· ${g.l.length}</small></span><span>${fmt(tot(g))}</span></h3><div class="list">${asSortList(g.l, c).map(asRowHTML).join('')}</div></div>`
    )
    .join('');
}
function asSortBar(live) {
  const c = asSortCfg();
  const ar = c.d === 'a' ? '↑' : '↓';
  return `<div class="card cpad assort">${asFiltHTML(live)}<div id="asSP" class="assp"${U.asSOpen ? '' : ' hidden'}><div class="assl">${T('asGrp')}</div><div class="smchips">${ASG.map(([k, t]) => `<span class="chip ${c.g === k ? 'on' : ''}" data-asgb="${k}">${T(t)}</span>`).join('')}</div>
   <div class="assl">${T('asSrt')}</div><div class="smchips">${ASS.map(([k, t]) => `<span class="chip ${c.s === k ? 'on' : ''}" data-assb="${k}">${T(t)}${c.s === k ? ' ' + ar : ''}</span>`).join('')}<span class="chip" id="asDir" title="${T(c.d === 'a' ? 'asDirA' : 'asDirD')}">⇅ ${T(c.d === 'a' ? 'asDirA' : 'asDirD')}</span></div></div></div>`;
}
function asSortSet(p) {
  S.settings.asSort = Object.assign(asSortCfg(), p);
  save();
  haptic('light');
  render();
}
function asSortBind() {
  const m = $('main');
  const sb = $('asSBtn'),
    sp = $('asSP');
  if (sb && sp)
    sb.onclick = () => {
      U.asSOpen = !U.asSOpen;
      haptic('light');
      sp.hidden = !U.asSOpen;
      sb.classList.toggle('on', !!U.asSOpen);
      sb.setAttribute('aria-expanded', U.asSOpen ? 'true' : 'false');
      if (U.asSOpen) {
        sp.classList.remove('asfin');
        void sp.offsetWidth;
        sp.classList.add('asfin');
      }
    };
  m.querySelectorAll('[data-asgb]').forEach(el => (el.onclick = () => asSortSet({g: el.dataset.asgb})));
  m.querySelectorAll('[data-assb]').forEach(
    el =>
      (el.onclick = () => {
        const c = asSortCfg(),
          k = el.dataset.assb;
        asSortSet(c.s === k ? {d: c.d === 'a' ? 'd' : 'a'} : {s: k, d: k === 'name' ? 'a' : 'd'});
      })
  );
  if ($('asDir'))
    $('asDir').onclick = () => {
      const c = asSortCfg();
      asSortSet({d: c.d === 'a' ? 'd' : 'a'});
    };
}

/* ---- v6.2: search & filter the assets list (kept for this session only) ---- */
Object.assign(I18N.en, {
  asQ: 'Search assets…',
  asFlt: 'Filter',
  asFAll: 'All',
  asFKind: 'Type',
  asFAcc: 'Account',
  asFOwn: 'Owner',
  asFKh: 'Khums',
  asFGl: 'Gain / loss',
  asFClr: 'Clear',
  asFCnt: '{0} of {1} · {2}',
  asFNone: 'No assets match the search or filter.',
  asFUsed: 'Used',
  asFGain: 'Gain',
  asFLoss: 'Loss',
  asFNoC: 'No purchase cost',
  asFExcl: 'Left out of net worth'
});
Object.assign(I18N.ar, {
  asQ: 'ابحث في الأصول…',
  asFlt: 'تصفية',
  asFAll: 'الكل',
  asFKind: 'النوع',
  asFAcc: 'الحساب',
  asFOwn: 'المالك',
  asFKh: 'الخمس',
  asFGl: 'الربح / الخسارة',
  asFClr: 'مسح',
  asFCnt: '{0} من {1} · {2}',
  asFNone: 'لا توجد أصول تطابق البحث أو التصفية.',
  asFUsed: 'مستخدم',
  asFGain: 'رابح',
  asFLoss: 'خاسر',
  asFNoC: 'بلا سعر شراء',
  asFExcl: 'خارج الثروة'
});
function asF() {
  return (U.asF = U.asF || {q: '', kind: '', acc: '', own: '', kh: '', gl: ''});
}
function asFOn() {
  const f = asF();
  return !!(f.q.trim() || f.kind || f.acc || f.own || f.kh || f.gl);
}
const asNz = x => {
  x = String(x == null ? '' : x);
  return typeof arNorm === 'function' ? arNorm(x) : x.toLowerCase();
};
function asText(a) {
  const k = AKIND[a.kind] ? a.kind : 'other',
    x = a.accId && acc(a.accId);
  return asNz(
    [asName(a), a.notes, a.loc, a.ref, a.model, a.year, T(AKIND[k][1]), x ? nm(x) : '', a.value, a.cost].join(' ')
  );
}
function asMatch(a) {
  const f = asF();
  if (f.kind && (AKIND[a.kind] ? a.kind : 'other') !== f.kind) return false;
  if (f.acc && (f.acc === '_' ? !!(a.accId && acc(a.accId)) : a.accId !== f.acc)) return false;
  if (f.own && (typeof asOwner === 'function' ? asOwner(a) : 'me') !== f.own) return false;
  if (f.kh) {
    if (f.kh === 'excl') {
      if (!a.excl) return false;
    } else if ((typeof khSt === 'function' ? khSt(a) : 'used') !== f.kh) return false;
  }
  if (f.gl) {
    const v = asGLv(a);
    if (f.gl === 'g' ? !(v != null && v >= 0) : f.gl === 'l' ? !(v != null && v < 0) : v != null) return false;
  }
  const q = asNz(f.q).trim();
  if (q) {
    const t = asText(a);
    if (!q.split(/\s+/).every(w => t.includes(w))) return false;
  }
  return true;
}
function asFiltHTML(live) {
  const f = asF();
  const opt = (v, t, cur) => `<option value="${esc(v)}" ${cur === v ? 'selected' : ''}>${esc(t)}</option>`;
  const kinds = Object.keys(AKIND).filter(k => live.some(a => (AKIND[a.kind] ? a.kind : 'other') === k));
  const accs = S.accounts.filter(x => live.some(a => a.accId === x.id));
  const noAcc = live.some(a => !(a.accId && acc(a.accId)));
  const ps = typeof khPs === 'function' ? khPs() : [];
  const owns = [...new Set(live.map(a => (typeof asOwner === 'function' ? asOwner(a) : 'me')))];
  const sel = (id, lbl, opts, cur) =>
    `<label class="asfl"><span>${T(lbl)}</span><select class="i sm" id="${id}" data-asf="${id.slice(3).toLowerCase()}">${opt('', T('asFAll'), cur)}${opts}</select></label>`;
  const nf = ['kind', 'acc', 'own', 'kh', 'gl'].filter(k => f[k]).length;
  return `<div class="asqrow"><input class="i" id="asQ" type="search" placeholder="${esc(T('asQ'))}" value="${esc(f.q)}" autocomplete="off"><button class="btn ghost asfbtn${U.asFOpen ? ' on' : ''}" id="asFBtn" aria-expanded="${U.asFOpen ? 'true' : 'false'}">⚙️ ${T('asFlt')}<b id="asFN"${nf ? '' : ' hidden'}>${nf}</b></button><button class="btn ghost asfbtn${U.asSOpen ? ' on' : ''}" id="asSBtn" aria-expanded="${U.asSOpen ? 'true' : 'false'}" title="${T('asSrt')}">⇅ ${T('asSrtB')}</button></div>
   <div class="asfgrid" id="asFP"${U.asFOpen ? '' : ' hidden'}>${sel('asFKind', 'asFKind', kinds.map(k => opt(k, AKIND[k][0] + ' ' + T(AKIND[k][1]), f.kind)).join(''), f.kind)}
   ${sel('asFAcc', 'asFAcc', accs.map(x => opt(x.id, nm(x), f.acc)).join('') + (noAcc ? opt('_', T('asNoAcc'), f.acc) : ''), f.acc)}
   ${
     owns.length > 1
       ? sel(
           'asFOwn',
           'asFOwn',
           owns
             .map(o => {
               const p = ps.find(x => x.id === o);
               return opt(o, o === 'none' ? T('khNotMine') : p ? khPN(p) : T('asGO'), f.own);
             })
             .join(''),
           f.own
         )
       : ''
   }
   ${sel('asFKh', 'asFKh', ['unused', 'mixed', 'khumsed', 'used'].map(k => opt(k, T(khStL[k]), f.kh)).join('') + (live.some(a => a.excl) ? opt('excl', T('asFExcl'), f.kh) : ''), f.kh)}
   ${sel('asFGl', 'asFGl', opt('g', T('asFGain'), f.gl) + opt('l', T('asFLoss'), f.gl) + opt('n', T('asFNoC'), f.gl), f.gl)}</div>
   <div class="asfcnt" id="asFc"${asFOn() ? '' : ' hidden'}><span id="asFcT">${asFCnt(live)}</span><button class="btn ghost sm" data-asfclr>✕ ${T('asFClr')}</button></div>`;
}
function asFCnt(live) {
  const m = live.filter(asMatch);
  return T('asFCnt', m.length, live.length, fmt(m.filter(a => !a.excl).reduce((s, a) => s + assetVal(a), 0)));
}
function asListUpd() {
  const live = assetsScope(),
    l = $('asList');
  if (!l) return;
  l.innerHTML = asGroupsHTML(live);
  l.querySelectorAll('[data-asset]').forEach(r => (r.onclick = () => assetView(r.dataset.asset)));
  const c = $('asFc');
  if (c) {
    c.hidden = !asFOn();
    $('asFcT').textContent = asFCnt(live);
  }
  l.querySelectorAll('[data-asfclr]').forEach(b => (b.onclick = asFClear));
  document.querySelectorAll('[data-asf]').forEach(s => s.classList.toggle('on', !!s.value));
  const f = asF(),
    nf = ['kind', 'acc', 'own', 'kh', 'gl'].filter(k => f[k]).length,
    n = $('asFN');
  if (n) {
    n.textContent = nf;
    n.hidden = !nf;
  }
}
function asFClear() {
  U.asF = null;
  U.asFOpen = false;
  haptic('light');
  render();
}
function asFiltBind() {
  const fb = $('asFBtn');
  if (fb)
    fb.onclick = () => {
      U.asFOpen = !U.asFOpen;
      haptic('light');
      const pn = $('asFP');
      pn.hidden = !U.asFOpen;
      fb.classList.toggle('on', !!U.asFOpen);
      fb.setAttribute('aria-expanded', U.asFOpen ? 'true' : 'false');
      if (U.asFOpen) {
        pn.classList.remove('asfin');
        void pn.offsetWidth;
        pn.classList.add('asfin');
      }
    };
  const q = $('asQ');
  if (q) {
    let t;
    q.oninput = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        asF().q = q.value;
        asListUpd();
      }, 120);
    };
  }
  document.querySelectorAll('[data-asf]').forEach(
    s =>
      (s.onchange = () => {
        asF()[s.dataset.asf] = s.value;
        haptic('light');
        asListUpd();
      })
  );
  document.querySelectorAll('[data-asfclr]').forEach(b => (b.onclick = asFClear));
  document.querySelectorAll('[data-asf]').forEach(s => s.classList.toggle('on', !!s.value));
}
