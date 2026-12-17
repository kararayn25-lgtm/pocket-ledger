/* ---------- item 12: "Today" — the home view: today's spending against what you can spend, what's coming, quick add ---------- */
Object.assign(I18N.en, {
  today: 'Today',
  tdHi: ['Good night', 'Good morning', 'Good afternoon', 'Good evening'],
  tdSpent: 'Spent today',
  tdCan: 'You can spend today',
  tdUsual: 'Your usual day',
  tdOver: 'Over today’s allowance by {0}',
  tdLeftM: '{0} left this month · {1} days',
  tdComing: 'Coming up (7 days)',
  tdNone: 'Nothing due this week. 👌',
  tdQuick: 'Quick add',
  tdList: 'Shopping list',
  tdListN: '{0} items due',
  tdTodayTx: 'Today’s transactions',
  tdNoTx: 'No transactions today yet.',
  tdIn: 'in {0} d',
  tdToday: 'today',
  tdLate: '{0} d late',
  tdBills: 'Bills',
  tdLoan: 'Loan'
});
Object.assign(I18N.ar, {
  today: 'اليوم',
  tdHi: ['تصبح على خير', 'صباح الخير', 'نهارك سعيد', 'مساء الخير'],
  tdSpent: 'صرفت اليوم',
  tdCan: 'تستطيع صرف اليوم',
  tdUsual: 'يومك المعتاد',
  tdOver: 'تجاوزت حدّ اليوم بـ {0}',
  tdLeftM: 'باقي {0} هذا الشهر · {1} يوماً',
  tdComing: 'القادم (7 أيام)',
  tdNone: 'لا شيء مستحق هذا الأسبوع. 👌',
  tdQuick: 'إضافة سريعة',
  tdList: 'قائمة التسوق',
  tdListN: '{0} أصناف مستحقة',
  tdTodayTx: 'معاملات اليوم',
  tdNoTx: 'لا معاملات اليوم بعد.',
  tdIn: 'بعد {0} يوم',
  tdToday: 'اليوم',
  tdLate: 'متأخر {0} يوم',
  tdBills: 'فواتير',
  tdLoan: 'قرض'
});
SUBI.today = '☀️';
ICC.sun = '--s4';
function todayData() {
  const td = todayS(),
    now0 = new Date();
  const y = now0.getFullYear(),
    m = now0.getMonth();
  const tl = S.tx.filter(t => t.date === td),
    spent = tl.filter(t => t.type === 'exp').reduce((a, t) => a + conv(t.amount, txCur(t)), 0);
  const [ma, mb] = monthRange(y, m);
  const mt = txIn(ma, mb).filter(t => t.type === 'exp');
  const daysLeft = Math.max(1, Math.round((parseD(mb) - parseD(td)) / 864e5) + 1);
  let budT = 0;
  for (const k in S.budgets) budT += +S.budgets[k] || 0;
  let allow = null,
    leftM = null;
  if (budT > 0) {
    const ids = new Set(Object.keys(S.budgets));
    const sp = mt.filter(t => ids.has(t.catId) && t.date < td).reduce((a, t) => a + conv(t.amount, txCur(t)), 0);
    leftM = budT - sp;
    allow = Math.max(0, leftM / daysLeft);
  }
  /* no budgets: compare with your usual day over the last 90 days */
  const d90 = ymd(new Date(Date.now() - 90 * 864e5));
  const past = S.tx.filter(t => t.type === 'exp' && t.date >= d90 && t.date < td && !t.loanId);
  const usual = past.reduce((a, t) => a + conv(t.amount, txCur(t)), 0) / 90;
  const coming = [];
  const lim = ymd(new Date(parseD(td).getTime() + 7 * 864e5));
  for (const r of S.recurring || []) {
    if (!r.active || !r.next || r.next > lim) continue;
    const c = r.tpl.type !== 'tr' ? cat(r.tpl.type, r.tpl.catId) : null;
    coming.push({
      d: r.next,
      name: r.tpl.note || nm(c) || T('transfer'),
      amt: conv(+r.tpl.amount || 0, r.tpl.cur || MAIN()),
      icon: c ? c.icon : '🔁',
      inc: r.tpl.type === 'inc',
      kind: 'rec'
    });
  }
  for (const l of S.loans || []) {
    if (l.closed) continue;
    let st;
    try {
      st = loanState(l);
    } catch (e) {
      continue;
    }
    if (st.done || !st.next || st.status.days === null || st.status.days > 7 || st.status.days <= 5) continue;
    /* ≤5 days: already a banner above */ coming.push({
      d: st.next.date,
      name: l.name,
      amt: conv(st.next.pay, l.cur || MAIN()),
      icon: '🤝',
      kind: 'loan',
      id: l.id
    });
  }
  coming.sort((a, b) => (a.d < b.d ? -1 : 1));
  let sm = null;
  try {
    const x = smartData();
    const due = x.list.filter(i => !i.muted && !i.snoozed && !i.doneToday && i.left <= 0 && i.kind !== 'exp');
    if (due.length) sm = due;
  } catch (e) {}
  /* quick add: what you add most often, by note + category */
  const fq = {};
  S.tx.slice(-400).forEach(t => {
    if (t.type !== 'exp' || !t.note || t.recId || t.loanId) return;
    const k = t.catId + '|' + NK(t.note);
    const e = (fq[k] = fq[k] || {n: 0, t});
    e.n++;
    if (t.date >= e.t.date) e.t = t;
  });
  const quick = Object.values(fq)
    .filter(e => e.n >= 2)
    .sort((a, b) => b.n - a.n)
    .slice(0, 4)
    .map(e => e.t);
  return {td, tl, spent, allow, leftM, daysLeft, usual, coming, sm, quick};
}
function renderToday() {
  const d = todayData(),
    h = new Date().getHours();
  const hi = T('tdHi')[h < 5 ? 0 : h < 12 ? 1 : h < 17 ? 2 : 3];
  const ref = d.allow != null ? d.allow : d.usual;
  const pct = ref > 0 ? Math.min(1.25, d.spent / ref) : 0;
  const over = d.allow != null && d.spent > d.allow;
  const ring = `<svg viewBox="0 0 120 120" class="tdring" role="img" aria-label="${Math.round(pct * 100)}%"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--surface-2)" stroke-width="12"/><circle cx="60" cy="60" r="50" fill="none" stroke="${over ? 'var(--exp)' : 'var(--accent)'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(Math.min(1, pct) * 314).toFixed(1)} 314" transform="rotate(-90 60 60)"/><text x="60" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="var(--text)">${ref > 0 ? Math.round(pct * 100) + '%' : '—'}</text></svg>`;
  const dueTxt = x => {
    const n = Math.round((parseD(x.d) - parseD(d.td)) / 864e5);
    return n < 0 ? T('tdLate', -n) : n === 0 ? T('tdToday') : T('tdIn', n);
  };
  const bq = bankPending().length;
  let o = hookHTML('today:top', d);
  o += bq
    ? `<div class="banner" data-tdbank="1" style="cursor:pointer"><div style="font-size:22px">🏦</div><div class="grow"><b>${T('bkRev', bq)}</b></div><button class="btn sm">${T('bkAdd')}</button></div>`
    : '';
  o += `<div class="card tdhero"><div class="tdtop"><div class="grow"><div class="muted">${esc(hi)} · ${WD(new Date().getDay())} ${fdate(d.td)}</div>
     <div class="tdlbl">${T('tdSpent')}</div><div class="tdbig ${over ? 'exp' : ''}" data-count="${d.spent}">${fmt(d.spent)}</div>
     ${d.allow != null ? `<div class="muted">${over ? T('tdOver', fmt(d.spent - d.allow)) : T('tdCan') + ': <b>' + fmt(Math.max(0, d.allow - d.spent)) + '</b>'}</div><div class="muted">${T('tdLeftM', fmt(Math.max(0, d.leftM)), d.daysLeft)}</div>` : d.usual > 0 ? `<div class="muted">${T('tdUsual')}: <b>${fmt(d.usual)}</b></div>` : ''}</div>${ring}</div>
   ${d.quick.length ? `<div class="tdq"><div class="muted" style="width:100%">${T('tdQuick')}</div>${d.quick.map((t, i) => `<button class="btn ghost sm" data-tdq="${i}"><span class="ci">${esc((cat('exp', t.catId) || {}).icon || '🏷️')}</span> ${esc(t.note)}</button>`).join('')}</div>` : ''}</div>`;
  o += `<div class="card"><h3>${T('tdComing')}</h3>${d.coming.length ? `<div class="list">${d.coming.map(x => `<div class="li" ${x.kind === 'loan' ? `data-tdloan="${x.id}"` : ''}><div class="ic">${x.icon}</div><div class="grow"><b>${esc(x.name)}</b><div class="muted">${fdate(x.d)} · ${dueTxt(x)}</div></div><b class="${x.inc ? 'inc' : 'exp'}">${fmt(x.amt)}</b></div>`).join('')}</div>` : `<div class="empty" style="padding:14px">${T('tdNone')}</div>`}</div>`;
  if (d.sm)
    o += `<div class="card tdsm" data-tdsm="1" style="cursor:pointer"><h3>🧺 ${T('tdList')} <span class="muted">${T('tdListN', d.sm.length)}</span></h3><div class="chips" style="padding:0 14px 12px">${d.sm
      .slice(0, 6)
      .map(i => `<span class="chip">${esc(i.name)}</span>`)
      .join('')}</div></div>`;
  o += hookHTML('today:beforeList', d);
  o +=
    `<h3 class="tdh">${T('tdTodayTx')}</h3>` +
    (d.tl.length
      ? dayGroupsHTML(d.tl)
      : `<div class="card"><div class="empty">${T('tdNoTx')}<br>${T('tapPlus')}</div></div>`);
  return {html: o, d};
}
function bindToday(d) {
  const m = $('main');
  m.querySelectorAll('[data-tdq]').forEach(
    b =>
      (b.onclick = () => {
        const t = d.quick[+b.dataset.tdq];
        haptic('light');
        txForm({
          type: 'exp',
          catId: t.catId,
          sub: t.sub || '',
          note: t.note,
          shop: t.shop || '',
          accountId: t.accountId,
          cur: txCur(t),
          amount: '',
          date: todayS()
        });
      })
  );
  m.querySelectorAll('[data-tdloan]').forEach(
    b =>
      (b.onclick = () => {
        U.tab = 'loans';
        U.loanView = b.dataset.tdloan;
        render();
      })
  );
  const bk = m.querySelector('[data-tdbank]');
  if (bk) bk.onclick = bankReview;
  const sm = m.querySelector('[data-tdsm]');
  if (sm)
    sm.onclick = () => {
      U.tab = 'stats';
      U.statSub = 'smart';
      render();
    };
  runHooks('today:bind', d);
}

/* ---------- item 11: first-run onboarding (language, currency, passcode, where things are) ---------- */
Object.assign(I18N.en, {
  obT1: 'Welcome to Walletti',
  obS1: 'Your money, on your phone only. No account, no internet needed.',
  obLang: 'Language',
  obCur: 'Main currency',
  obT2: 'Add in seconds',
  obS2: 'Tap ＋ to add; speak 🎤 or scan a receipt 📷. Swipe a row for quick actions.',
  obT3: 'See where it goes',
  obS3: 'Stats shows your categories, prices you paid and a shopping list that learns your habits.',
  obT4: 'Keep it private',
  obS4: 'Set a passcode and turn on encryption in More › Security. Back up regularly — the data never leaves this device.',
  obNext: 'Next',
  obSkip: 'Skip',
  obGo: 'Start',
  obPin: 'Set a passcode'
});
Object.assign(I18N.ar, {
  obT1: 'أهلاً بك في واليتي',
  obS1: 'أموالك على هاتفك فقط. بلا حساب ولا حاجة للإنترنت.',
  obLang: 'اللغة',
  obCur: 'العملة الرئيسية',
  obT2: 'أضف في ثوانٍ',
  obS2: 'اضغط ＋ للإضافة، أو تكلّم 🎤 أو صوّر الوصل 📷. اسحب أي صف لإجراءات سريعة.',
  obT3: 'اعرف أين تذهب أموالك',
  obS3: 'الإحصاءات تعرض فئاتك والأسعار التي دفعتها وقائمة تسوق تتعلّم عاداتك.',
  obT4: 'حافظ على خصوصيتك',
  obS4: 'ضع رمز قفل وفعّل التشفير من المزيد › الأمان. خذ نسخة احتياطية دورياً — البيانات لا تغادر هذا الجهاز.',
  obNext: 'التالي',
  obSkip: 'تخطٍّ',
  obGo: 'ابدأ',
  obPin: 'وضع رمز قفل'
});
function onboardIfNew() {
  if (M.onb || S.tx.length || (S.prices || []).length) return;
  if (navigator.webdriver && !window.__onbTest) return;
  /* automated tests: off unless asked */ M.onb = 1;
  saveMeta();
  let i = 0;
  const ov = document.createElement('div');
  ov.className = 'onb';
  ov.id = 'onb';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  document.body.appendChild(ov);
  const steps = [
    ['👋', 'obT1', 'obS1'],
    ['＋', 'obT2', 'obS2'],
    ['📊', 'obT3', 'obS3'],
    ['🔒', 'obT4', 'obS4']
  ];
  const draw = () => {
    const [e, t, s] = steps[i];
    const last = i === steps.length - 1;
    ov.innerHTML = `<div class="onbc"><button class="btn ghost sm onbskip" data-ob="skip">${T('obSkip')}</button><div class="onbe">${e}</div><h2>${T(t)}</h2><p class="muted">${T(s)}</p>
     ${i === 0 ? `<div class="grid2" style="text-align:start"><label class="f"><span>${T('obLang')}</span><select class="i" id="obL"><option value="ar" ${L() === 'ar' ? 'selected' : ''}>العربية</option><option value="en" ${L() === 'en' ? 'selected' : ''}>English</option></select></label><label class="f"><span>${T('obCur')}</span><select class="i" id="obC">${curOpts(S.settings.main)}</select></label></div>` : ''}
     ${last && !hasPin() ? `<button class="btn ghost" data-ob="pin" style="width:100%;margin-bottom:8px">🔒 ${T('obPin')}</button>` : ''}
     <div class="onbdots">${steps.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><button class="btn" data-ob="next" style="width:100%">${T(last ? 'obGo' : 'obNext')}</button></div>`;
    const l = $('obL');
    if (l)
      l.onchange = () => {
        S.settings.lang = l.value;
        save();
        applyTheme();
        render();
        draw();
      };
    const c = $('obC');
    if (c)
      c.onchange = () => {
        S.settings.main = c.value;
        save();
        render();
      };
  };
  const close = () => {
    ov.classList.add('out');
    setTimeout(() => ov.remove(), 250);
  };
  ov.addEventListener('click', e => {
    const b = e.target.closest('[data-ob]');
    if (!b) return;
    haptic('light');
    const a = b.dataset.ob;
    if (a === 'skip') return close();
    if (a === 'pin') {
      close();
      U.tab = 'more';
      render();
      setTimeout(() => {
        const x = $('pinSetB');
        if (x) x.click();
      }, 300);
      return;
    }
    if (i < steps.length - 1) {
      i++;
      draw();
    } else close();
  });
  draw();
}
Object.assign(I18N.en, {wBud: 'Today {0} · budget used'});
Object.assign(I18N.ar, {wBud: 'اليوم {0} · المستخدم من الميزانية'});
