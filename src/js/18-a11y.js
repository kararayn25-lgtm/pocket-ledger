/* ---------- accessibility (item 14): names for icon-only buttons, tab roles, live toasts, dialog roles ----------
   Runs on every DOM change; it only adds attributes, never changes how anything looks. */
Object.assign(I18N.en, {
  a11yPrev: 'Previous',
  a11yNext: 'Next',
  a11yAdd: 'Add transaction',
  a11ySearch: 'Search',
  a11yLang: 'Language',
  a11yTheme: 'Theme',
  a11yClose: 'Close',
  a11yDel: 'Delete digit',
  a11yMenu: 'More options',
  a11yTabs: 'Sections',
  a11ySub: 'Views'
});
Object.assign(I18N.ar, {
  a11yPrev: 'السابق',
  a11yNext: 'التالي',
  a11yAdd: 'إضافة معاملة',
  a11ySearch: 'بحث',
  a11yLang: 'اللغة',
  a11yTheme: 'المظهر',
  a11yClose: 'إغلاق',
  a11yDel: 'حذف رقم',
  a11yMenu: 'خيارات أخرى',
  a11yTabs: 'الأقسام',
  a11ySub: 'طرق العرض'
});
const A11Y_ID = {
  prev: 'a11yPrev',
  next: 'a11yNext',
  fab: 'a11yAdd',
  searchBtn: 'a11ySearch',
  langBtn: 'a11yLang',
  themeBtn: 'a11yTheme'
};
const A11Y_SYM = {
  '✕': 'a11yClose',
  '×': 'a11yClose',
  '⌫': 'a11yDel',
  '⋯': 'a11yMenu',
  '…': 'a11yMenu',
  '‹': 'a11yPrev',
  '›': 'a11yNext',
  '＋': 'add',
  '+': 'add'
};
const a11yTxt = el => (el.textContent || '').replace(/[\s\u200d\uFE0F]/g, '');
const a11yIconOnly = t => !t || !/[\p{L}\p{N}]/u.test(t);
function a11y(root) {
  if (!root || !root.querySelectorAll) return;
  for (const b of root.querySelectorAll('button,[role=button],label.btn')) {
    if (b.hasAttribute('aria-label')) continue;
    const t = a11yTxt(b);
    if (!a11yIconOnly(t)) continue;
    const k = A11Y_ID[b.id] || (b.hasAttribute('data-close') ? 'a11yClose' : '') || A11Y_SYM[t] || '';
    const lbl = k ? T(k) : b.title || b.dataset.tip || '';
    if (lbl) b.setAttribute('aria-label', lbl);
  }
  for (const c of root.querySelectorAll('.switch input[type=checkbox]:not([aria-label])')) {
    const s = c.closest('.switch'),
      b = s && s.querySelector('b');
    if (b) c.setAttribute('aria-label', b.textContent.trim());
  }
  for (const i of root.querySelectorAll(
    'input:not([aria-label]):not([type=hidden]),select:not([aria-label]),textarea:not([aria-label])'
  )) {
    if (i.closest('label')) continue;
    if (i.placeholder) i.setAttribute('aria-label', i.placeholder);
  }
  for (const s of root.querySelectorAll('svg:not([aria-hidden]):not([role])'))
    if (!s.closest('button,a')) s.setAttribute('role', 'img');
}
function a11yTabs() {
  const tb = $('tabs');
  if (tb) {
    tb.setAttribute('role', 'tablist');
    tb.setAttribute('aria-label', T('a11yTabs'));
    tb.querySelectorAll('button').forEach(b => {
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', b.classList.contains('on') ? 'true' : 'false');
    });
  }
  const st = $('subtabs');
  if (st) {
    st.setAttribute('role', 'tablist');
    st.setAttribute('aria-label', T('a11ySub'));
    st.querySelectorAll('button').forEach(b => {
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', b.classList.contains('on') ? 'true' : 'false');
    });
  }
}
(function () {
  const tt = $('toast');
  if (tt) {
    tt.setAttribute('role', 'status');
    tt.setAttribute('aria-live', 'polite');
  }
  const md = $('modal');
  if (md) {
    md.setAttribute('role', 'dialog');
    md.setAttribute('aria-modal', 'true');
  }
  const lk = $('lock');
  if (lk) {
    lk.setAttribute('role', 'dialog');
    lk.setAttribute('aria-modal', 'true');
    const lm = $('lockMsg');
    if (lm) {
      lm.id = 'lockMsg';
      lk.setAttribute('aria-labelledby', 'lockMsg');
      lm.setAttribute('aria-live', 'assertive');
    }
  }
  const dots = $('dots');
  if (dots) dots.setAttribute('aria-hidden', 'true');
  let q = false;
  new MutationObserver(() => {
    if (q) return;
    q = true;
    requestAnimationFrame(() => {
      q = false;
      try {
        a11y(document.body);
        a11yTabs();
      } catch (e) {}
    });
  }).observe(document.body, {childList: true, subtree: true});
  const tb = $('tabs');
  if (tb)
    new MutationObserver(() => a11yTabs()).observe(tb, {subtree: true, attributes: true, attributeFilter: ['class']});
  a11y(document.body);
})();
