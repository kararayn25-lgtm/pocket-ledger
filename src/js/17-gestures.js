/* ================= Gestures: swipe, hold menu, multi-select ================= */
const GDEF = {
  swipe: true,
  lp: true,
  tap: 'open',
  full: true,
  confirm: false,
  tx: {L: ['del', 'dup'], R: ['edit', 'sel']},
  acc: {L: ['excl', 'edit'], R: ['addtx', 'sel']},
  grp: {L: ['edit', 'order'], R: ['addacc', 'explain']},
  loan: {L: ['pay', 'edit'], R: ['open', 'close']},
  ast: {L: ['del', 'sell'], R: ['edit', 'upd']}
};
function GS() {
  const g = (S && S.settings.gest) || {};
  const o = Object.assign({}, GDEF, g);
  ['tx', 'acc', 'grp', 'loan', 'ast'].forEach(k => (o[k] = Object.assign({}, GDEF[k], g[k] || {})));
  return o;
}
const GACT = {
  tx: {
    edit: ['✏️', 'edit', 'var(--s1)'],
    dup: ['📄', 'duplicate', 'var(--s7)'],
    del: ['🗑️', 'del', 'var(--crit)'],
    sel: ['☑️', 'gSel', '#64748b'],
    tpl: ['⭐', 'gTpl', 'var(--s4)'],
    acct: ['🏦', 'account', 'var(--s3)']
  },
  acc: {
    open: ['📂', 'gOpen', 'var(--s3)'],
    edit: ['✏️', 'edit', 'var(--s1)'],
    excl: ['👁️', 'gExcl', 'var(--s2)'],
    addtx: ['➕', 'gAddTx', 'var(--good)'],
    tr: ['💱', 'transferBtn', 'var(--s7)'],
    del: ['🗑️', 'del', 'var(--crit)'],
    sel: ['☑️', 'gSel', '#64748b']
  },
  grp: {
    edit: ['✏️', 'edit', 'var(--s1)'],
    addacc: ['➕', 'addAcc', 'var(--good)'],
    explain: ['🔍', 'gWhy', 'var(--s3)'],
    order: ['↕️', 'qaOrder', 'var(--s7)'],
    del: ['🗑️', 'del', 'var(--crit)']
  },
  loan: {
    open: ['📂', 'gOpen', 'var(--s3)'],
    pay: ['💳', 'gPay', 'var(--good)'],
    edit: ['✏️', 'edit', 'var(--s1)'],
    close: ['✅', 'closeLoan', 'var(--s7)'],
    del: ['🗑️', 'del', 'var(--crit)']
  },
  ast: {
    open: ['📂', 'gOpen', 'var(--s3)'],
    edit: ['✏️', 'edit', 'var(--s1)'],
    upd: ['🔄', 'asUpd', 'var(--s7)'],
    sell: ['🏷️', 'asSell', 'var(--good)'],
    del: ['🗑️', 'del', 'var(--crit)']
  }
};
const SW_SEL =
  'main .txrow[data-edit],main .li[data-acct],main h3[data-explain^="grp:"],main .card[data-loan],main .li[data-asset]';
function itemOf(el) {
  if (el.dataset.asset) return ['ast', el.dataset.asset];
  if (el.matches('.txrow')) return ['tx', el.dataset.edit];
  if (el.matches('.li')) return ['acc', el.dataset.acct];
  if (el.matches('h3')) return ['grp', el.dataset.explain.slice(4)];
  return ['loan', el.dataset.loan];
}
function actLabel(k, a, id) {
  if (k === 'acc' && a === 'excl') {
    const x = acc(id);
    return T(x && x.hidden ? 'gIncl' : 'gExcl');
  }
  if (k === 'loan' && a === 'close') {
    const x = loanById(id);
    return T(x && x.closed ? 'reopen' : 'closeLoan');
  }
  return stripEm(T(GACT[k][a][1]));
}
function doAct(k, id, a) {
  haptic('light');
  const G = GS();
  if (k === 'ast') return assetAct(id, a);
  if (k === 'tx') {
    const t = S.tx.find(x => x.id === id);
    if (!t) return;
    if (a === 'edit') return txForm(JSON.parse(JSON.stringify(t)));
    if (a === 'dup')
      return undoable(() => {
        const c = stripTx(t);
        c.id = uid();
        c.date = todayS();
        c.ts = Date.now();
        c.tags = c.tags || [];
        S.tx.push(c);
        U._flash = c.id;
      }, T('gDupd'));
    if (a === 'del') {
      if (G.confirm && !confirm(T('delTxQ'))) return;
      return undoable(() => {
        S.tx = S.tx.filter(x => x.id !== id);
      });
    }
    if (a === 'sel') return selStart('tx', id);
    if (a === 'tpl') {
      const name = prompt(T('tplName'), t.note || nm(cat(t.type, t.catId)) || T('transfer'));
      if (!name) return;
      S.templates.push({id: uid(), name, tpl: stripTx(t)});
      save();
      return toast(T('tplSaved'));
    }
    if (a === 'acct') {
      closeModal();
      U.tab = 'accounts';
      U.loanView = null;
      U.search = null;
      U.acctView = t.accountId;
      render();
      return window.scrollTo(0, 0);
    }
  }
  if (k === 'acc') {
    const x = acc(id);
    if (!x) return;
    if (a === 'open') {
      closeModal();
      U.tab = 'accounts';
      U.loanView = null;
      U.acctView = id;
      render();
      return window.scrollTo(0, 0);
    }
    if (a === 'edit') return acctForm(x);
    if (a === 'excl') {
      if (x.loanId) return toast(T('gLoanAcc'));
      x.hidden = !x.hidden;
      save();
      render();
      return toast(x.hidden ? '🙈 ' + T('gExcl') : '👁️ ' + T('gIncl'));
    }
    if (a === 'addtx') return txForm({type: 'exp', accountId: id});
    if (a === 'tr') return txForm({type: 'tr', accountId: id});
    if (a === 'del') {
      const n = S.tx.filter(t => t.accountId === id || t.toAccountId === id).length;
      if (n) return toast(T('accHasTx', n));
      if (x.loanId) return toast(T('gLoanAcc'));
      if (!confirm(T('delAcc'))) return;
      U.acctView = null;
      return undoable(() => {
        S.accounts = S.accounts.filter(y => y.id !== id);
      });
    }
    if (a === 'sel') return selStart('acc', id);
  }
  if (k === 'grp') {
    const g = S.groups.find(x => x.id === id);
    if (!g) return;
    if (a === 'edit') return groupManager();
    if (a === 'addacc') {
      if (g.type === 'loan') return toast(T('groupSys'));
      return acctForm(null, id);
    }
    if (a === 'explain') return explain('grp:' + id);
    if (a === 'order') {
      U.reorder = true;
      render();
      return;
    }
    if (a === 'del') {
      if (g.type === 'loan') return toast(T('groupSys'));
      if (S.accounts.some(x => x.groupId === id)) return toast(T('groupHasAcc'));
      return undoable(() => {
        S.groups = S.groups.filter(x => x.id !== id);
      });
    }
  }
  if (k === 'loan') {
    const Ln = loanById(id);
    if (!Ln) return;
    if (a === 'open') {
      U.tab = 'loans';
      U.loanView = id;
      U.loanSub = 'schedule';
      render();
      return window.scrollTo(0, 0);
    }
    if (a === 'pay') return payForm(id);
    if (a === 'edit') return loanForm(Ln);
    if (a === 'close') {
      Ln.closed = !Ln.closed;
      save();
      render();
      return;
    }
    if (a === 'del') {
      if (!confirm(T('delLoanQ'))) return;
      U.loanView = null;
      return undoable(() => {
        S.tx = S.tx.filter(t => t.loanId !== Ln.id && t.accountId !== Ln.accountId && t.toAccountId !== Ln.accountId);
        S.accounts = S.accounts.filter(x => x.id !== Ln.accountId);
        S.loans = S.loans.filter(l => l.id !== Ln.id);
      });
    }
  }
}
function itemMenu(k, id) {
  let head = '';
  if (k === 'tx') {
    const t = S.tx.find(x => x.id === id);
    if (!t) return;
    head = `<div class="card mprev">${txRowHTML(t)}</div>`;
  } else if (k === 'acc') {
    const x = acc(id);
    if (!x) return;
    const b = balance(id, null, MAIN());
    const g = S.groups.find(y => y.id === x.groupId);
    head = `<div class="card mprev"><div class="txrow"><div class="ic">${x.loanId ? '🤝' : g ? g.icon : '🏦'}</div><div class="mid"><div class="t1">${esc(nm(x))}</div><div class="t2">${g ? esc(nm(g)) : ''}</div></div><div class="amt ${b < 0 ? 'exp' : 'inc'}">${fmt(b)}</div></div></div>`;
  } else if (k === 'grp') {
    const g = S.groups.find(y => y.id === id);
    if (!g) return;
    head = `<div class="card mprev"><div class="txrow"><div class="ic">${g.icon}</div><div class="mid"><div class="t1">${esc(nm(g))}</div><div class="t2">${S.accounts.filter(a => a.groupId === id).length} · ${T('titleAcc')}</div></div></div></div>`;
  } else if (k === 'ast') {
    const x = (S.assets || []).find(y => y.id === id);
    if (!x) return;
    head = `<div class="card mprev"><div class="txrow"><div class="ic">${(AKIND[x.kind] || AKIND.other)[0]}</div><div class="mid"><div class="t1">${esc(x.name || T((AKIND[x.kind] || AKIND.other)[1]))}</div><div class="t2">${asSub(x)}</div></div><div class="amt inc">${fmt(assetVal(x))}</div></div></div>`;
  } else {
    const Ln = loanById(id);
    if (!Ln) return;
    head = `<div class="card mprev"><div class="txrow"><div class="ic">🤝</div><div class="mid"><div class="t1">${esc(Ln.name || '')}</div></div></div></div>`;
  }
  const acts = Object.keys(GACT[k]);
  openModal(
    `<h2><span></span><button class="iconbtn" data-close>✕</button></h2>${head}<div class="mgrid">${acts.map((a, i) => `<button class="mact" data-mact="${a}" style="--c:${GACT[k][a][2]};animation-delay:${i * 30}ms"><i>${GACT[k][a][0]}</i><span>${esc(actLabel(k, a, id))}</span></button>`).join('')}</div>`
  );
  $('modal')
    .querySelectorAll('[data-mact]')
    .forEach(
      b =>
        (b.onclick = () => {
          closeModal();
          doAct(k, id, b.dataset.mact);
        })
    );
}
/* swipe engine */
let SW = null,
  OPEN = null,
  NOCLICK = 0,
  LPT = null,
  LPDONE = 0;
const zf = () => parseFloat(document.documentElement.style.zoom) || 1;
function swStart(s) {
  const el = s.el,
    [k, id] = itemOf(el);
  const cfg = s.G[k];
  s.k = k;
  s.iid = id;
  const ok = a => a && a !== 'none' && GACT[k][a];
  s.aL = (cfg.R || []).filter(ok);
  s.aR = (cfg.L || []).filter(ok);
  const cs = getComputedStyle(el);
  const w = document.createElement('div');
  w.className = 'swwrap';
  w.style.borderRadius = cs.borderRadius;
  w.style.marginBottom = cs.marginBottom;
  el.parentNode.insertBefore(w, el);
  const bg = document.createElement('div');
  bg.className = 'swbg';
  const side = (c, l) =>
    `<div class="swside ${c}">${l.map(a => `<button class="swact" data-swa="${a}" style="--c:${GACT[k][a][2]}"><b>${GACT[k][a][0]}</b><span class="w">${esc(actLabel(k, a, id))}</span></button>`).join('')}</div>`;
  bg.innerHTML = side('l', s.aL) + side('r', s.aR);
  w.appendChild(bg);
  w.appendChild(el);
  el.style.marginBottom = '0';
  el.classList.remove('pressing');
  el.classList.add('swiping');
  s.w = w;
  s.bg = bg;
  s.W = w.offsetWidth || 300;
  s.sl = bg.querySelector('.swside.l');
  s.sr = bg.querySelector('.swside.r');
}
function swMove(s, dx) {
  const n = dx > 0 ? s.aL.length : s.aR.length;
  const max = n * 72,
    a = Math.abs(dx);
  let x = dx;
  if (!n) x = Math.sign(dx) * Math.min(36, a * 0.25);
  else if (a > max && !s.G.full) x = Math.sign(dx) * (max + (a - max) * 0.25);
  s.x = x;
  s.el.style.transform = `translateX(${x}px)`;
  s.sl.style.width = Math.max(0, x) + 'px';
  s.sr.style.width = Math.max(0, -x) + 'px';
  const armed = !!(s.G.full && n && a > s.W * 0.55);
  if (armed !== s.armed) {
    s.armed = armed;
    s.bg.classList.toggle('armed', armed);
    haptic('light');
  }
}
function swAnim(s, x, cb) {
  const t = 'transform .24s cubic-bezier(.2,.8,.2,1)';
  s.el.style.transition = t;
  s.sl.style.transition = s.sr.style.transition = 'width .24s cubic-bezier(.2,.8,.2,1)';
  s.el.style.transform = `translateX(${x}px)`;
  s.sl.style.width = Math.max(0, x) + 'px';
  s.sr.style.width = Math.max(0, -x) + 'px';
  setTimeout(() => {
    if (cb) cb();
  }, 250);
}
function swUnwrap(s) {
  const el = s.el,
    w = s.w;
  if (!w || !w.parentNode) return;
  w.parentNode.insertBefore(el, w);
  w.remove();
  el.style.marginBottom = '';
  el.style.transform = '';
  el.style.transition = '';
  el.classList.remove('swiping');
}
function closeSw(s) {
  if (!s) return;
  s.bg && s.bg.classList.remove('armed');
  swAnim(s, 0, () => swUnwrap(s));
}
function swEnd(s, cancel) {
  const x = s.x || 0;
  const list = x > 0 ? s.aL : s.aR;
  const n = list.length;
  if (!cancel && s.armed && n) {
    const a = list[0];
    haptic('medium');
    if (a === 'del') {
      swAnim(s, Math.sign(x) * s.W * 1.05, () => {
        const w = s.w;
        w.style.transition = 'height .18s ease,opacity .18s';
        w.style.height = w.offsetHeight + 'px';
        void w.offsetHeight;
        w.style.height = '0px';
        w.style.opacity = '0';
        setTimeout(() => {
          if (GS().confirm) {
            swUnwrap(s);
            w.style.height = '';
            w.style.opacity = '';
          }
          doAct(s.k, s.iid, a);
        }, 190);
      });
    } else {
      s.bg.classList.remove('armed');
      swAnim(s, 0, () => {
        swUnwrap(s);
        doAct(s.k, s.iid, a);
      });
    }
    return;
  }
  if (!cancel && n && Math.abs(x) > Math.min(n * 72, s.W * 0.5) * 0.45) {
    swAnim(s, Math.sign(x) * n * 72);
    OPEN = s;
    return;
  }
  closeSw(s);
}
document.addEventListener(
  'pointerdown',
  e => {
    if (OPEN && !(e.target.closest && e.target.closest('.swact'))) {
      closeSw(OPEN);
      OPEN = null;
      if (e.target.closest && e.target.closest('main')) NOCLICK = Date.now();
      return;
    }
    if (!S || e.button > 0 || !e.isPrimary) return;
    const el = e.target.closest && e.target.closest(SW_SEL);
    if (!el || e.target.closest('button,input,select,a,.mv')) return;
    const G = GS();
    SW = {el, x0: e.clientX, y0: e.clientY, x: 0, mode: null, id: e.pointerId, G};
    if (G.lp || U.selKind) {
      el.classList.add('pressing');
      clearTimeout(LPT);
      LPT = setTimeout(() => {
        if (!SW || SW.el !== el || SW.mode) return;
        SW.mode = 'lp';
        el.classList.remove('pressing');
        LPDONE = Date.now();
        haptic('medium');
        const [k, id] = itemOf(el);
        if (U.selKind) {
          if (U.selKind === k) selToggle(id);
        } else itemMenu(k, id);
      }, 480);
    }
  },
  {passive: true}
);
document.addEventListener(
  'pointermove',
  e => {
    if (!SW || e.pointerId !== SW.id || SW.mode === 'lp' || SW.mode === 'scroll') return;
    const dx = e.clientX - SW.x0,
      dy = e.clientY - SW.y0;
    if (!SW.mode) {
      if (Math.abs(dy) > 9 && Math.abs(dy) >= Math.abs(dx)) {
        SW.mode = 'scroll';
        clearTimeout(LPT);
        SW.el.classList.remove('pressing');
        return;
      }
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        clearTimeout(LPT);
        SW.el.classList.remove('pressing');
        if (!SW.G.swipe || U.selKind) {
          SW.mode = 'scroll';
          return;
        }
        SW.mode = 'swipe';
        swStart(SW);
        try {
          SW.el.setPointerCapture(e.pointerId);
        } catch (_) {}
      } else return;
    }
    if (SW.mode === 'swipe') swMove(SW, dx / zf());
  },
  {passive: true}
);
function swUp(e, cancel) {
  clearTimeout(LPT);
  if (!SW || e.pointerId !== SW.id) return;
  const s = SW;
  SW = null;
  s.el.classList.remove('pressing');
  if (s.mode === 'lp') {
    NOCLICK = Date.now();
    return;
  }
  if (s.mode !== 'swipe') return;
  NOCLICK = Date.now();
  swEnd(s, cancel);
}
document.addEventListener('pointerup', e => swUp(e, false));
document.addEventListener('pointercancel', e => swUp(e, true));
document.addEventListener('contextmenu', e => {
  const el = e.target.closest && e.target.closest(SW_SEL);
  if (!el) return;
  e.preventDefault();
  if (Date.now() - LPDONE < 1200 || !S || !GS().lp || U.selKind) return;
  LPDONE = Date.now();
  const [k, id] = itemOf(el);
  itemMenu(k, id);
});
document.addEventListener(
  'click',
  e => {
    const sw = e.target.closest && e.target.closest('.swact');
    if (sw) {
      e.stopPropagation();
      e.preventDefault();
      const s = OPEN;
      OPEN = null;
      if (s) {
        closeSw(s);
        doAct(s.k, s.iid, sw.dataset.swa);
      }
      return;
    }
    if (Date.now() - NOCLICK < 220 && !e.target.closest('#modal,#selbar')) {
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    if (!S || !e.target.closest) return;
    const row = e.target.closest(SW_SEL);
    if (U.selKind) {
      if (row) {
        e.stopPropagation();
        e.preventDefault();
        const [k, id] = itemOf(row);
        if (k === U.selKind) selToggle(id);
        return;
      }
      if (e.target.closest('[data-tab]')) selEnd();
      return;
    }
    if (row && !e.target.closest('button,input,select,a') && GS().tap === 'menu') {
      e.stopPropagation();
      e.preventDefault();
      const [k, id] = itemOf(row);
      itemMenu(k, id);
    }
  },
  true
);
/* swipe across the tab bar to switch tabs */
(() => {
  let x0 = null;
  const n = document.querySelector('nav.tabs');
  n.addEventListener(
    'touchstart',
    e => {
      x0 = e.touches[0].clientX;
    },
    {passive: true}
  );
  n.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) < 50 || !S) return;
    const TO = tabsOrd();
    const i = TO.findIndex(t => t[0] === U.tab);
    const fwd = L() === 'ar' ? dx > 0 : dx < 0;
    const j = Math.max(0, Math.min(TO.length - 1, i + (fwd ? 1 : -1)));
    if (j !== i) {
      if (U.selKind) selEnd();
      U.moreSec = null;
      U.tab = TO[j][0];
      U.reorder = false;
      U.acctView = null;
      U.loanView = null;
      if (U.tab !== 'tx') U.search = null;
      haptic('light');
      render();
      window.scrollTo(0, 0);
    }
  });
})();
/* multi-select */
U.selKind = null;
U.selIds = new Set();
function selStart(k, id) {
  U.selKind = k;
  U.selIds = new Set(id ? [id] : []);
  document.documentElement.dataset.sel = k;
  haptic('medium');
  selPaint();
  selBar();
}
function selEnd() {
  U.selKind = null;
  U.selIds = new Set();
  delete document.documentElement.dataset.sel;
  selPaint();
  $('selbar').classList.remove('show');
}
function selToggle(id) {
  U.selIds.has(id) ? U.selIds.delete(id) : U.selIds.add(id);
  haptic('light');
  selPaint();
  selBar();
}
function selPaint() {
  document.querySelectorAll(SW_SEL).forEach(el => {
    const [k, id] = itemOf(el);
    el.classList.toggle('picked', k === U.selKind && U.selIds.has(id));
  });
}
function selVisible() {
  lazyFlush();
  return [...$('main').querySelectorAll(U.selKind === 'tx' ? '.txrow[data-edit]' : '.li[data-acct]')].map(
    el => itemOf(el)[1]
  );
}
function selBar() {
  const b = $('selbar');
  const n = U.selIds.size;
  let sub = '';
  if (U.selKind === 'tx') {
    let v = 0;
    S.tx.forEach(t => {
      if (!U.selIds.has(t.id) || t.type === 'tr') return;
      const m = conv(t.amount, txCur(t));
      v += t.type === 'inc' ? m : -m;
    });
    sub = fmt(v);
  }
  const B = (k, ic, l, c) =>
    `<button class="sb ${c || ''}" data-sb="${k}" title="${esc(l)}" aria-label="${esc(l)}">${ic}</button>`;
  b.innerHTML =
    `${B('x', '✕', T('close'))}<div class="cnt">${T('gSelN', n)}<small>${sub}</small></div>${B('all', '☑️', T('gAll'))}` +
    (U.selKind === 'tx'
      ? B('acc', '🏦', T('gMove')) +
        B('cat', '🏷️', T('gCat')) +
        B('date', '📅', T('gDate')) +
        B('dup', '📄', T('duplicate')) +
        B('del', '🗑️', T('del'), 'dng')
      : B('excl', '👁️', T('gExcl') + ' / ' + T('gIncl')) +
        B('grp', '🗂️', T('gGroup')) +
        B('del', '🗑️', T('del'), 'dng'));
  b.classList.add('show');
}
function pickList(title, items, cb) {
  openModal(
    `<h2>${title}<button class="iconbtn" data-close>✕</button></h2><div class="card list pickl">${items.map(o => `<div class="li" data-pk="${o.id}"><div class="ic">${o.icon || ''}</div><div class="grow"><b>${esc(o.name)}</b>${o.sub ? `<div class="muted">${esc(o.sub)}</div>` : ''}</div></div>`).join('')}</div>`
  );
  $('modal')
    .querySelectorAll('[data-pk]')
    .forEach(
      el =>
        (el.onclick = () => {
          closeModal();
          cb(el.dataset.pk);
        })
    );
}
$('selbar').addEventListener('click', e => {
  const b = e.target.closest('[data-sb]');
  if (!b) return;
  const k = b.dataset.sb,
    ids = U.selIds,
    n = ids.size;
  haptic('light');
  if (k === 'x') return selEnd();
  if (k === 'all') {
    const v = selVisible();
    const allOn = v.length && v.every(id => ids.has(id));
    U.selIds = new Set(allOn ? [] : v);
    selPaint();
    return selBar();
  }
  if (!n) return toast(T('gSelN', 0));
  const done = msg => {
    selEnd();
    toast(msg);
  };
  if (U.selKind === 'tx') {
    const list = S.tx.filter(t => ids.has(t.id));
    if (k === 'del') {
      if (GS().confirm && !confirm(T('delTxQ'))) return;
      selEnd();
      return undoable(
        () => {
          S.tx = S.tx.filter(t => !ids.has(t.id));
        },
        T('gDelN', n)
      );
    }
    if (k === 'dup') {
      selEnd();
      return undoable(() => {
        list.forEach(t => {
          const c = stripTx(t);
          c.id = uid();
          c.date = todayS();
          c.ts = Date.now();
          c.tags = c.tags || [];
          S.tx.push(c);
        });
      }, T('gDupd'));
    }
    if (k === 'acc')
      return pickList(
        '🏦 ' + T('gMove'),
        S.accounts
          .filter(a => !a.loanId)
          .map(a => ({id: a.id, name: nm(a), icon: (S.groups.find(g => g.id === a.groupId) || {}).icon})),
        aid => {
          selEnd();
          undoable(
            () => {
              S.tx.forEach(t => {
                if (ids.has(t.id) && !(t.type === 'tr' && t.toAccountId === aid)) t.accountId = aid;
              });
            },
            T('gMoved', n)
          );
        }
      );
    if (k === 'cat') {
      const ty = new Set(list.map(t => t.type));
      if (ty.size !== 1 || ty.has('tr')) return toast(T('gSameType'));
      const tp = [...ty][0];
      return pickList(
        '🏷️ ' + T('gCat'),
        S.categories[tp].map(c => ({id: c.id, name: nm(c), icon: c.icon})),
        cid => {
          selEnd();
          undoable(
            () => {
              S.tx.forEach(t => {
                if (ids.has(t.id)) {
                  t.catId = cid;
                  delete t.sub;
                }
              });
            },
            T('gMoved', n)
          );
        }
      );
    }
    if (k === 'date') {
      openModal(
        `<h2>${T('gDate')}<button class="iconbtn" data-close>✕</button></h2><input class="i" type="date" id="bulkD" value="${todayS()}"><div class="row" style="margin-top:12px"><button class="btn block" id="bulkOk">${T('gApply')}</button></div>`
      );
      $('bulkOk').onclick = () => {
        const d = $('bulkD').value;
        if (!d) return;
        closeModal();
        selEnd();
        undoable(
          () => {
            S.tx.forEach(t => {
              if (ids.has(t.id)) t.date = d;
            });
          },
          T('gMoved', n)
        );
      };
      return;
    }
  } else {
    const list = S.accounts.filter(a => ids.has(a.id) && !a.loanId);
    if (k === 'excl') {
      const hide = list.some(a => !a.hidden);
      list.forEach(a => (a.hidden = hide));
      save();
      render();
      return done(T('gMoved', list.length));
    }
    if (k === 'grp')
      return pickList(
        '🗂️ ' + T('gGroup'),
        S.groups.filter(g => g.type !== 'loan').map(g => ({id: g.id, name: nm(g), icon: g.icon})),
        gid => {
          selEnd();
          undoable(
            () => {
              list.forEach(a => (a.groupId = gid));
            },
            T('gMoved', list.length)
          );
        }
      );
    if (k === 'del') {
      const free = list.filter(a => !S.tx.some(t => t.accountId === a.id || t.toAccountId === a.id));
      const skip = n - free.length;
      if (!free.length) return toast(T('gSkipped', skip));
      if (!confirm(T('delAcc'))) return;
      const fid = new Set(free.map(a => a.id));
      selEnd();
      undoable(
        () => {
          S.accounts = S.accounts.filter(a => !fid.has(a.id));
        },
        T('gDelN', free.length) + (skip ? ' · ' + T('gSkipped', skip) : '')
      );
    }
  }
});
function gestHint() {
  if (M.gHint || !S || !S.tx.length || U.tab !== 'tx' || !GS().swipe) return;
  M.gHint = 1;
  saveMeta();
  setTimeout(() => toast(T('gHint')), 900);
}
function gestHTML() {
  const G = GS();
  const sw = (id, lbl, on) =>
    `<div class="switch"><div><b>${lbl}</b></div><label class="tg"><input type="checkbox" data-gt="${id}" ${on ? 'checked' : ''}><span></span></label></div>`;
  const opt = (k, v) =>
    `<option value="none">${T('gNone')}</option>` +
    Object.entries(GACT[k])
      .map(([a, [ic, l]]) => `<option value="${a}" ${a === v ? 'selected' : ''}>${ic} ${esc(stripEm(T(l)))}</option>`)
      .join('');
  const sel = (k, side, i) => `<select class="i" data-gk="${k}|${side}|${i}">${opt(k, (G[k][side] || [])[i])}</select>`;
  return `<div class="card" data-sec="gest"><h3>${T('gestT')}</h3><div style="padding:6px 14px 12px">
  ${sw('swipe', T('gSwipe'), G.swipe)}${sw('lp', T('gLp'), G.lp)}${sw('full', T('gFull'), G.full)}${sw('confirm', T('gConfirm'), G.confirm)}
  <div class="switch"><div><b>${T('gTap')}</b></div><div class="seg" style="margin:0"><button data-gtap="open" class="${G.tap === 'open' ? 'on' : ''}">${T('gTapOpen')}</button><button data-gtap="menu" class="${G.tap === 'menu' ? 'on' : ''}">${T('gTapMenu')}</button></div></div>
  ${[
    ['tx', '📒', 'gKtx'],
    ['acc', '🏦', 'gKacc'],
    ['grp', '🗂️', 'gKgrp'],
    ['loan', '🤝', 'gKloan'],
    ['ast', '💎', 'nwAss']
  ]
    .map(
      ([k, ic, l]) =>
        `<div class="gkind"><div class="gkh">${ic} ${T(l)}</div><div class="gline"><span>${T('gLeft')}</span>${sel(k, 'L', 0)}${sel(k, 'L', 1)}</div><div class="gline"><span>${T('gRight')}</span>${sel(k, 'R', 0)}${sel(k, 'R', 1)}</div></div>`
    )
    .join('')}
  <div class="row" style="margin-top:10px"><button class="btn ghost sm" id="gReset">${T('gReset')}</button></div></div></div>`;
}
function bindGest() {
  const m = $('main');
  const g = () => {
    S.settings.gest = S.settings.gest || {};
    return S.settings.gest;
  };
  m.querySelectorAll('[data-gt]').forEach(
    el =>
      (el.onchange = () => {
        g()[el.dataset.gt] = el.checked;
        save();
        haptic('light');
      })
  );
  m.querySelectorAll('[data-gtap]').forEach(
    b =>
      (b.onclick = () => {
        g().tap = b.dataset.gtap;
        save();
        render();
      })
  );
  m.querySelectorAll('[data-gk]').forEach(
    el =>
      (el.onchange = () => {
        const [k, side, i] = el.dataset.gk.split('|');
        const G = GS();
        const o = g();
        o[k] = {L: ((o[k] && o[k].L) || G[k].L).slice(), R: ((o[k] && o[k].R) || G[k].R).slice()};
        o[k][side][+i] = el.value;
        save();
        haptic('light');
      })
  );
  if ($('gReset'))
    $('gReset').onclick = () => {
      delete S.settings.gest;
      save();
      render();
      toast('↺');
    };
}
