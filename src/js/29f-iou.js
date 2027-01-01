/* ================= Loans between accounts =================
   A transfer with t.iou: the receiving account owes the money back (core: isIou, iouPairs, iouSum, accTotal in 02).
   Sending money back the other way with the same switch pays it off. Each account shows its total money
   = cash in it + lent − borrowed. Between two accounts of one person it cancels out in that person's totals. */
Object.assign(I18N.en, {
  iuSw: '🤝 Loan between accounts',
  iuSwH: 'The receiving account owes this money back.',
  iuLend: '{0} lends {1} {2}.',
  iuRepay: '{0} pays back {1} to {2} (owes {3}).',
  iuRepayAll: '{0} pays back all it owes {1} ({2}).',
  iuOver: '{0} pays back {1} and lends {2} more.',
  iuTitle: 'Between accounts',
  iuTot: 'Total money',
  iuCash: 'Cash in the account',
  iuLent: 'Lent to accounts',
  iuBor: 'Borrowed from accounts',
  iuOwesMe: 'owes this account',
  iuIOwe: 'this account owes',
  iuCollect: 'Get it back',
  iuPay: 'Pay back',
  iuLendB: 'Lend to an account',
  iuBorB: 'Borrow from an account',
  iuNone: 'No loans with other accounts.',
  iuLi: '💵 {0} · 🤝 {1}',
  iuNoteL: 'Loan',
  iuNoteR: 'Paid back',
  iuHow: 'Total money = cash in the account + what other accounts owe it − what it owes them.'
});
Object.assign(I18N.ar, {
  iuSw: '🤝 قرض بين الحسابات',
  iuSwH: 'الحساب المستلم يجب أن يُرجع هذا المبلغ.',
  iuLend: '{0} يُقرض {1} مبلغ {2}.',
  iuRepay: '{0} يسدّد {1} إلى {2} (عليه {3}).',
  iuRepayAll: '{0} يسدّد كل ما عليه لـ {1} ({2}).',
  iuOver: '{0} يسدّد {1} ويُقرض {2} إضافية.',
  iuTitle: 'بين الحسابات',
  iuTot: 'مجموع المال',
  iuCash: 'النقد في الحساب',
  iuLent: 'أقرض حسابات',
  iuBor: 'اقترض من حسابات',
  iuOwesMe: 'عليه لهذا الحساب',
  iuIOwe: 'على هذا الحساب له',
  iuCollect: 'استرداد',
  iuPay: 'سداد',
  iuLendB: 'إقراض حساب',
  iuBorB: 'اقتراض من حساب',
  iuNone: 'لا توجد قروض مع حسابات أخرى.',
  iuLi: '💵 {0} · 🤝 {1}',
  iuNoteL: 'قرض',
  iuNoteR: 'سداد',
  iuHow: 'مجموع المال = النقد في الحساب + ما على الحسابات الأخرى له − ما عليه لها.'
});
const iuOk = id => {
  const a = id && !String(id).startsWith('as:') && acc(id);
  return !!(a && !a.loanId);
};

/* ---------- transfer form: the switch and what it will do ---------- */
hook('txForm:fields', (t, type) => (type === 'tr' ? `<div id="tIouRow" class="iurow"></div>` : ''));
function iouHint(t) {
  const from = $('tAcc') && $('tAcc').value,
    to = $('tTo') && $('tTo').value;
  if (!iuOk(from) || !iuOk(to) || from === to) return '';
  const amt = calc(($('tAmt') && $('tAmt').value) || '') || 0;
  const v = amt ? conv(amt, ($('tCur') && $('tCur').value) || accCur(from)) : 0;
  /* what "from" owes "to" now, leaving out this transfer when editing it */
  const owes = -(iouPairs(from, null, t.id)[to] || 0);
  const A = esc(nm(acc(from))),
    B = esc(nm(acc(to)));
  if (owes > 0.005 && v) {
    if (Math.abs(v - owes) < 0.5) return T('iuRepayAll', A, B, fmt(owes));
    if (v < owes) return T('iuRepay', A, fmt(v), B, fmt(owes));
    return T('iuOver', A, fmt(owes), fmt(v - owes));
  }
  return v ? T('iuLend', A, B, fmt(v)) : T('iuSwH');
}
hook('txForm:bind', (t, type) => {
  const row = $('tIouRow');
  if (!row) return;
  const sync = () => {
    if ($('tIou')) t.iou = $('tIou').checked;
    const from = $('tAcc') && $('tAcc').value,
      to = $('tTo') && $('tTo').value;
    if (!iuOk(from) || !iuOk(to) || from === to) {
      row.innerHTML = '';
      row.style.display = 'none';
      return;
    }
    row.style.display = '';
    row.innerHTML = `<label class="cdchk"><input type="checkbox" id="tIou" ${t.iou ? 'checked' : ''}> <span><b>${T('iuSw')}</b>${t.iou ? `<br><small class="muted">${iouHint(t)}</small>` : ''}</span></label>`;
    $('tIou').onchange = sync;
  };
  sync();
  $('tAcc').addEventListener('change', sync);
  if ($('tTo')) $('tTo').addEventListener('change', sync);
  if ($('tAmt')) $('tAmt').addEventListener('input', () => t.iou && sync());
});
hook('txForm:keep', t => {
  if ($('tIou')) t.iou = $('tIou').checked;
});
hook('txForm:build', (t, o, type) => {
  if (type === 'tr' && t.iou && iuOk(o.accountId) && iuOk(o.toAccountId)) o.iou = 1;
});

/* ---------- accounts list: cash and loans under the name (the number shown is the total) ---------- */
hook('accounts:after', () => {
  if (U.tab !== 'accounts' || U.acctView) return;
  $('main')
    .querySelectorAll('[data-acct]')
    .forEach(el => {
      if (el.querySelector('.iuli')) return;
      const s = iouSum(el.dataset.acct, typeof cashEnd === 'function' ? cashEnd() : null);
      if (!s.lent && !s.borrowed) return;
      const bits = [];
      if (s.lent) bits.push(`<span class="inc">↗ ${fmt(s.lent)}</span>`);
      if (s.borrowed) bits.push(`<span class="exp">↙ ${fmt(s.borrowed)}</span>`);
      el.querySelector('.grow').insertAdjacentHTML(
        'beforeend',
        `<div class="iuli muted">💵 ${fmt(balance(el.dataset.acct, null, MAIN()))} · 🤝 ${bits.join(' · ')}</div>`
      );
    });
});

/* ---------- account page: total · cash · lent · borrowed, and each other account ---------- */
function iouBoxHTML(a) {
  const p = iouPairs(a.id),
    s = iouSum(a.id),
    cash = balance(a.id, null, MAIN());
  const k = (cls, l, v) =>
    `<div class="kpi cdk ${cls}"><span class="l">${l}</span><span class="v ${v < 0 ? 'exp' : ''}" data-count="${v}">${fmt(v)}</span></div>`;
  const rows = Object.entries(p)
    .sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))
    .map(([id, v]) => {
      const o = acc(id);
      return `<div class="li"><div class="grow" style="min-width:0"><b>${esc(o ? nm(o) : '?')}</b><div class="muted">${T(v > 0 ? 'iuOwesMe' : 'iuIOwe')}</div></div><div style="text-align:end"><b class="${v > 0 ? 'inc' : 'exp'}">${fmt(Math.abs(v))}</b><div><button class="btn ghost sm" data-iupay="${id}">${v > 0 ? '↩️ ' + T('iuCollect') : '💸 ' + T('iuPay')}</button></div></div></div>`;
    })
    .join('');
  return `<div class="card iubox" id="iuBox"><h3><span>🤝 ${T('iuTitle')}</span></h3>
  <div class="cdin"><div class="cdks">${k('t', T('iuTot'), cash + s.net)}${k('r', '💵 ' + T('iuCash'), cash)}${k('c', '↗ ' + T('iuLent'), s.lent)}${k('c', '↙ ' + T('iuBor'), -s.borrowed)}</div>
  <div class="muted" style="font-size:12px;margin-top:6px">${T('iuHow')}</div></div>
  <div class="list">${rows || `<div class="li muted">${T('iuNone')}</div>`}</div>
  <div class="row cdbtns" style="padding:10px 14px"><button class="btn ghost sm" data-iunew="lend">↗ ${T('iuLendB')}</button><button class="btn ghost sm" data-iunew="bor">↙ ${T('iuBorB')}</button></div></div>`;
}
function iouOther(a) {
  const o = S.accounts.find(x => x.id !== a.id && !x.loanId);
  return o ? o.id : '';
}
hook('account:after', a => {
  if (U.tab !== 'accounts' || a.loanId || $('iuBox')) return;
  if (S.accounts.filter(x => !x.loanId).length < 2) return;
  /* the big number on top is the total money too, as in the list */
  const s0 = iouSum(a.id);
  const big = $('main').querySelector('.hero .big');
  if (big && (s0.lent || s0.borrowed)) {
    const tot = accTotal(a.id);
    big.dataset.count = tot;
    big.textContent = fmt(tot);
    const w = $('main').querySelector('.hero .lbl .w');
    if (w) w.textContent = T('iuTot');
  }
  const anchor = $('cdBox') || $('main').querySelector('.hero');
  anchor
    ? anchor.insertAdjacentHTML('afterend', iouBoxHTML(a))
    : $('main').insertAdjacentHTML('beforeend', iouBoxHTML(a));
  const box = $('iuBox');
  box.querySelectorAll('[data-iupay]').forEach(
    b =>
      (b.onclick = () => {
        const o = b.dataset.iupay,
          v = iouPairs(a.id)[o] || 0;
        /* v > 0: the other account pays this one; v < 0: this account pays the other */
        const from = v > 0 ? o : a.id,
          to = v > 0 ? a.id : o;
        const cur = accCur(from);
        txForm({
          type: 'tr',
          accountId: from,
          toAccountId: to,
          iou: 1,
          cur,
          amount: rnd(conv(Math.abs(v), MAIN(), cur), cur),
          note: T('iuNoteR')
        });
      })
  );
  box.querySelectorAll('[data-iunew]').forEach(
    b =>
      (b.onclick = () => {
        const lend = b.dataset.iunew === 'lend',
          o = iouOther(a);
        txForm({type: 'tr', accountId: lend ? a.id : o, toAccountId: lend ? o : a.id, iou: 1, note: T('iuNoteL')});
      })
  );
});
