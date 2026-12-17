/* ================= Transactions tab ================= */
function txRowHTML(t) {
  let ic = '💱',
    t1 = T('transfer'),
    t2 = '',
    cls = 'trc',
    neg = false,
    bg = '';
  const tc = txCur(t);
  let extraAmt = '';
  if (t.type === 'tr') {
    t2 = `${esc(nm(acc(t.accountId)))} → ${esc(trToName(t))}`;
    bg = chipBg('var(--sOther)');
    const c2 = txToCur(t);
    if (c2 !== tc) extraAmt = `<div class="muted">→ ${fmt(txToAmt(t), c2)}</div>`;
  } else {
    const c = cat(t.type, t.catId);
    ic = c?.icon || '❓';
    t1 = esc(c ? nm(c) : T('uncat')) + (t.sub ? ` · ${esc(subT(t.sub))}` : '');
    t2 = esc(nm(acc(t.accountId)) || '?');
    cls = t.type === 'inc' ? 'inc' : 'exp';
    neg = t.type === 'exp';
    bg = chipBg(catColor(t.type, t.catId));
  }
  const Ln = t.loanId && loanById(t.loanId);
  if (Ln) {
    ic = '🤝';
    const br = Ln.kind === 'borrowed';
    if (t.role === 'pay') t1 = esc(T(br ? 'loanPayNote' : 'loanRecvNote', Ln.name));
    else if (t.role === 'disb') t1 = esc(T(br ? 'loanDisbNote' : 'loanGiveNote', Ln.name));
    else if (t.role === 'int') t2 = esc(Ln.name) + ' · ' + t2;
    if (
      t.note &&
      ![
        T('loanPayNote', Ln.name),
        T('loanRecvNote', Ln.name),
        T('loanDisbNote', Ln.name),
        T('loanGiveNote', Ln.name),
        Ln.name
      ].includes(t.note) &&
      !/^(Loan |قسط|استلام|إقراض|استرداد)/.test(t.note)
    )
      t2 = esc(t.note) + ' · ' + t2;
  } else {
    if (t.shop) t2 = `<bdi class="shp">${esc(t.shop)}</bdi> · ` + t2;
    if (t.note) t2 = `<bdi>${esc(t.note)}</bdi> · ` + t2;
  }
  if (t.tags && t.tags.length) t2 += t.tags.map(g => `<span class="tag">#${esc(g)}</span>`).join('');
  return `<div class="txrow${U._flash === t.id ? ' flash' : ''}" data-edit="${t.id}"><div class="ic" style="${bg}">${ic}</div><div class="mid"><div class="t1">${t1}${t.recId ? '<span class="badge">🔁</span>' : ''}${t.splitId ? '<span class="badge">✂️</span>' : ''}${t.photos && t.photos.length ? `<span class="badge">📎${t.photos.length > 1 ? t.photos.length : ''}</span>` : ''}</div><div class="t2">${t2}</div></div><div class="amt ${cls}">${fmt(neg ? -t.amount : t.amount, tc)}${tc !== MAIN() && t.type !== 'tr' ? `<div class="muted">${T('approx', fmt(conv(t.amount, tc)))}</div>` : ''}${extraAmt}</div></div>`;
}
function dayGroupsHTML(list, emptyMsg) {
  if (!list.length)
    return `<div class="card"><div class="empty"><span class="big">🧾</span>${emptyMsg || T('noTx') + '<br>' + T('tapPlus')}</div></div>`;
  const by = {};
  for (const t of sortTx(list)) (by[t.date] = by[t.date] || []).push(t);
  const days = Object.keys(by).sort().reverse();
  const dayH = d => {
    const tt = totals(by[d]);
    const dt = parseD(d);
    return `<div class="card"><div class="dayhead"><div><span class="d">${dt.getDate()}</span> <span class="muted">${WD(dt.getDay())} · ${MS(dt.getMonth())} ${dt.getFullYear()}</span></div><div><span class="inc">${tt.inc ? fmt(tt.inc) : ''}</span> &nbsp; <span class="exp">${tt.exp ? fmt(tt.exp) : ''}</span></div></div>${by[d].map(txRowHTML).join('')}</div>`;
  };
  /* long lists: draw the first ~80 transactions now, the rest as you scroll */
  let i = 0,
    c = 0;
  while (i < days.length && (c < 80 || i < 3)) c += by[days[i++]].length;
  const gen = ++LAZY.gen;
  LAZY.rest = i < days.length ? {days: days.slice(i), dayH, gen} : null;
  if (LAZY.rest) setTimeout(lazyArm, 0);
  return days.slice(0, i).map(dayH).join('') + (LAZY.rest ? '<div id="lazyMore" class="lazym"></div>' : '');
}
const LAZY = {gen: 0, rest: null, io: null};
function lazyStep(n) {
  const r = LAZY.rest,
    el = $('lazyMore');
  if (!r || !el || r.gen !== LAZY.gen) return false;
  const part = r.days.splice(0, n);
  el.insertAdjacentHTML('beforebegin', part.map(r.dayH).join(''));
  if (!r.days.length) {
    LAZY.rest = null;
    el.remove();
    if (LAZY.io) LAZY.io.disconnect();
  }
  return true;
}
function lazyArm() {
  const el = $('lazyMore');
  if (!el) return;
  if (LAZY.io) LAZY.io.disconnect();
  if (!window.IntersectionObserver) {
    while (lazyStep(50));
    return;
  }
  LAZY.io = new IntersectionObserver(
    es => {
      if (es.some(e => e.isIntersecting)) lazyStep(15);
    },
    {rootMargin: '900px'}
  );
  LAZY.io.observe(el);
}
function lazyFlush() {
  while (lazyStep(1e6));
}
function heroHTML(t, label, list, range) {
  if (list) EXPL = {list, range: range || null, acc: null};
  const x = k => (list ? `data-explain="${k}"` : '');
  return `<div class="hero"><div ${x('net')}><div class="lbl ${list ? 'xp' : ''}" title="${esc(String(label))}"><span class="w">${label}</span></div><div class="big" data-count="${t.net}">${fmt(t.net)}</div></div><div class="two"><div ${x('inc')}><span class="lbl ${list ? 'xp' : ''}" title="${T('income')}"><span class="w">${T('income')}</span></span><b>${fmt(t.inc)}</b></div><div ${x('exp')}><span class="lbl ${list ? 'xp' : ''}" title="${T('expenses')}"><span class="w">${T('expenses')}</span></span><b>${fmt(t.exp)}</b></div></div></div>`;
}
function dueBannersHTML() {
  return (
    S.loans
      .filter(l => !l.closed)
      .map(l => ({l, st: loanState(l)}))
      .filter(x => !x.st.done && x.st.status.days !== null && x.st.status.days <= 5)
      .map(
        ({l, st}) =>
          `<div class="banner ${st.status.days < 0 ? 'crit' : ''}"><div style="font-size:22px">${st.status.days < 0 ? '⏰' : '🔔'}</div><div class="grow"><b>${esc(l.name)}</b> · ${fmt(st.next.pay, l.cur)}<div class="muted">${T('dueBanner', fdate(st.next.date), st.next.n)} · ${dueText(st.status)}</div></div><button class="btn sm" data-loanpay="${l.id}">${T('pay')}</button></div>`
      )
      .join('') + warrBannersHTML()
  );
}
function renderTx() {
  $('title').textContent = T('titleTx');
  if (U.search !== null) return renderSearch();
  $('subtabs').innerHTML = ['today', 'daily', 'calendar', 'weekly', 'monthly', 'notes']
    .map(k => `<button class="${U.sub === k ? 'on' : ''}" data-sub="${k}">${T(k)}</button>`)
    .join('');
  if (U.sub === 'today') {
    const r = renderToday();
    setSummary(totals(r.d.tl), T('today'), r.d.tl, null);
    $('main').innerHTML = dueBannersHTML() + r.html + backupBannerHTML();
    bindToday(r.d);
    return;
  }
  const [a, b] = curRange();
  const list = txIn(a, b);
  const tt = totals(list);
  let h =
    heroHTML(tt, U.sub === 'monthly' ? String(U.y) : T('monthNet'), list, [a, b]) +
    dueBannersHTML() +
    backupBannerHTML();
  if (U.sub === 'daily') h += dayGroupsHTML(list);
  else if (U.sub === 'calendar') {
    const ws = S.settings.weekStart;
    const first = parseD(a),
      last = parseD(b);
    const start = new Date(first);
    start.setDate(start.getDate() - ((start.getDay() - ws + 7) % 7));
    h += '<div class="card"><div class="cal">';
    for (let i = 0; i < 7; i++) h += `<div class="wd">${WD((ws + i) % 7)}</div>`;
    const d = new Date(start);
    const tdy = todayS();
    while (d <= last || d.getDay() !== ws) {
      const ds = ymd(d);
      const t2 = totals(S.tx.filter(t => t.date === ds));
      const out = ds < a || ds > b;
      h += `<div class="${out ? 'out' : ''} ${ds === tdy ? 'today' : ''} ${U.selDay === ds ? 'sel' : ''}" data-day="${ds}"><span class="n">${d.getDate()}</span>${t2.inc ? `<span class="v inc">${compact(t2.inc)}</span>` : ''}${t2.exp ? `<span class="v exp">${compact(t2.exp)}</span>` : ''}</div>`;
      d.setDate(d.getDate() + 1);
    }
    h += '</div></div>';
    h += U.selDay
      ? dayGroupsHTML(
          S.tx.filter(t => t.date === U.selDay),
          T('noTxPeriod')
        )
      : `<div class="muted" style="text-align:center">${T('tapDay')}</div>`;
  } else if (U.sub === 'weekly') {
    const ws = S.settings.weekStart;
    const d = parseD(a);
    d.setDate(d.getDate() - ((d.getDay() - ws + 7) % 7));
    const end = parseD(b);
    h += '<div class="card list">';
    while (d <= end) {
      const s = ymd(d);
      const e = new Date(d);
      e.setDate(e.getDate() + 6);
      const es = ymd(e);
      const t2 = totals(txIn(s < a ? a : s, es > b ? b : es));
      h += `<div class="li"><div class="grow"><b>${d.getDate()} ${MS(d.getMonth())} – ${e.getDate()} ${MS(e.getMonth())}</b><div class="bar" style="margin-top:6px;height:6px"><i style="width:${(t2.exp / Math.max(tt.exp, 1)) * 100}%;background:var(--exp)"></i></div></div><div style="text-align:end"><div class="inc">${fmt(t2.inc)}</div><div class="exp">${fmt(t2.exp)}</div><div class="muted">${fmt(t2.net)}</div></div></div>`;
      d.setDate(d.getDate() + 7);
    }
    h += '</div>';
  } else if (U.sub === 'monthly') {
    h += '<div class="card list">';
    for (let m = 11; m >= 0; m--) {
      const [s, e] = monthRange(U.y, m);
      const t2 = totals(txIn(s, e));
      h += `<div class="li click" data-gomonth="${m}"><div class="grow"><b>${MN(m)}</b><div class="muted">${fdate(s)} → ${fdate(e)}</div></div><div style="text-align:end"><div class="inc">${fmt(t2.inc)}</div><div class="exp">${fmt(t2.exp)}</div><div class="muted">${fmt(t2.net)}</div></div></div>`;
    }
    h += '</div>';
  } else if (U.sub === 'notes') {
    const g = {};
    for (const t of list) {
      if (t.type === 'tr') continue;
      const k = (t.note || '').trim() || T('noNote');
      g[k] = g[k] || {inc: 0, exp: 0, n: 0};
      g[k][t.type] += conv(t.amount, txCur(t));
      g[k].n++;
    }
    const keys = Object.keys(g).sort((x, y) => g[y].exp + g[y].inc - (g[x].exp + g[x].inc));
    h += keys.length
      ? `<div class="card list">${keys.map(k => `<div class="li"><div class="grow"><b>${esc(k)}</b><div class="muted">${T('nTx', g[k].n)}</div></div><div style="text-align:end">${g[k].inc ? `<div class="inc">${fmt(g[k].inc)}</div>` : ''}${g[k].exp ? `<div class="exp">${fmt(g[k].exp)}</div>` : ''}</div></div>`).join('')}</div>`
      : `<div class="card"><div class="empty">${T('noTxPeriod')}</div></div>`;
  }
  $('main').innerHTML = h;
}
function renderSearch() {
  $('title').textContent = T('titleSearch');
  const q = U.search;
  const f = U.sf || (U.sf = {type: 'all', acc: '', from: '', to: '', min: '', max: '', tag: ''});
  const list = S.tx.filter(t => {
    if (f.type !== 'all' && t.type !== f.type) return false;
    if (f.acc && t.accountId !== f.acc && t.toAccountId !== f.acc) return false;
    if (f.from && t.date < f.from) return false;
    if (f.to && t.date > f.to) return false;
    if (f.tag && !(t.tags || []).includes(f.tag)) return false;
    if (f.min !== '' && t.amount < +f.min) return false;
    if (f.max !== '' && t.amount > +f.max) return false;
    if (q) {
      const c = t.type !== 'tr' ? cat(t.type, t.catId) : null;
      const hay = [
        t.note,
        t.shop,
        t.desc,
        t.sub,
        subT(t.sub || ''),
        c?.name,
        c && nm(c),
        nm(acc(t.accountId)),
        String(t.amount),
        ...(t.tags || []).map(g => '#' + g)
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  });
  setSummary(totals(list), T('net'), list, null);
  $('main').innerHTML = `<div class="card" style="padding:12px">
   <div class="searchbar"><input class="i" id="q" placeholder="${T('searchPh')}" value="${esc(q)}"><button class="btn ghost" id="closeSearch">${T('close')}</button></div>
   <div class="grid2"><select class="i" id="sfType"><option value="all">${T('allTypes')}</option><option value="exp">${T('expenseS')}</option><option value="inc">${T('incomeS')}</option><option value="tr">${T('transfer')}</option></select>
   <select class="i" id="sfAcc"><option value="">${T('allAcc')}</option>${accOpts(f.acc)}</select>
   <input class="i" type="date" id="sfFrom" value="${f.from}" title="${T('from')}"><input class="i" type="date" id="sfTo" value="${f.to}" title="${T('to')}">
   <input class="i" type="number" id="sfMin" placeholder="${T('minAmt')}" value="${f.min}"><input class="i" type="number" id="sfMax" placeholder="${T('maxAmt')}" value="${f.max}"></div>
   ${
     allTags().length
       ? `<div class="chips" style="margin-top:8px"><span class="chip ${!f.tag ? 'on' : ''}" data-sftag="">${T('allTags')}</span>${allTags()
           .map(g => `<span class="chip ${f.tag === g ? 'on' : ''}" data-sftag="${esc(g)}">#${esc(g)}</span>`)
           .join('')}</div>`
       : ''
   }
   <div class="muted" style="margin-top:8px">${T('results', list.length)}</div></div>${dayGroupsHTML(list, T('noTxPeriod'))}`;
  $('sfType').value = f.type;
  $('sfAcc').value = f.acc;
  const q1 = $('q');
  q1.focus();
  q1.setSelectionRange(q.length, q.length);
  q1.oninput = e => {
    U.search = e.target.value;
    renderSearch();
  };
  [
    ['sfType', 'type'],
    ['sfAcc', 'acc'],
    ['sfFrom', 'from'],
    ['sfTo', 'to'],
    ['sfMin', 'min'],
    ['sfMax', 'max']
  ].forEach(
    ([id, k]) =>
      ($(id).onchange = e => {
        f[k] = e.target.value;
        renderSearch();
      })
  );
  $('closeSearch').onclick = () => {
    U.search = null;
    render();
  };
  $('main')
    .querySelectorAll('[data-sftag]')
    .forEach(
      c =>
        (c.onclick = () => {
          f.tag = c.dataset.sftag;
          renderSearch();
        })
    );
}
