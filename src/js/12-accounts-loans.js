/* ================= Accounts tab ================= */
function renderAccounts() {
  $('title').textContent = T('titleAcc');
  if (U.acctView) return renderAccountDetail();
  const sub = U.accSub || subFirst('accounts');
  if (SUBVIEWS.accounts.length > 1) $('subtabs').innerHTML = subBarHTML('accounts', sub, 'asub');
  const view = subViewOf('accounts', sub);
  if (view) return view.render();
  let assets = 0,
    liab = 0;
  const bal = {};
  const sc = typeof accScope === 'function' ? accScope() : null;
  const inSc = a => !sc || sc(a);
  const E0 = typeof cashEnd === 'function' ? cashEnd() : null;
  S.accounts.filter(inSc).forEach(a => {
    const m = balance(a.id, E0, MAIN());
    bal[a.id] = m;
    if (isExcl(a)) return;
    if (m >= 0) assets += m;
    else liab += m;
  });
  const hl = typeof cashHeroLbl === 'function' ? cashHeroLbl() : T('netWorth');
  let h = hookHTML('accounts:top');
  h += `<div class="hero"><div data-explain="nw"><div class="lbl xp" title="${hl}"><span class="w">${hl}</span></div><div class="big" data-count="${assets + liab}">${fmt(assets + liab)}</div></div><div class="two"><div data-explain="assets"><span class="lbl xp" title="${T('assets')}"><span class="w">${T('assets')}</span></span><b>${fmt(assets)}</b></div><div data-explain="liab"><span class="lbl xp" title="${T('liab')}"><span class="w">${T('liab')}</span></span><b>${fmt(liab)}</b></div></div></div>`;
  for (const g of S.groups) {
    const l = S.accounts.filter(a => a.groupId === g.id && inSc(a));
    if (!l.length) continue;
    const inc = l.filter(a => !isExcl(a));
    const allEx = !inc.length;
    const sum = (allEx ? l : inc).reduce((s, a) => s + bal[a.id], 0);
    h += `<div class="card"><h3 data-explain="grp:${g.id}"><span>${g.icon} ${esc(nm(g))}</span> <span class="${sum < 0 ? 'exp' : 'inc'} ${allEx ? 'faded' : ''}">${fmt(sum)}</span></h3><div class="list">${l
      .map(a => {
        const b = bal[a.id];
        let extra = '';
        if (g.type === 'card' && a.limit) {
          const usedA = Math.max(0, -balance(a.id));
          const pct = Math.min(100, (usedA / a.limit) * 100);
          extra = `<div class="bar" style="margin-top:6px"><i style="width:${pct}%;background:${pct > 90 ? 'var(--crit)' : 'var(--accent)'}"></i></div><div class="muted">${T('used', fmt(usedA, a.cur), fmt(a.limit, a.cur), fmt(a.limit - usedA, a.cur))}</div>`;
        }
        if (a.loanId) {
          const Ln = loanById(a.loanId);
          if (Ln) {
            const st = loanState(Ln);
            extra = `<div class="bar" style="margin-top:6px"><i style="width:${st.pct}%;background:var(--good)"></i></div><div class="muted">${T('pctPaid', Math.floor(st.pct))}</div>`;
          }
        }
        const k = l.indexOf(a);
        const mv = U.reorder
          ? `<div class="row" style="gap:4px;flex-wrap:nowrap"><button class="mv" data-amove="${a.id}|-1" ${k === 0 ? 'disabled' : ''}>▲</button><button class="mv" data-amove="${a.id}|1" ${k === l.length - 1 ? 'disabled' : ''}>▼</button></div>`
          : '';
        return `<div class="li ${U.reorder ? '' : 'click'}" ${U.reorder ? '' : `data-acct="${a.id}"`}>${mv}<div class="grow"><b>${esc(nm(a))}</b>${extra}</div><div style="text-align:end" class="${isExcl(a) ? 'faded' : ''}" ${isExcl(a) ? `title="${T('hiddenTot')}"` : ''}><b class="${b < 0 ? 'exp' : 'inc'}">${fmt(b)}</b>${curBreak(a.id)}</div></div>`;
      })
      .join('')}</div></div>`;
  }
  h += `<div class="qa"><button class="qab pri" id="addAcct" title="${T('addAcc')}"><i>＋</i><span class="w">${T('qaAdd')}</span></button><button class="qab" id="addTransfer" title="${T('transferBtn')}"><i>💱</i><span class="w">${T('transferBtn')}</span></button><button class="qab ${U.reorder ? 'on' : ''}" id="reorderBtn" title="${T('reorder')}"><i>${U.reorder ? '✔️' : '↕️'}</i><span class="w">${U.reorder ? T('reorderDone') : T('qaOrder')}</span></button><button class="qab" id="mgGroups" title="${T('manageGroups')}"><i>🗂️</i><span class="w">${T('qaGroups')}</span></button></div>`;
  $('main').innerHTML = h;
  $('reorderBtn').onclick = () => {
    U.reorder = !U.reorder;
    render();
  };
  $('addAcct').onclick = () => acctForm();
  $('addTransfer').onclick = () => txForm({type: 'tr'});
  $('mgGroups').onclick = groupManager;
  runHooks('accounts:after');
}
function renderAccountDetail() {
  const a = acc(U.acctView);
  if (!a) {
    U.acctView = null;
    return renderAccounts();
  }
  if (a.loanId) {
    U.acctView = null;
    U.tab = 'loans';
    U.loanView = a.loanId;
    return render();
  }
  $('title').textContent = nm(a);
  const list = S.tx.filter(t => t.accountId === a.id || t.toAccountId === a.id);
  const inn = list.reduce(
    (s, x) =>
      s +
      (x.type === 'inc' && x.accountId === a.id
        ? conv(x.amount, txCur(x))
        : x.type === 'tr' && x.toAccountId === a.id
          ? conv(txToAmt(x), txToCur(x))
          : 0),
    0
  );
  const out = list.reduce(
    (s, x) =>
      s +
      (x.type === 'exp' && x.accountId === a.id
        ? conv(x.amount, txCur(x))
        : x.type === 'tr' && x.accountId === a.id
          ? conv(x.amount + (x.fee || 0), txCur(x))
          : 0),
    0
  );
  const g = grp(a.groupId);
  const bl = balance(a.id, null, MAIN());
  $('main').innerHTML =
    `<div class="row" style="margin-bottom:12px"><button class="btn ghost" id="back">${backArrow()} ${T('back')}</button><button class="btn ghost" id="editAcct">${T('editAcc')}</button>${g?.type === 'card' ? `<button class="btn ghost" id="payCard">${T('payCard')}</button>` : ''}</div>
   <div class="hero"><div class="lbl">${g?.icon || ''} ${esc(nm(g))} · <span class="w">${T('balance')}</span></div><div class="big" data-count="${bl}">${fmt(bl)}</div>${curBreak(a.id).replace('class="curbrk"', 'class="curbrk" style="color:rgba(255,255,255,.85);font-size:11.5px"')}<div class="two"><div data-explain="ain"><span class="lbl xp" title="${T('inn')}"><span class="w">${T('inn')}</span></span><b>${fmt(inn)}</b></div><div data-explain="aout"><span class="lbl xp" title="${T('out')}"><span class="w">${T('out')}</span></span><b>${fmt(out)}</b></div></div></div>${dayGroupsHTML(list)}`;
  EXPL = {list, range: null, acc: a.id};
  $('back').onclick = () => {
    U.acctView = null;
    render();
  };
  $('editAcct').onclick = () => acctForm(a);
  if ($('payCard'))
    $('payCard').onclick = () => {
      const src = S.accounts.find(x => x.groupId === 'g_bank') || S.accounts.find(x => x.id !== a.id && !x.loanId);
      txForm({
        type: 'tr',
        accountId: src?.id,
        toAccountId: a.id,
        amount: Math.max(0, -balance(a.id)) || '',
        note: T('payCard')
      });
    };
  runHooks('account:after', a);
}
function acctForm(a, gid) {
  const isNew = !a;
  a = a || {
    id: uid(),
    name: '',
    groupId: gid || S.groups.find(g => g.type !== 'loan')?.id,
    initial: 0,
    hidden: false,
    limit: 0,
    cur: MAIN()
  };
  const groupsSel = S.groups.filter(g => g.type !== 'loan');
  openModal(`<h2>${isNew ? T('newAcc') : T('editAcc')}<button class="iconbtn" data-close>✕</button></h2>
   <label class="f"><span>${T('name')}</span><input class="i" id="aName" value="${esc(nm(a))}"></label>
   <div class="grid2"><label class="f"><span>${T('group')}</span><select class="i" id="aGroup">${groupsSel.map(g => `<option value="${g.id}" ${g.id === a.groupId ? 'selected' : ''}>${g.icon} ${esc(nm(g))}</option>`).join('')}</select></label>
   <label class="f"><span>${T('defCur')}</span><select class="i" id="aCur">${curOpts(a.cur)}</select></label>
   <label class="f" style="grid-column:1/-1"><span>${T('opening')} (<b id="aCurL">${a.cur}</b>)</span><input type="text" inputmode="decimal" data-money class="i" id="aInit" value="${a.initial}"></label>
   <label class="f" style="grid-column:1/-1"><span>${T('curBal')} (<b id="aCurL2">${a.cur}</b>)</span><input type="text" inputmode="decimal" data-money class="i" id="aNow" style="font-weight:700"><small class="muted">${T('curBalH')}</small></label></div>
   <div class="f" style="margin-bottom:12px"><span class="muted" style="font-weight:600">${T('otherOpen')}</span><div id="aInits"></div><button type="button" class="btn ghost sm" id="aAddCur" style="margin-top:6px">${T('addCurBal')}</button></div>
   <label class="f" id="limWrap"><span>${T('limit')}</span><input type="text" inputmode="decimal" data-money class="i" id="aLimit" value="${a.limit || 0}"></label>
   ${hookHTML('acctForm:fields', a)}
   <label class="f"><input type="checkbox" id="aHidden" ${a.hidden ? 'checked' : ''}> ${T('excl')}</label>
   <div class="row"><button class="btn" id="aSave">${T('save')}</button>${!isNew ? `<button class="btn danger" id="aDel">${T('del')}</button>` : ''}</div>`);
  const updLim = () => ($('limWrap').style.display = grp($('aGroup').value)?.type === 'card' ? 'block' : 'none');
  updLim();
  $('aGroup').onchange = updLim;
  let inits = Object.entries(a.inits || {}).map(([c, v]) => ({c, v}));
  const readInits = () => {
    $('aInits')
      .querySelectorAll('[data-ic]')
      .forEach(el => {
        inits[+el.dataset.ic].c = el.value;
      });
    $('aInits')
      .querySelectorAll('[data-iv]')
      .forEach(el => {
        inits[+el.dataset.iv].v = el.value;
      });
  };
  const drawInits = () => {
    $('aInits').innerHTML = inits
      .map(
        (x, i) =>
          `<div class="splitln" style="grid-template-columns:130px 1fr 30px;margin-top:6px"><select class="i" data-ic="${i}">${curOpts(x.c)}</select><input class="i" type="text" inputmode="decimal" data-money data-iv="${i}" value="${x.v}"><button type="button" class="iconbtn" data-idel="${i}">✕</button></div>`
      )
      .join('');
    $('aInits')
      .querySelectorAll('[data-ic]')
      .forEach(
        el =>
          (el.onchange = () => {
            if (!ensureRate(el.value)) {
              el.value = inits[+el.dataset.ic].c;
              return;
            }
            readInits();
          })
      );
    $('aInits')
      .querySelectorAll('[data-idel]')
      .forEach(
        el =>
          (el.onclick = () => {
            readInits();
            inits.splice(+el.dataset.idel, 1);
            drawInits();
          })
      );
  };
  drawInits();
  $('aAddCur').onclick = () => {
    readInits();
    const c = POP_CURS.find(c => c !== $('aCur').value && !inits.some(x => x.c === c)) || 'USD';
    inits.push({c, v: ''});
    drawInits();
  };
  /* current balance ⇄ opening balance: opening = what you have now − the transactions' effect in that currency */
  const txNet = c => {
    if (isNew) return 0;
    const m = balances(a.id);
    return (m[c] || 0) - (c === (a.cur || MAIN()) ? +a.initial || 0 : +(a.inits || {})[c] || 0);
  };
  const syncNow = () => {
    const c = $('aCur').value;
    $('aNow').value = rnd((+$('aInit').value || 0) + txNet(c), c);
  };
  syncNow();
  $('aInit').addEventListener('input', syncNow);
  $('aNow').addEventListener('input', () => {
    const c = $('aCur').value;
    const v = $('aNow').value;
    if (v === '' || v === '-' || isNaN(+v)) return;
    $('aInit').value = rnd(+v - txNet(c), c);
  });
  $('aCur').onchange = () => {
    if (!ensureRate($('aCur').value)) {
      $('aCur').value = a.cur;
      return;
    }
    $('aCurL').textContent = $('aCurL2').textContent = $('aCur').value;
    syncNow();
  };
  $('aSave').onclick = () => {
    const name = $('aName').value.trim();
    if (!name) return toast(T('enterName'));
    if (!(a.key && name === T(a.key))) {
      a.name = name;
      delete a.key;
    }
    readInits();
    const ini = {};
    for (const x of inits) {
      const v = +x.v || 0;
      if (v && x.c !== $('aCur').value) ini[x.c] = (ini[x.c] || 0) + v;
    }
    Object.assign(a, {
      groupId: $('aGroup').value,
      cur: $('aCur').value,
      initial: +$('aInit').value || 0,
      limit: +$('aLimit').value || 0,
      hidden: $('aHidden').checked
    });
    if (Object.keys(ini).length) a.inits = ini;
    else delete a.inits;
    runHooks('acctForm:save', a);
    if (isNew) S.accounts.push(a);
    save();
    closeModal();
    render();
  };
  if ($('aDel'))
    $('aDel').onclick = () => {
      const n = S.tx.filter(t => t.accountId === a.id || t.toAccountId === a.id).length;
      if (n) return toast(T('accHasTx', n));
      if (confirm(T('delAcc'))) {
        closeModal();
        U.acctView = null;
        undoable(() => {
          S.accounts = S.accounts.filter(x => x.id !== a.id);
        });
      }
    };
}
function groupManager() {
  const work = JSON.parse(JSON.stringify(S.groups));
  const draw = () => {
    openModal(`<h2>${T('groups')}<button class="iconbtn" data-close>✕</button></h2>
    <div class="card list">${work
      .map(
        (
          g,
          i
        ) => `<div class="li"><input class="i" style="width:52px;text-align:center;padding:8px 4px" data-gicon="${i}" value="${esc(g.icon)}" title="${T('icon')}">
      <div class="grow"><input class="i" data-gname="${i}" value="${esc(nm(g))}">
      <select class="i" style="margin-top:6px;font-size:13px" data-gtype="${i}" ${g.type === 'loan' ? 'disabled' : ''}>${g.type === 'loan' ? `<option>${T('gtLoan')}</option>` : `<option value="normal" ${g.type === 'normal' ? 'selected' : ''}>${T('gtNormal')}</option><option value="card" ${g.type === 'card' ? 'selected' : ''}>${T('gtCard')}</option>`}</select>
      <div class="muted" style="margin-top:4px">${S.accounts.filter(a => a.groupId === g.id).length} · ${T('titleAcc')}</div></div>
      <div style="display:flex;flex-direction:column;gap:4px"><button class="iconbtn" data-gup="${i}" title="${T('moveUp')}">▲</button><button class="iconbtn" data-gdel="${i}" title="${T('del')}">🗑️</button></div></div>`
      )
      .join('')}</div>
    <div class="row"><button class="btn ghost" id="gAdd">＋ ${T('addGroup')}</button><button class="btn" id="gSave">${T('save')}</button></div>`);
    const keep = () =>
      work.forEach((g, i) => {
        g.icon = document.querySelector(`[data-gicon="${i}"]`).value.trim() || '📁';
        const nv = document.querySelector(`[data-gname="${i}"]`).value.trim() || T('unnamed');
        if (!(g.key && nv === T(g.key))) {
          g.name = nv;
          delete g.key;
        }
        if (g.type !== 'loan') g.type = document.querySelector(`[data-gtype="${i}"]`).value;
      });
    $('gAdd').onclick = () => {
      keep();
      work.push({id: 'g_' + uid(), name: T('newGroup'), icon: '📁', type: 'normal'});
      draw();
      const el = document.querySelector(`[data-gname="${work.length - 1}"]`);
      el.focus();
      el.select();
    };
    $('gSave').onclick = () => {
      keep();
      S.groups = work;
      save();
      closeModal();
      render();
      toast(T('groupsSaved'));
    };
    $('modal')
      .querySelectorAll('[data-gup]')
      .forEach(
        b =>
          (b.onclick = () => {
            keep();
            const i = +b.dataset.gup;
            if (i > 0) [work[i - 1], work[i]] = [work[i], work[i - 1]];
            draw();
          })
      );
    $('modal')
      .querySelectorAll('[data-gdel]')
      .forEach(
        b =>
          (b.onclick = () => {
            const g = work[+b.dataset.gdel];
            if (g.type === 'loan') return toast(T('groupSys'));
            if (S.accounts.some(a => a.groupId === g.id)) return toast(T('groupHasAcc'));
            keep();
            work.splice(+b.dataset.gdel, 1);
            draw();
          })
      );
  };
  draw();
}

/* ================= Loans tab ================= */
function renderLoans() {
  $('title').textContent = T('titleLoans');
  if (U.loanView) return renderLoanDetail();
  $('subtabs').innerHTML =
    `<button class="${U.loanFilter === 'active' ? 'on' : ''}" data-lfilter="active">${T('active')}</button><button class="${U.loanFilter === 'closed' ? 'on' : ''}" data-lfilter="closed">${T('closed')}</button>`;
  const all = S.loans.map(l => ({l, st: loanState(l)}));
  let owe = 0,
    owed = 0,
    dueM = 0;
  const mb = monthRange(now.getFullYear(), now.getMonth())[1];
  all.forEach(({l, st}) => {
    if (l.closed) return;
    if (l.kind === 'borrowed') owe += conv(st.remaining, l.cur);
    else owed += conv(st.remaining, l.cur);
    if (l.kind === 'borrowed' && !st.done)
      st.sched.forEach((r, i) => {
        if (i >= st.paidCount && r.date <= mb) dueM += conv(r.pay, l.cur);
      });
  });
  $('summary').style.display = 'grid';
  $('summary').innerHTML =
    `<div>${T('iOwe')}<b class="exp">${fmt(owe)}</b></div><div>${T('owedMe')}<b class="inc">${fmt(owed)}</b></div><div>${T('dueMonth')}<b>${fmt(dueM)}</b></div>`;
  const list = all.filter(x => (U.loanFilter === 'active' ? !(x.l.closed || x.st.done) : x.l.closed || x.st.done));
  let h = '';
  if (!list.length)
    h = `<div class="card"><div class="empty"><span class="big">🤝</span>${U.loanFilter === 'active' ? T('noLoans') : T('noClosed')}<br><br>${U.loanFilter === 'active' ? `<button class="btn" id="addLoan1">＋ ${T('addLoan')}</button>` : ''}</div></div>`;
  else
    h += list
      .map(
        ({l, st}) => `<div class="card" data-loan="${l.id}" style="cursor:pointer"><div style="padding:14px">
    <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div style="min-width:0"><b style="font-size:16px">${esc(l.name)}</b><span class="badge">${l.kind === 'borrowed' ? T('kBorrowed') : T('kLent')}</span><div class="muted">${esc(l.party || '')}</div></div><span class="status ${st.status.cls}">${st.status.label}</span></div>
    <div class="row" style="justify-content:space-between;margin:12px 0 6px"><span class="muted">${T('pctPaid', Math.floor(st.pct))}</span><b class="${l.kind === 'borrowed' ? 'exp' : 'inc'}">${fmt(st.remaining, l.cur)}</b></div>
    <div class="bar"><i style="width:${st.pct}%;background:${st.done ? 'var(--good)' : 'linear-gradient(90deg,var(--accent),var(--accent2))'}"></i></div>
    <div class="row" style="justify-content:space-between;margin-top:8px;font-size:12.5px"><span class="muted">${T('instCount')}: ${Math.min(st.paidCount, st.sched.length)}/${st.sched.length}</span>${st.next ? `<span>${T('nextDue')}: <b>${fmt(st.next.pay, l.cur)}</b> · ${fdate(st.next.date)}</span>` : ''}</div>
    </div></div>`
      )
      .join('');
  $('main').innerHTML = h;
  if ($('addLoan1')) $('addLoan1').onclick = () => loanForm();
}
function loanPayGroups(Ln) {
  const groups = {};
  S.tx
    .filter(t => t.loanId === Ln.id && (t.role === 'pay' || t.role === 'int'))
    .forEach(t => {
      const k = t.payId || t.id;
      const g = (groups[k] = groups[k] || {date: t.date, ts: t.ts || 0, prin: 0, int: 0, acc: null});
      if (t.role === 'pay') {
        g.prin += Ln.kind === 'borrowed' ? (t.toAmount != null ? t.toAmount : t.amount) : t.amount;
        g.acc = Ln.kind === 'borrowed' ? t.accountId : t.toAccountId;
      } else {
        g.int += conv(t.amount, txCur(t), Ln.cur);
        if (!g.acc) g.acc = t.accountId;
      }
      g.date = t.date;
    });
  return groups;
}
function renderLoanDetail() {
  const Ln = loanById(U.loanView);
  if (!Ln) {
    U.loanView = null;
    return renderLoans();
  }
  $('title').textContent = Ln.name;
  const st = loanState(Ln);
  const P = +Ln.principal;
  const F = v => fmt(v, Ln.cur);
  $('subtabs').innerHTML = ['schedule', 'payments', 'balanceChart']
    .map(k => `<button class="${U.loanSub === k ? 'on' : ''}" data-lsub="${k}">${T(k)}</button>`)
    .join('');
  let h = `<div class="row" style="margin-bottom:12px"><button class="btn ghost" id="lBack">${backArrow()} ${T('back')}</button>${!st.done ? `<button class="btn" data-loanpay="${Ln.id}">💵 ${Ln.kind === 'borrowed' ? T('recordPay') : T('recordRecv')}</button>` : ''}<button class="btn ghost" id="lEdit">${T('editLoan')}</button></div>
  <div class="card"><div class="loanhead">${ring(st.pct)}<div style="min-width:0;flex:1"><div class="row" style="gap:6px"><span class="badge" style="margin:0">${Ln.kind === 'borrowed' ? T('kBorrowed') : T('kLent')}</span><span class="status ${st.status.cls}">${st.status.label}</span></div>
   <div class="muted" style="margin-top:6px">${esc(Ln.party || '')}</div><div class="muted" style="margin-top:8px">${T('remaining')}</div><div style="font-size:22px;font-weight:800" class="${Ln.kind === 'borrowed' ? 'exp' : 'inc'}" data-count="${st.remaining}">${F(st.remaining)}</div>
   ${st.next ? `<div style="margin-top:6px;font-size:13px">${T('nextDue')}: <b>${F(st.next.pay)}</b> · ${fdate(st.next.date)} <span class="muted">(${dueText(st.status)})</span></div>` : ''}</div></div>
   <div class="stats"><div><span>${T('principal')}</span><b>${F(P)}</b></div><div><span>${T('paid')}</span><b class="inc">${F(st.prinPaid)}</b></div><div><span>${T('instCount')}</span><b>${Math.min(st.paidCount, st.sched.length)} / ${st.sched.length}</b></div>
   <div><span>${T('intPaid')}</span><b>${F(st.intPaid)}</b></div><div><span>${T('totalInt')}</span><b>${F(st.totalInt)}</b></div><div><span>${T('payoff')}</span><b>${st.done ? '✅' : st.payoff ? fdate(st.payoff) : '—'}</b></div></div></div>`;
  if (U.loanSub === 'schedule') {
    const tdy = todayS();
    const N = v => '\u2066' + numStr(v, decOf(Ln.cur)) + '\u2069';
    const cur = `<div class="muted" style="font-weight:400">${esc(curSym(Ln.cur))}</div>`;
    h += `<div class="card tscroll"><table class="t sched"><tr><th>${T('instNo')}</th><th>${T('due')}</th><th class="r">${T('installment')}${cur}</th><th class="r">${T('principalPart')}${cur}</th><th class="r">${T('interestPart')}${cur}</th><th class="r">${T('remaining')}${cur}</th><th></th></tr>${st.sched
      .map((r, i) => {
        const isPaid = i < st.paidCount || st.done;
        const s = isPaid
          ? ['✅', T('stPaid')]
          : r.date < tdy
            ? ['⏰', T('stOver')]
            : daysBetween(tdy, r.date) <= 5
              ? ['🔔', T('stSoon')]
              : ['·', T('stUp')];
        return `<tr style="${isPaid ? 'opacity:.55' : i === st.paidCount ? 'background:color-mix(in srgb,var(--accent) 9%,transparent);font-weight:700' : ''}"><td>${r.n}</td><td style="white-space:nowrap">${fdate(r.date)}</td><td class="r">${N(r.pay)}</td><td class="r">${N(r.prin)}</td><td class="r">${N(r.int)}</td><td class="r">${N(r.bal)}</td><td title="${s[1]}">${s[0]}</td></tr>`;
      })
      .join('')}
      <tr><th colspan="2">${T('totalCost')}</th><th class="r">${N(st.sched.reduce((s, r) => s + r.pay, 0))}</th><th class="r">${N(st.sched.reduce((s, r) => s + r.prin, 0))}</th><th class="r">${N(st.totalInt)}</th><th></th><th></th></tr></table></div>`;
  } else if (U.loanSub === 'payments') {
    const groups = loanPayGroups(Ln);
    const ks = Object.keys(groups).sort(
      (a, b) => groups[b].date.localeCompare(groups[a].date) || groups[b].ts - groups[a].ts
    );
    h += ks.length
      ? `<div class="card list">${ks
          .map(k => {
            const g = groups[k];
            return `<div class="li"><div class="ic" style="${chipBg('var(--good)')}">✅</div><div class="grow"><b>${F(g.prin + g.int)}</b><div class="muted">${fdate(g.date)} · ${esc(nm(acc(g.acc)))}${g.int ? ` · ${T('interestPart')} ${F(g.int)}` : ''}</div></div><button class="iconbtn" data-delpay="${k}" title="${T('del')}">🗑️</button></div>`;
          })
          .join('')}</div>`
      : `<div class="card"><div class="empty">${T('noPays')}</div></div>`;
  } else {
    const planned = [P, ...st.sched.map(r => r.bal)];
    const groups = loanPayGroups(Ln);
    const ks = Object.keys(groups).sort(
      (a, b) => groups[a].date.localeCompare(groups[b].date) || groups[a].ts - groups[b].ts
    );
    const before = Math.min(+Ln.paidBefore || 0, st.sched.length);
    const actual = planned.slice(0, before + 1);
    let b = actual[actual.length - 1];
    ks.forEach(k => {
      b = Math.max(0, b - groups[k].prin);
      actual.push(b);
    });
    h += `<div class="card"><h3>${T('balanceChart')}</h3><div class="legend" style="padding-top:10px"><span><i style="background:var(--s1)"></i>${T('actual')}</span><span><i class="dash"></i>${T('planned')}</span></div><div class="chartwrap">${lineChart(planned, actual)}</div></div>`;
  }
  h += `<div class="row"><button class="btn ghost sm" id="lClose">${Ln.closed ? T('reopen') : T('closeLoan')}</button><button class="btn danger sm" id="lDel">${T('delLoan')}</button></div>`;
  $('main').innerHTML = h;
  $('lBack').onclick = () => {
    U.loanView = null;
    render();
  };
  $('lEdit').onclick = () => loanForm(Ln);
  $('lClose').onclick = () => {
    Ln.closed = !Ln.closed;
    save();
    render();
  };
  $('lDel').onclick = () => {
    if (!confirm(T('delLoanQ'))) return;
    U.loanView = null;
    undoable(() => {
      S.tx = S.tx.filter(t => t.loanId !== Ln.id && t.accountId !== Ln.accountId && t.toAccountId !== Ln.accountId);
      S.accounts = S.accounts.filter(a => a.id !== Ln.accountId);
      S.loans = S.loans.filter(l => l.id !== Ln.id);
    });
  };
  $('main')
    .querySelectorAll('[data-delpay]')
    .forEach(
      b =>
        (b.onclick = () => {
          const k = b.dataset.delpay;
          undoable(() => {
            const L2 = loanById(Ln.id);
            S.tx = S.tx.filter(t => !(t.loanId === L2.id && (t.payId === k || t.id === k)));
            if (L2.closed && loanState(L2).remaining > 0.005) L2.closed = false;
          });
        })
    );
}
function loanForm(Ln) {
  const isNew = !Ln;
  const w = Ln
    ? JSON.parse(JSON.stringify(Ln))
    : {
        id: uid(),
        kind: 'borrowed',
        name: '',
        party: '',
        principal: '',
        rate: '',
        method: 'none',
        term: 12,
        freq: 'monthly',
        first: addPeriod(todayS(), 'monthly'),
        inst: '',
        paidBefore: 0,
        payAcc: firstPlainAcc(),
        disburse: true,
        disbAcc: firstPlainAcc(),
        closed: false,
        cur: MAIN()
      };
  const autoTxt = () => plain(+w.principal > 0 && +w.term > 0 ? fmt(loanAutoInst(w), w.cur) : '—');
  const draw = () => {
    openModal(`<h2>${isNew ? T('newLoan') : T('editLoanT')}<button class="iconbtn" data-close>✕</button></h2>
    <div class="seg"><button class="${w.kind === 'borrowed' ? 'on exp' : ''}" data-lk="borrowed">${T('borrowed')}</button><button class="${w.kind === 'lent' ? 'on inc' : ''}" data-lk="lent">${T('lent')}</button></div>
    <div class="grid2"><label class="f"><span>${T('loanName')}</span><input class="i" id="lName" value="${esc(w.name)}" placeholder="${T('loanNamePh')}"></label>
    <label class="f"><span>${T('party')}</span><input class="i" id="lParty" value="${esc(w.party)}" placeholder="${T('partyPh')}"></label>
    <label class="f"><span>${T('principal')}</span><div class="row" style="flex-wrap:nowrap"><input type="text" inputmode="decimal" data-money class="i" id="lP" value="${w.principal}"><select class="i" id="lCur" style="width:92px">${curOpts(w.cur)}</select></div></label>
    <label class="f"><span>${T('term')}</span><input class="i" id="lN" type="number" min="1" value="${w.term}"></label>
    <label class="f"><span>${T('method')}</span><select class="i" id="lM"><option value="none">${T('mNone')}</option><option value="amort">${T('mAmort')}</option><option value="flat">${T('mFlat')}</option></select></label>
    <label class="f" id="rateWrap"><span>${T('rate')}</span><input class="i" id="lR" type="number" step="any" value="${w.rate}"></label>
    <label class="f"><span>${T('freqL')}</span><select class="i" id="lF">${['monthly', 'weekly', 'quarterly', 'yearly'].map(f => `<option value="${f}" ${f === w.freq ? 'selected' : ''}>${T('f_' + f)}</option>`).join('')}</select></label>
    <label class="f"><span>${T('firstDue')}</span><input class="i" id="lFirst" type="date" value="${w.first}"></label></div>
    <label class="f"><span>${T('installment')}</span><input type="text" inputmode="decimal" data-money class="i" id="lInst" value="${w.inst}" placeholder="${esc(T('instAuto', autoTxt()))}"></label>
    <label class="f"><span>${T('payAcc')}</span><select class="i" id="lPayAcc">${accOpts(w.payAcc, true)}</select></label>
    ${
      isNew
        ? `<label class="f"><input type="checkbox" id="lDisb" ${w.disburse ? 'checked' : ''}> ${w.kind === 'borrowed' ? T('disbB') : T('disbL')}</label>
    <label class="f" id="disbWrap"><span>${T('disbAcc')}</span><select class="i" id="lDisbAcc">${accOpts(w.disbAcc, true)}</select></label>
    <label class="f" id="paidWrap"><span>${T('alreadyPaid')}</span><input class="i" id="lPaid" type="number" min="0" value="${w.paidBefore || 0}"></label>`
        : ''
    }
    <div class="row"><button class="btn" id="lSave">${T('save')}</button></div>`);
    $('lM').value = w.method;
    const vis = () => {
      $('rateWrap').style.visibility = $('lM').value === 'none' ? 'hidden' : 'visible';
      if (isNew) {
        const d = $('lDisb').checked;
        $('disbWrap').style.display = d ? 'block' : 'none';
        $('paidWrap').style.display = d ? 'none' : 'block';
      }
    };
    vis();
    const keep = () => {
      w.name = $('lName').value.trim();
      w.party = $('lParty').value.trim();
      w.principal = $('lP').value;
      w.cur = $('lCur').value;
      w.term = $('lN').value;
      w.method = $('lM').value;
      w.rate = $('lR').value;
      w.freq = $('lF').value;
      w.first = $('lFirst').value;
      w.inst = $('lInst').value;
      w.payAcc = $('lPayAcc').value;
      if (isNew) {
        w.disburse = $('lDisb').checked;
        w.disbAcc = $('lDisbAcc').value;
        w.paidBefore = +$('lPaid').value || 0;
      }
    };
    $('lCur').addEventListener('change', e => {
      if (!ensureRate(e.target.value)) e.target.value = w.cur;
    });
    ['lP', 'lN', 'lM', 'lR', 'lF', 'lCur'].forEach(id =>
      $(id).addEventListener('input', () => {
        keep();
        if (w.method === 'none') w.rate = '';
        $('lInst').placeholder = T('instAuto', autoTxt());
        vis();
      })
    );
    if (isNew) $('lDisb').onchange = vis;
    $('modal')
      .querySelectorAll('[data-lk]')
      .forEach(
        b =>
          (b.onclick = () => {
            keep();
            w.kind = b.dataset.lk;
            draw();
          })
      );
    $('lSave').onclick = () => {
      keep();
      if (!w.name || !(+w.principal > 0) || !(+w.term >= 1)) return toast(T('fillLoan'));
      if (!w.first) return toast(T('pickDate'));
      w.principal = +w.principal;
      w.term = Math.round(+w.term);
      w.rate = w.method === 'none' ? 0 : +w.rate || 0;
      w.inst = +w.inst > 0 ? +w.inst : '';
      const sign = w.kind === 'borrowed' ? -1 : 1;
      if (isNew) {
        const a = {
          id: uid(),
          name: w.name,
          groupId: S.groups.find(g => g.type === 'loan').id,
          initial: 0,
          hidden: true,
          limit: 0,
          loanId: w.id,
          cur: w.cur
        };
        S.accounts.push(a);
        w.accountId = a.id;
        if (w.disburse) {
          w.paidBefore = 0;
          const tx = {
            id: uid(),
            type: 'tr',
            date: todayS(),
            amount: w.principal,
            loanId: w.id,
            role: 'disb',
            ts: Date.now()
          };
          if (w.kind === 'borrowed') {
            tx.accountId = a.id;
            tx.toAccountId = w.disbAcc;
            tx.note = T('loanDisbNote', w.name);
            if (accCur(w.disbAcc) !== w.cur)
              tx.toAmount = rnd(conv(w.principal, w.cur, accCur(w.disbAcc)), accCur(w.disbAcc));
          } else {
            tx.accountId = w.disbAcc;
            tx.toAccountId = a.id;
            tx.note = T('loanGiveNote', w.name);
            if (accCur(w.disbAcc) !== w.cur) {
              tx.amount = rnd(conv(w.principal, w.cur, accCur(w.disbAcc)), accCur(w.disbAcc));
              tx.toAmount = w.principal;
            }
          }
          S.tx.push(tx);
          w.disbTxId = tx.id;
        } else {
          const sch = loanSchedule(w);
          const k = Math.min(w.paidBefore, sch.length);
          a.initial = sign * (k ? sch[k - 1].bal : w.principal);
        }
        delete w.disburse;
        delete w.disbAcc;
        S.loans.push(w);
      } else {
        const a = acc(w.accountId);
        if (a) {
          a.name = w.name;
          a.cur = w.cur;
        }
        const dt = S.tx.find(t => t.id === w.disbTxId);
        if (dt) {
          const oc = dt.accountId === w.accountId ? accCur(dt.toAccountId) : accCur(dt.accountId);
          if (dt.accountId === w.accountId || (w.kind === 'borrowed' && dt.toAccountId === w.accountId)) {
            dt.amount = w.principal;
            if (oc !== w.cur) dt.toAmount = rnd(conv(w.principal, w.cur, oc), oc);
            else delete dt.toAmount;
          } else {
            dt.amount = oc !== w.cur ? rnd(conv(w.principal, w.cur, oc), oc) : w.principal;
            if (oc !== w.cur) dt.toAmount = w.principal;
            else delete dt.toAmount;
          }
          if (w.kind === 'borrowed') {
            if (dt.accountId !== w.accountId) {
              [dt.accountId, dt.toAccountId] = [dt.toAccountId, dt.accountId];
            }
          } else if (dt.toAccountId !== w.accountId) {
            [dt.accountId, dt.toAccountId] = [dt.toAccountId, dt.accountId];
          }
        } else if (a) {
          const sch = loanSchedule(w);
          const k = Math.min(+w.paidBefore || 0, sch.length);
          a.initial = sign * (k ? sch[k - 1].bal : w.principal);
        }
        Object.assign(Ln, w);
      }
      save();
      closeModal();
      U.tab = 'loans';
      U.loanView = w.id;
      render();
      toast(T('loanSaved'));
    };
  };
  draw();
}
function payForm(loanId) {
  const Ln = loanById(loanId);
  const st = loanState(Ln);
  if (st.done) return;
  const ppy = PPY[Ln.freq || 'monthly'];
  const sugInt =
    Ln.method === 'amort'
      ? (st.remaining * (+Ln.rate || 0)) / 100 / ppy
      : Ln.method === 'flat'
        ? (+Ln.principal * (+Ln.rate || 0)) / 100 / ppy
        : 0;
  const F = v => fmt(v, Ln.cur);
  const rd = v => rnd(v, Ln.cur);
  const int = rd(sugInt);
  const total = rd(Math.min(st.next.pay, st.remaining + int));
  openModal(`<h2>${T('payTitle', esc(Ln.name))}<button class="iconbtn" data-close>✕</button></h2>
   <div class="banner" style="background:var(--surface-2);border-color:var(--border)"><div class="grow">${T('remaining')}: <b>${F(st.remaining)}</b><div class="muted">${T('nextDue')}: #${st.next.n} · ${fdate(st.next.date)} · ${F(st.next.pay)}</div></div></div>
   <div class="grid2"><label class="f"><span>${T('date')}</span><input class="i" type="date" id="pDate" value="${todayS()}"></label>
   <label class="f"><span>${Ln.kind === 'borrowed' ? T('payFrom') : T('recvInto')}</span><select class="i" id="pAcc">${accOpts(Ln.payAcc || firstPlainAcc(), true)}</select></label>
   <label class="f"><span>${T('payTotal')} (${Ln.cur})</span><input type="text" inputmode="decimal" data-money class="i" type="text" id="pTot" value="${total}" style="font-weight:700;font-size:17px"></label>
   <label class="f"><span>${T('interestPart')}</span><input type="text" inputmode="decimal" data-money class="i" id="pInt" value="${int}" ${Ln.method === 'none' ? 'disabled' : ''}></label></div>
   <div class="card" style="padding:10px 14px;box-shadow:none"><div class="row" style="justify-content:space-between"><span>${T('principalPart')}</span><b id="pPrin"></b></div><div class="bar" style="margin-top:8px"><i id="pBar"></i></div></div>
   <div class="muted" style="margin-bottom:12px">${T('payHint')}</div>
   <div class="row"><button class="btn block" id="pSave">${T('save')}</button></div>`);
  const upd = () => {
    const tt = calc($('pTot').value) || 0;
    const ii = +$('pInt').value || 0;
    const pr = Math.max(0, tt - ii);
    $('pPrin').textContent = F(pr);
    $('pPrin').className = pr > st.remaining + 1e-6 ? 'exp' : '';
    const after = Math.max(0, st.remaining - pr);
    $('pBar').style.width = Math.min(100, ((+Ln.principal - after) / +Ln.principal) * 100) + '%';
    $('pBar').style.background = 'var(--good)';
  };
  upd();
  $('pTot').oninput = upd;
  $('pInt').oninput = upd;
  $('pSave').onclick = () => {
    const tt = calc($('pTot').value);
    const ii = Math.max(0, +$('pInt').value || 0);
    const date = $('pDate').value;
    const accId = $('pAcc').value;
    if (!(tt > 0)) return toast(T('invalidAmt'));
    if (!date) return toast(T('pickDate'));
    const pr = rd(tt - ii);
    if (pr < 0) return toast(T('invalidAmt'));
    if (pr > st.remaining + 1e-6) return toast(plain(T('overRemain', F(st.remaining))));
    const payId = uid();
    const ts = Date.now();
    const tr = {id: uid(), type: 'tr', date, amount: pr, loanId: Ln.id, role: 'pay', payId, ts};
    const pc = accCur(accId);
    const X = v => rnd(conv(v, Ln.cur, pc), pc);
    if (Ln.kind === 'borrowed') {
      tr.accountId = accId;
      tr.toAccountId = Ln.accountId;
      tr.note = T('loanPayNote', Ln.name);
      if (pc !== Ln.cur) {
        tr.amount = X(pr);
        tr.toAmount = pr;
      }
    } else {
      tr.accountId = Ln.accountId;
      tr.toAccountId = accId;
      tr.note = T('loanRecvNote', Ln.name);
      if (pc !== Ln.cur) tr.toAmount = X(pr);
    }
    S.tx.push(tr);
    if (ii > 0) {
      const ty = Ln.kind === 'borrowed' ? 'exp' : 'inc';
      S.tx.push({
        id: uid(),
        type: ty,
        date,
        amount: pc !== Ln.cur ? X(ii) : rd(ii),
        accountId: accId,
        catId: loanIntCat(ty),
        loanId: Ln.id,
        role: 'int',
        payId,
        note: Ln.name,
        ts
      });
    }
    Ln.payAcc = accId;
    const after = loanState(Ln);
    if (after.done) Ln.closed = true;
    save();
    closeModal();
    render();
    toast(after.done ? T('paidOffMsg') : T('payDone'));
  };
}
