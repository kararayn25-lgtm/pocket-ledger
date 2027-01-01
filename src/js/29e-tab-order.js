/* ================= Settings › Tabs order =================
   The bottom tabs: S.settings.tabOrder = [ids] (tabsOrd(), 03). The sub-tabs of each tab: S.settings.subCfg[tab]
   (subOrder(), 03), edited with subTabsEditor (29b) — also by long-pressing a sub-tab. */
Object.assign(I18N.en, {
  toT: 'Tabs order',
  toSub: 'Put a tab before or after another, and order the sub-tabs inside each.',
  toH: 'Use ▲ ▼ to move a tab before or after another. Tap a sub-tab list to move and rename the tabs inside it. Tip: you can also long-press any sub-tab.',
  toMain: 'Bottom tabs',
  toLoanIn: 'Inside a loan',
  toDone: 'Done'
});
Object.assign(I18N.ar, {
  toT: 'ترتيب التبويبات',
  toSub: 'ضع تبويباً قبل أو بعد آخر، ورتّب التبويبات الفرعية داخل كل تبويب.',
  toH: 'استخدم ▲ ▼ لنقل التبويب قبل أو بعد غيره. اضغط قائمة التبويبات الفرعية لترتيبها وتسميتها. يمكنك أيضاً الضغط مطوّلاً على أي تبويب فرعي.',
  toMain: 'التبويبات السفلية',
  toLoanIn: 'داخل القرض',
  toDone: 'تم'
});
/* which sub-tab lists belong to each bottom tab */
const TO_SUBS = {tx: ['tx'], stats: ['stats'], accounts: ['accounts'], loans: ['loans', 'loan'], budget: ['budget']};
function tabsOrderEditor() {
  let first = true;
  const draw = () => {
    const l = tabsOrd();
    const subBtn = (k, lbl) => {
      const v = subOrder(k);
      if (v.length < 2) return '';
      return `<button type="button" class="tosub" data-tosub="${k}">${lbl ? `<b>${lbl}</b> ` : ''}${v.map(x => `${SUBI[x.id] || ''}&nbsp;${esc(subLabel(k, x))}`).join(' · ')} <span class="muted">${backArrow() === '‹' ? '›' : '‹'}</span></button>`;
    };
    openModal(
      `<h2>🔀 ${T('toT')}<button class="iconbtn" data-close>✕</button></h2><p class="muted">${T('toH')}</p>
    <div class="muted" style="font-weight:700;margin:6px 0">${T('toMain')}</div>
    <div class="wted">${l
      .map(
        ([k, e, lb], i) =>
          `<div class="torow"><div class="wtrow"><span class="wtic">${e}</span><b class="grow">${T(lb)}</b><button class="iconbtn" data-tom="${i}|-1" ${i ? '' : 'disabled'} aria-label="▲">▲</button><button class="iconbtn" data-tom="${i}|1" ${i < l.length - 1 ? '' : 'disabled'} aria-label="▼">▼</button></div>${(
            TO_SUBS[k] || []
          )
            .map(s => subBtn(s, s === 'loan' ? T('toLoanIn') + ':' : ''))
            .join('')}</div>`
      )
      .join('')}</div>
    <div class="row"><button class="btn grow" data-close>✓ ${T('toDone')}</button><button class="btn ghost" id="toReset">↩️ ${T('wReset')}</button></div>`,
      !first
    );
    first = false;
    $('modal')
      .querySelectorAll('[data-tom]')
      .forEach(
        b =>
          (b.onclick = () => {
            const [i, d] = b.dataset.tom.split('|').map(Number);
            const o = l.map(t => t[0]);
            [o[i], o[i + d]] = [o[i + d], o[i]];
            S.settings.tabOrder = o;
            save();
            haptic('light');
            render();
            draw();
          })
      );
    $('modal')
      .querySelectorAll('[data-tosub]')
      .forEach(
        b =>
          (b.onclick = () => {
            closeModal();
            setTimeout(() => subTabsEditor(b.dataset.tosub, tabsOrderEditor), 220);
          })
      );
    $('toReset').onclick = () => {
      delete S.settings.tabOrder;
      for (const k of Object.keys(SUBVIEWS)) if (S.settings.subCfg) delete S.settings.subCfg[k];
      save();
      haptic('success');
      render();
      draw();
    };
  };
  draw();
}
