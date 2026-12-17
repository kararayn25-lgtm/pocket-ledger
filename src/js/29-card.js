/* ================= Card with cash in hand =================
   An account with `split` on shows three numbers: the total, what is really on the card, and the cash you hold.
   - A transfer INTO it counts as cash in hand, unless the transfer is marked `cardDep` (really deposited to the card).
   - Income, spending and transfers OUT come off the card, unless marked `cash` (paid / received in cash).
   - `a.cardMoves` [{id, d, v}] move money between the two without changing the total: v < 0 cash went onto the card,
     v > 0 cash was taken off the card. Only transactions on or after `a.splitFrom` are counted. */
Object.assign(I18N.en, {
  cdOn: '💳 Card with separate cash in hand',
  cdOnH: 'Transfers into this account count as cash with you, unless you mark them “deposited to the card”.',
  cdFrom: 'Count from',
  cdTitle: '💳 Card and cash',
  cdTot: 'Total',
  cdReal: 'On the card',
  cdCash: 'Cash with you',
  cdDep: 'Really deposited to the card (not cash in hand)',
  cdPaidCash: '💵 Paid from the cash with me',
  cdGotCash: '💵 Received in cash',
  cdGaveCash: '💵 From the cash with me',
  cdPut: 'Put cash on the card',
  cdTake: 'Took cash off the card',
  cdSet: 'Set cash with me',
  cdSetH: 'How much cash do you hold now? The difference is recorded as an adjustment.',
  cdMoves: 'Moves between card and cash',
  cdMvPut: 'Cash put on the card',
  cdMvTake: 'Cash taken off the card',
  cdHow: 'How the cash is counted',
  cdTrIn: 'Transfer in (cash)',
  cdNoCash: 'No cash recorded since {0}.',
  cdNeg: 'Cash is below zero: you spent more cash than you recorded receiving. Check the items or set the cash.',
  cdTooMuch: 'More than the cash with you ({0}).'
});
Object.assign(I18N.ar, {
  cdOn: '💳 بطاقة مع كاش منفصل معي',
  cdOnH: 'التحويلات الواردة لهذا الحساب تُحسب كاشاً معك، إلا إذا علّمتها «أُودعت في البطاقة».',
  cdFrom: 'يُحسب من تاريخ',
  cdTitle: '💳 البطاقة والكاش',
  cdTot: 'المجموع',
  cdReal: 'في البطاقة فعلاً',
  cdCash: 'الكاش معك',
  cdDep: 'أُودع فعلاً في البطاقة (ليس كاشاً معي)',
  cdPaidCash: '💵 دُفع من الكاش الذي معي',
  cdGotCash: '💵 استلمته كاشاً',
  cdGaveCash: '💵 من الكاش الذي معي',
  cdPut: 'أودعت كاشاً في البطاقة',
  cdTake: 'سحبت كاشاً من البطاقة',
  cdSet: 'ضبط الكاش الذي معي',
  cdSetH: 'كم الكاش الذي معك الآن؟ يُسجَّل الفرق تعديلاً.',
  cdMoves: 'حركات بين البطاقة والكاش',
  cdMvPut: 'إيداع كاش في البطاقة',
  cdMvTake: 'سحب كاش من البطاقة',
  cdHow: 'كيف يُحسب الكاش',
  cdTrIn: 'تحويل وارد (كاش)',
  cdNoCash: 'لا يوجد كاش مسجّل منذ {0}.',
  cdNeg: 'الكاش أقل من صفر: صرفت كاشاً أكثر مما سجّلت استلامه. راجع البنود أو اضبط الكاش.',
  cdTooMuch: 'أكثر من الكاش الذي معك ({0}).'
});

const isSplit = id => {
  const a = acc(id);
  return !!(a && a.split && !a.loanId);
};

/* the cash side of a transaction for account `id`, in `cur`: + adds cash, − takes cash, 0 = the card side */
function cardCashOf(t, id, cur) {
  const out = () => conv(t.amount + (t.fee || 0), txCur(t), cur);
  if (t.type === 'tr') {
    let v = 0;
    if (t.toAccountId === id && !t.cardDep) v += conv(txToAmt(t), txToCur(t), cur);
    if (t.accountId === id && t.cash) v -= out();
    return v;
  }
  if (t.accountId !== id || !t.cash) return 0;
  return t.type === 'inc' ? conv(t.amount, txCur(t), cur) : t.type === 'exp' ? -conv(t.amount, txCur(t), cur) : 0;
}

/* {cur, tot, real, cash, items} — items explain the cash, newest first */
function cardSplit(a) {
  const cur = accCur(a.id);
  const from = a.splitFrom || '';
  const items = [];
  for (const t of S.tx) {
    if (t.date < from || (t.accountId !== a.id && t.toAccountId !== a.id)) continue;
    const v = cardCashOf(t, a.id, cur);
    if (v) items.push({d: t.date, v, t});
  }
  for (const m of a.cardMoves || []) items.push({d: m.d, v: +m.v || 0, m});
  items.sort((x, y) => (x.d < y.d ? 1 : x.d > y.d ? -1 : 0));
  const cash = items.reduce((s, x) => s + x.v, 0);
  const tot = balance(a.id, null, cur);
  return {cur, tot, real: tot - cash, cash, items};
}

/* ---------- account form: the switch and the start date ---------- */
hook(
  'acctForm:fields',
  a => `<div class="f cdset"><label class="cdon"><input type="checkbox" id="aSplit" ${a.split ? 'checked' : ''}> <b>${T('cdOn')}</b></label>
  <div class="muted" style="margin:2px 0 6px">${T('cdOnH')}</div>
  <label class="f" id="aSplitFW" style="display:${a.split ? '' : 'none'};margin:0"><span>${T('cdFrom')}</span><input class="i" type="date" id="aSplitF" value="${a.splitFrom || todayS()}"></label></div>`
);
document.addEventListener('change', e => {
  if (e.target.id === 'aSplit' && $('aSplitFW')) $('aSplitFW').style.display = e.target.checked ? '' : 'none';
});
hook('acctForm:save', a => {
  if (!$('aSplit')) return;
  if ($('aSplit').checked) {
    a.split = true;
    a.splitFrom = $('aSplitF').value || a.splitFrom || todayS();
  } else {
    delete a.split;
    delete a.splitFrom;
  }
});

/* ---------- transaction form: which side of a split account the money touches ---------- */
hook('txForm:fields', () => `<div id="tCardRow" class="cdrow"></div>`);
function cardRowHTML(t, type) {
  const from = $('tAcc') && $('tAcc').value,
    to = $('tTo') && $('tTo').value;
  const box = (id, on, txt) =>
    `<label class="cdchk"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}> <span>${txt}</span></label>`;
  let h = '';
  if (type === 'tr' && to && isSplit(to)) h += box('tCardDep', t.cardDep, '💳 ' + T('cdDep'));
  if (from && isSplit(from))
    h += box('tCash', t.cash, type === 'inc' ? T('cdGotCash') : type === 'exp' ? T('cdPaidCash') : T('cdGaveCash'));
  return h;
}
hook('txForm:bind', (t, type) => {
  const row = $('tCardRow');
  if (!row) return;
  const sync = () => {
    if ($('tCardDep')) t.cardDep = $('tCardDep').checked;
    if ($('tCash')) t.cash = $('tCash').checked;
    row.innerHTML = cardRowHTML(t, type);
    row.style.display = row.innerHTML ? '' : 'none';
  };
  sync();
  $('tAcc').addEventListener('change', sync);
  if ($('tTo')) $('tTo').addEventListener('change', sync);
});
hook('txForm:keep', t => {
  if ($('tCardDep')) t.cardDep = $('tCardDep').checked;
  if ($('tCash')) t.cash = $('tCash').checked;
});
hook('txForm:build', (t, o, type) => {
  if (type === 'tr' && o.toAccountId && isSplit(o.toAccountId) && t.cardDep) o.cardDep = 1;
  if (isSplit(o.accountId) && t.cash) o.cash = 1;
});

/* ---------- accounts list: the two parts under the name ---------- */
hook('accounts:after', () => {
  if (U.tab !== 'accounts') return;
  $('main')
    .querySelectorAll('[data-acct]')
    .forEach(el => {
      const a = acc(el.dataset.acct);
      if (!a || !isSplit(a.id) || el.querySelector('.cdli')) return;
      const s = cardSplit(a);
      el.querySelector('.grow').insertAdjacentHTML(
        'beforeend',
        `<div class="cdli"><span>💳 ${fmt(s.real, s.cur)}</span><span class="${s.cash < 0 ? 'exp' : ''}">💵 ${fmt(s.cash, s.cur)}</span></div>`
      );
    });
});

/* ---------- account page: total · on the card · cash with you ---------- */
function cardBoxHTML(a) {
  const s = cardSplit(a);
  const k = (cls, l, v, x) =>
    `<button type="button" class="kpi cdk ${cls}" ${x ? `data-cdhow="${a.id}"` : ''}><span class="l">${l}</span><span class="v ${v < 0 ? 'exp' : ''}" data-count="${v}">${fmt(v, s.cur)}</span></button>`;
  return `<div class="card cdbox" id="cdBox"><h3>${T('cdTitle')}</h3>
  <div class="cdin"><div class="cdks">${k('t', T('cdTot'), s.tot)}${k('r', '💳 ' + T('cdReal'), s.real)}${k('c', '💵 ' + T('cdCash'), s.cash, 1)}</div>
  ${s.cash < 0 ? `<div class="banner" style="margin:8px 0 0">⚠️ <div class="grow">${T('cdNeg')}</div></div>` : ''}
  <div class="row cdbtns"><button class="btn ghost sm" data-cdmv="put">⬆️ ${T('cdPut')}</button><button class="btn ghost sm" data-cdmv="take">⬇️ ${T('cdTake')}</button><button class="btn ghost sm" data-cdmv="set">✏️ ${T('cdSet')}</button></div></div></div>`;
}
function cardBind(a) {
  const box = $('cdBox');
  if (!box) return;
  box.querySelectorAll('[data-cdmv]').forEach(b => (b.onclick = () => cardMoveForm(a, b.dataset.cdmv)));
  box.querySelectorAll('[data-cdhow]').forEach(b => (b.onclick = () => cardHow(a)));
}
hook('account:after', a => {
  if (U.tab !== 'accounts' || !isSplit(a.id) || $('cdBox')) return;
  const hero = $('main').querySelector('.hero');
  hero
    ? hero.insertAdjacentHTML('afterend', cardBoxHTML(a))
    : $('main').insertAdjacentHTML('beforeend', cardBoxHTML(a));
  cardBind(a);
});

/* put / take / set — one small form */
function cardMoveForm(a, kind) {
  const s = cardSplit(a);
  const def = kind === 'put' ? Math.max(0, s.cash) : kind === 'set' ? s.cash : '';
  openModal(`<h2>${kind === 'put' ? '⬆️ ' + T('cdPut') : kind === 'take' ? '⬇️ ' + T('cdTake') : '✏️ ' + T('cdSet')}<button class="iconbtn" data-close>✕</button></h2>
  ${kind === 'set' ? `<p class="muted">${T('cdSetH')}</p>` : ''}
  <div class="grid2"><label class="f"><span>${T('amount')} (${s.cur})</span><input data-money class="i" type="text" inputmode="decimal" id="cdAmt" value="${def === '' ? '' : rnd(def, s.cur)}" style="font-weight:700;font-size:17px"></label>
  <label class="f"><span>${T('date')}</span><input class="i" type="date" id="cdDate" value="${todayS()}"></label></div>
  <div class="row"><button class="btn grow" id="cdSave">💾 ${T('save')}</button></div>`);
  $('cdSave').onclick = () => {
    const v = calc($('cdAmt').value);
    if (!(v >= 0) || (kind !== 'set' && !(v > 0))) return toast(T('invalidAmt'));
    if (kind === 'put' && v > s.cash + 1e-9 && !confirm(T('cdTooMuch', fmt(s.cash, s.cur)))) return;
    const d = $('cdDate').value || todayS();
    const mv = kind === 'put' ? -v : kind === 'take' ? v : v - s.cash;
    if (Math.abs(mv) > 1e-9) (a.cardMoves = a.cardMoves || []).push({id: uid(), d, v: rnd(mv, s.cur), k: kind});
    save();
    haptic('success');
    closeModal();
    render();
    toast(T('saved'));
  };
  setTimeout(() => $('cdAmt') && $('cdAmt').select(), 50);
}

/* tap "Cash with you": every item behind the number */
function cardHow(a) {
  const s = cardSplit(a);
  const lbl = x =>
    x.m
      ? x.m.k === 'set'
        ? '✏️ ' + T('cdSet')
        : x.v < 0
          ? '⬆️ ' + T('cdMvPut')
          : '⬇️ ' + T('cdMvTake')
      : x.t.type === 'tr'
        ? x.v > 0
          ? '↘️ ' + T('cdTrIn') + (acc(x.t.accountId) ? ' · ' + esc(nm(acc(x.t.accountId))) : '')
          : '💱 ' + esc(x.t.note || T('transfer'))
        : (x.t.type === 'inc' ? '💵 ' : '🛒 ') + esc(x.t.note || nm(cat(x.t.type, x.t.catId)) || '');
  const rows = s.items
    .map(
      x =>
        `<div class="li cdit" ${x.t ? `data-cdtx="${x.t.id}"` : ''}><div class="grow" style="min-width:0"><b>${lbl(x)}</b><div class="muted">${fdate(x.d)}</div></div><b class="${x.v < 0 ? 'exp' : 'inc'}" style="white-space:nowrap">${x.v > 0 ? '+' : ''}${fmt(x.v, s.cur)}</b>${x.m ? `<button class="iconbtn" data-cdmdel="${x.m.id}" title="${T('del')}" aria-label="${T('del')}">🗑️</button>` : ''}</div>`
    )
    .join('');
  openModal(`<h2>💵 ${T('cdCash')}<button class="iconbtn" data-close>✕</button></h2>
  <div class="cdbig ${s.cash < 0 ? 'exp' : ''}">${fmt(s.cash, s.cur)}</div>
  <p class="muted">${T('cdHow')}: ${T('cdTot')} ${fmt(s.tot, s.cur)} − 💳 ${fmt(s.real, s.cur)}</p>
  ${rows ? `<div class="list">${rows}</div>` : `<p class="muted">${T('cdNoCash', fdate(a.splitFrom || todayS()))}</p>`}`);
  const m = $('modal');
  m.querySelectorAll('[data-cdmdel]').forEach(
    b =>
      (b.onclick = e => {
        e.stopPropagation();
        if (!confirm(T('del') + '?')) return;
        a.cardMoves = (a.cardMoves || []).filter(x => x.id !== b.dataset.cdmdel);
        save();
        render();
        cardHow(a);
      })
  );
  m.querySelectorAll('[data-cdtx]').forEach(
    el =>
      (el.onclick = () => {
        const t = S.tx.find(x => x.id === el.dataset.cdtx);
        if (t) txForm(t);
      })
  );
}
