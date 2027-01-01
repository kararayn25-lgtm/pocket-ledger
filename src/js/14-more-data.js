/* ================= More tab ================= */
function renderMore() {
  $('title').textContent = T('titleMore');
  const s = S.settings;
  $('main').innerHTML =
    moreTiles() +
    `
  <div class="card" data-sec="appear"><h3>${T('appearance')}</h3><div style="padding:12px 14px">
   <div class="grid2"><label class="f"><span>${T('language')}</span><select class="i" id="sLang"><option value="en">English</option><option value="ar">العربية</option></select></label>
   <label class="f"><span>${T('theme')}</span><select class="i" id="sTheme"><option value="auto">${T('tAuto')}</option><option value="light">${T('tLight')}</option><option value="dark">${T('tDark')}</option></select></label>
   <label class="f"><span>${T('icsT')}</span><select class="i" id="sIcs"><option value="line" ${s.icStyle !== 'emoji' ? 'selected' : ''}>${T('icsLine')}</option><option value="emoji" ${s.icStyle === 'emoji' ? 'selected' : ''}>${T('icsEmoji')}</option></select></label></div>
   <button type="button" class="icrow noic" id="sIcon">${PLI.svg(icCur(), 'icon', 'sr')}<div class="grow"><b>${T('icT')}</b><small>${esc(PLI.name(icCur(), L()))} · ${T('icSub', PLI.N)}</small></div><span class="muted">${backArrow() === '‹' ? '›' : '‹'}</span></button>
   <button type="button" class="icrow" id="sTabsO"><span class="e" style="font-size:22px">🔀</span><div class="grow"><b>${T('toT')}</b><small>${T('toSub')}</small></div><span class="muted">${backArrow() === '‹' ? '›' : '‹'}</span></button>
   <span class="muted" style="font-weight:600">${T('accent')}</span><div class="swatches" style="margin-top:6px">${Object.entries(
     ACCENTS
   )
     .map(
       ([k, v]) =>
         `<div class="swatch ${s.accent === k ? 'on' : ''}" data-accent="${k}" title="${k === 'you' ? T('accYou') : k}" style="background:linear-gradient(135deg,${v[0]},${v[1]})"></div>`
     )
     .join('')}</div>
   <div style="margin-top:14px"><span class="muted" style="font-weight:600">${T('uiSize')}</span><div class="seg" style="margin-top:6px">${['auto', 'xs', 'sm', 'md', 'lg', 'xl'].map(k => `<button class="${(s.uiSize || 'auto') === k ? 'on' : ''}" data-uisz="${k}" title="${T('sz_' + k)}" style="font-size:${{auto: 15, xs: 11, sm: 12.5, md: 14, lg: 15.5, xl: 17}[k]}px">${k === 'auto' ? '📱' : 'A'}</button>`).join('')}</div><div class="muted">${T('sz_' + (s.uiSize || 'auto'))} · ${T('szHint')}</div></div>
   <div style="margin-top:12px"><span class="muted" style="font-weight:600">${T('tabLbl')}</span><div class="seg" style="margin-top:6px">${[
     ['active', 'tlActive', '🔤'],
     ['all', 'tlAll', '🔤🔤'],
     ['none', 'tlNone', '🔣']
   ]
     .map(
       ([k, l, ic]) =>
         `<button class="${(s.tabLabels || 'active') === k ? 'on' : ''}" data-tlb="${k}" title="${T(l)}">${ic} <small>${T(l)}</small></button>`
     )
     .join('')}</div></div>
   <div class="switch" style="margin-top:6px"><div><b>${T('motion')}</b></div><label class="tg"><input type="checkbox" id="sMotion" ${s.motion !== false ? 'checked' : ''}><span></span></label></div>
   ${window.AndroidBridge && AndroidBridge.setQuickNotif ? `<div class="switch"><div><b>${T('qnL')}</b><div class="muted">${T('qnH')}</div></div><label class="tg"><input type="checkbox" id="sQn" ${AndroidBridge.getQuickNotif() ? 'checked' : ''}><span></span></label></div>` : ''}
   ${window.AndroidBridge || navigator.vibrate || IOSW ? `<div class="switch"><div><b>${T('haptics')}</b></div><label class="tg"><input type="checkbox" id="sHap" ${s.haptics !== false ? 'checked' : ''}><span></span></label></div>` : ''}</div></div>
  ${gestHTML()}<div class="card" data-sec="rec"><h3>${T('recurring')} <button class="btn sm" id="addRec">＋ ${T('add')}</button></h3><div class="list">${
    S.recurring.length
      ? S.recurring
          .map(r => {
            const c = r.tpl.type !== 'tr' ? cat(r.tpl.type, r.tpl.catId) : null;
            return `<div class="li"><div class="ic" style="${chipBg(c ? catColor(r.tpl.type, c.id) : 'var(--sOther)')}">${c?.icon || '💱'}</div><div class="grow"><b>${esc(r.tpl.note || nm(c) || T('transfer'))}</b> <span class="${r.tpl.type === 'inc' ? 'inc' : r.tpl.type === 'exp' ? 'exp' : 'trc'}">${fmt(r.tpl.amount, accCur(r.tpl.accountId))}</span><div class="muted">${T('f_' + r.freq)} · ${T('nextOn', fdate(r.next))}${r.end ? ' · ' + T('ends', fdate(r.end)) : ''}${r.active ? '' : ' · ' + T('paused')}</div></div><button class="btn ghost sm" data-rtog="${r.id}">${r.active ? T('pause') : T('resume')}</button><button class="btn ghost sm" data-redit="${r.id}">${T('edit')}</button></div>`;
          })
          .join('')
      : `<div class="li muted">${T('noRec')}</div>`
  }</div></div>
  <div class="card" data-sec="tpl"><h3>${T('templates')}</h3><div class="list">${S.templates.length ? S.templates.map(tp => `<div class="li"><div class="grow"><b>${esc(tp.name)}</b><div class="muted">${tp.tpl.type === 'inc' ? T('incomeS') : tp.tpl.type === 'exp' ? T('expenseS') : T('transfer')} · ${fmt(tp.tpl.amount, accCur(tp.tpl.accountId))}</div></div><button class="btn ghost sm" data-tuse="${tp.id}">${T('use')}</button><button class="btn ghost sm" data-tdel="${tp.id}">${T('del')}</button></div>`).join('') : `<div class="li muted">${T('noTpl')}</div>`}</div></div>
  <div class="card" data-sec="cats"><h3>${T('categories')}</h3><div style="padding:12px 14px" class="row"><button class="btn ghost" data-cats="exp">${T('expCats')}</button><button class="btn ghost" data-cats="inc">${T('incCats')}</button><button class="btn ghost" id="mg2">${T('manageGroups')}</button></div></div>
  <div class="card" data-sec="set"><h3>${T('settings')}</h3><div style="padding:12px 14px">
   <div class="grid2"><label class="f"><span>${T('mainCur')}</span><select class="i" id="sMain">${curOpts(s.main)}</select></label>
   <label class="f"><span>${T('symPos')}</span><select class="i" id="sPos"><option value="1" ${s.symbolAfter ? 'selected' : ''}>${T('after')}</option><option value="0" ${!s.symbolAfter ? 'selected' : ''}>${T('before')}</option></select></label>
   <div style="grid-column:1/-1"><span class="muted" style="font-weight:600">${T('rates')}</span> <span class="muted">${T('ratesHint')}</span></div>
   ${usedCurs()
     .map(
       c =>
         `<label class="f"><span>${T('rateLbl', c)}</span><div class="row" style="flex-wrap:nowrap"><input class="i" data-rate="${c}" type="number" step="any" value="${s.rates[c] || ''}"><b>IQD</b></div></label>`
     )
     .join('')}
   <label class="f"><span>${T('weekStart')}</span><select class="i" id="sWeek">${[0, 1, 2, 3, 4, 5, 6].map(i => `<option value="${i}" ${i == s.weekStart ? 'selected' : ''}>${WD(i)}</option>`).join('')}</select></label>
   <label class="f" style="grid-column:1/-1"><span>${T('monthStart')}</span><select class="i" id="sMs">${Array.from({length: 28}, (_, i) => `<option ${i + 1 == s.monthStart ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label></div>
   <label class="f"><input type="checkbox" id="sCarry" ${s.carryOver ? 'checked' : ''}> ${T('carry')}</label>
   <div class="row"><button class="btn" id="sSave">${T('saveSettings')}</button></div></div></div>
  <div class="card" data-sec="sec"><h3>${T('security')}</h3><div style="padding:6px 14px 12px">${securityHTML()}</div></div>${remindersHTML()}${warrCardHTML()}${rpCardHTML()}${accCardHTML()}
  <div class="card" data-sec="bk"><h3>${T('backup')}</h3><div style="padding:12px 14px" class="row">
   ${window.AndroidBridge && AndroidBridge.pickBackupFolder ? `<div style="width:100%"><button class="btn ghost" id="bkFolder">${T('autoFolder')}</button><div class="muted" style="margin-top:4px">${AndroidBridge.hasBackupFolder() ? T('autoStatus', esc(AndroidBridge.backupFolderName()), M.lastAuto ? fdate(M.lastAuto) : '—') : T('autoNone')}${M.enc ? ' · ' + T('autoEnc') : ''}</div></div>` : ''}
   <label class="f" style="width:100%;margin:0"><span>${T('bkRemind')}</span><select class="i" id="sBkR">${[0, 3, 7, 14, 30].map(n => `<option value="${n}" ${(s.bkRemind ?? 7) == n ? 'selected' : ''}>${n ? T('everyN', n) : T('off')}</option>`).join('')}</select></label>
   <button class="btn" id="xlsx">${T('xls')}</button><button class="btn ghost" id="csv">CSV</button><button class="btn ghost" id="bk">${T('bk')}</button><label class="btn ghost" style="cursor:pointer">${T('rs')}<input type="file" accept=".json,application/json" id="rs" hidden></label>
   <label class="btn ghost" style="cursor:pointer">${T('imp')}<input type="file" accept=".xlsx,.xls,.csv,.tsv,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" id="imp" hidden></label>
   <div class="muted" style="width:100%">${T('dataLocal')} <span id="stUse"></span></div>
   <button class="btn ghost sm" id="errLog">🩺 ${T('elT')}${elCount() ? ` <span class="badge">${elCount()}</span>` : ''}</button>
   <button class="btn danger sm" id="wipe">${T('wipe')}</button></div></div>
  ${profCardHTML()}${bankCardHTML()}${syncCardHTML()}${typeof guideCardHTML === 'function' ? guideCardHTML() : ''}
  <div class="muted" style="text-align:center;margin:20px 0">${T('app')} · v${APPV} · ${T('nTx', S.tx.length)}${/^https?:/.test(location.protocol) ? `<br><a href="about.html">${L() === 'ar' ? 'عن واليتي' : 'About'}</a> · <a href="privacy.html">${L() === 'ar' ? 'سياسة الخصوصية' : 'Privacy policy'}</a>` : ''}</div>`;
  moreView();
  if (typeof guideBind === 'function') guideBind();
  $('sTheme').value = s.theme;
  $('sLang').value = L();
  $('sLang').onchange = e => {
    s.lang = e.target.value;
    save();
    render();
  };
  $('sTheme').onchange = e => {
    s.theme = e.target.value;
    save();
    render();
  };
  if ($('sQn'))
    $('sQn').onchange = e => {
      const on = e.target.checked;
      try {
        const ab = AndroidBridge;
        if (on && ab.notifAllowed && !ab.notifAllowed()) ab.askNotif();
        quickNotif(on);
      } catch (x) {}
      toast(T(on ? 'qnOn' : 'qnOff'));
    };
  $('sIcs').onchange = e => {
    s.icStyle = e.target.value;
    save();
    render();
  };
  if ($('sIcon')) $('sIcon').onclick = icPicker;
  if ($('sTabsO')) $('sTabsO').onclick = () => tabsOrderEditor();
  if ($('errLog')) $('errLog').onclick = errLogView;
  bankBind();
  syncBind();
  profBind();
  if ($('stUse'))
    DS.usage().then(u => {
      const el = $('stUse');
      if (el)
        el.textContent =
          '· ' +
          (DS.where === 'idb' ? 'IndexedDB' : 'localStorage') +
          (u ? ' · ' + (u / 1048576).toFixed(1) + ' MB' : '');
    });
  $('mg2').onclick = groupManager;
  $('sSave').onclick = () => {
    $('main')
      .querySelectorAll('[data-rate]')
      .forEach(el => {
        const v = +el.value;
        if (v > 0) s.rates[el.dataset.rate] = v;
      });
    if (!ensureRate($('sMain').value)) return;
    Object.assign(s, {
      main: $('sMain').value,
      symbolAfter: $('sPos').value === '1',
      weekStart: +$('sWeek').value,
      monthStart: +$('sMs').value,
      carryOver: $('sCarry').checked
    });
    save();
    render();
    toast(T('settingsSaved'));
  };
  $('addRec').onclick = () => recForm();
  bindSecurity();
  bindReminders();
  rpBind();
  accBind();
  $('main')
    .querySelectorAll('[data-uisz]')
    .forEach(
      b =>
        (b.onclick = () => {
          s.uiSize = b.dataset.uisz;
          save();
          render();
        })
    );
  $('main')
    .querySelectorAll('[data-tlb]')
    .forEach(
      b =>
        (b.onclick = () => {
          s.tabLabels = b.dataset.tlb;
          save();
          render();
        })
    );
  bindGest();
  $('sMotion').onchange = e => {
    s.motion = e.target.checked;
    save();
    render();
  };
  if ($('sHap'))
    $('sHap').onchange = e => {
      s.haptics = e.target.checked;
      save();
      if (e.target.checked) haptic('success');
    };
  $('sBkR').onchange = e => {
    s.bkRemind = +e.target.value;
    save();
  };
  if ($('bkFolder'))
    $('bkFolder').onclick = () => {
      suppressLock();
      AndroidBridge.pickBackupFolder();
    };
  $('xlsx').onclick = exportXLS;
  $('csv').onclick = exportCSV;
  $('bk').onclick = backupModal;
  $('rs').onchange = restore;
  $('imp').onchange = importCSV;
  $('wipe').onclick = async () => {
    if (confirm(T('wipeQ')) && prompt(T('typeErase')) === 'ERASE') {
      const lang = S.settings.lang;
      bioOff();
      await DS.clear();
      await IDB.clear();
      M = {lang, firstUse: todayS()};
      CK = null;
      S = defaults();
      S.settings.lang = lang;
      migrate();
      save();
      render();
      toast(T('erased'));
    }
  };
}
function recForm(r) {
  const isNew = !r;
  r = r || {
    id: uid(),
    freq: 'monthly',
    next: todayS(),
    end: '',
    active: true,
    tpl: {type: 'exp', amount: 0, accountId: firstPlainAcc(), catId: S.categories.exp[0]?.id, note: ''}
  };
  const tp = r.tpl;
  const draw = () => {
    const cats = S.categories[tp.type] || [];
    openModal(`<h2>${isNew ? T('newRec') : T('editRec')}<button class="iconbtn" data-close>✕</button></h2>
  <div class="seg"><button class="${tp.type === 'inc' ? 'on inc' : ''}" data-rty="inc">${T('incomeS')}</button><button class="${tp.type === 'exp' ? 'on exp' : ''}" data-rty="exp">${T('expenseS')}</button><button class="${tp.type === 'tr' ? 'on' : ''}" data-rty="tr">${T('transfer')}</button></div>
  <div class="grid2"><label class="f"><span>${T('amount')}</span><input type="text" inputmode="decimal" data-money class="i" id="rAmt" value="${tp.amount || ''}"></label>
  <label class="f"><span>${T('freq')}</span><select class="i" id="rFreq">${['daily', 'weekly', 'monthly', 'yearly'].map(f => `<option value="${f}" ${f === r.freq ? 'selected' : ''}>${T('f_' + f)}</option>`).join('')}</select></label>
  <label class="f"><span>${T('nextDate')}</span><input class="i" type="date" id="rNext" value="${r.next}"></label>
  <label class="f"><span>${T('endDate')}</span><input class="i" type="date" id="rEnd" value="${r.end || ''}"></label>
  <label class="f"><span>${tp.type === 'tr' ? T('from') : T('account')}</span><select class="i" id="rAcc">${accOpts(tp.accountId)}</select></label>
  ${
    tp.type === 'tr'
      ? `<label class="f"><span>${T('to')}</span><select class="i" id="rTo">${accOpts(tp.toAccountId)}</select></label>`
      : `<label class="f"><span>${T('category')}</span><select class="i" id="rCat">${cats.map(c => `<option value="${c.id}" ${c.id === tp.catId ? 'selected' : ''}>${c.icon} ${esc(nm(c))}</option>`).join('')}</select></label>`
  }</div>
  <label class="f"><span>${T('note')}</span><input class="i" id="rNote" value="${esc(tp.note || '')}"></label>
  <div class="muted" style="margin-bottom:10px">${T('recAuto')}</div>
  <div class="row"><button class="btn" id="rSave">${T('save')}</button>${!isNew ? `<button class="btn danger" id="rDel">${T('del')}</button>` : ''}</div>`);
    const keep = () => {
      tp.amount = +$('rAmt').value || 0;
      r.freq = $('rFreq').value;
      r.next = $('rNext').value;
      r.end = $('rEnd').value;
      tp.accountId = $('rAcc').value;
      if ($('rTo')) tp.toAccountId = $('rTo').value;
      if ($('rCat')) tp.catId = $('rCat').value;
      tp.note = $('rNote').value;
    };
    $('modal')
      .querySelectorAll('[data-rty]')
      .forEach(
        b =>
          (b.onclick = () => {
            keep();
            tp.type = b.dataset.rty;
            if (tp.type !== 'tr') {
              tp.catId = S.categories[tp.type][0]?.id;
              delete tp.toAccountId;
            } else {
              delete tp.catId;
              tp.toAccountId = S.accounts.find(a => a.id !== tp.accountId && !a.loanId)?.id;
            }
            draw();
          })
      );
    $('rSave').onclick = () => {
      keep();
      if (!(tp.amount > 0)) return toast(T('invalidAmt'));
      if (!r.next) return toast(T('pickDate'));
      if (tp.type === 'tr' && tp.accountId === tp.toAccountId) return toast(T('sameAcc'));
      if (isNew) S.recurring.push(r);
      save();
      runRecurring();
      closeModal();
      render();
    };
    if ($('rDel'))
      $('rDel').onclick = () => {
        closeModal();
        undoable(() => {
          S.recurring = S.recurring.filter(x => x.id !== r.id);
        });
      };
  };
  draw();
}
function catManager(type) {
  const draw = () => {
    const cats = S.categories[type];
    openModal(`<h2>${type === 'exp' ? T('expCats') : T('incCats')}<button class="iconbtn" data-close>✕</button></h2>
   <div class="list card">${cats
     .map(
       (
         c,
         i
       ) => `<div class="li"><input class="i" style="width:52px;text-align:center;padding:8px 4px" data-cicon="${c.id}" value="${esc(c.icon)}"><div class="grow"><input class="i" data-cname="${c.id}" value="${esc(nm(c))}"><input class="i" style="margin-top:6px;font-size:13px" data-csubs="${c.id}" value="${esc(c.subs.join(', '))}" placeholder="${T('subsPh')}"></div>
   <div style="display:flex;flex-direction:column;gap:4px"><button class="iconbtn" data-cup="${i}" title="${T('moveUp')}">▲</button><button class="iconbtn" data-cdel="${c.id}" title="${T('del')}">🗑️</button></div></div>`
     )
     .join('')}</div>
   <div class="row"><button class="btn ghost" id="cAdd">＋ ${T('addCat')}</button><button class="btn" id="cSave">${T('save')}</button></div>`);
    const keep = () => {
      cats.forEach(c => {
        c.icon = document.querySelector(`[data-cicon="${c.id}"]`).value.trim() || '❓';
        const nv = document.querySelector(`[data-cname="${c.id}"]`).value.trim() || T('unnamed');
        if (!(c.key && nv === T(c.key))) {
          c.name = nv;
          delete c.key;
        }
        c.subs = document
          .querySelector(`[data-csubs="${c.id}"]`)
          .value.split(/[,،]/)
          .map(x => x.trim())
          .filter(Boolean);
      });
    };
    $('cAdd').onclick = () => {
      keep();
      cats.push({id: uid(), icon: '🏷️', name: T('newCat'), subs: []});
      draw();
    };
    $('cSave').onclick = () => {
      keep();
      save();
      closeModal();
      render();
      toast(T('catsSaved'));
    };
    $('modal')
      .querySelectorAll('[data-cup]')
      .forEach(
        b =>
          (b.onclick = () => {
            keep();
            const i = +b.dataset.cup;
            if (i > 0) [cats[i - 1], cats[i]] = [cats[i], cats[i - 1]];
            draw();
          })
      );
    $('modal')
      .querySelectorAll('[data-cdel]')
      .forEach(
        b =>
          (b.onclick = () => {
            const id = b.dataset.cdel;
            const n = S.tx.filter(t => t.catId === id).length;
            if (n) {
              const other = cats.find(c => c.id !== id && c.key === 'cOther') || cats.find(c => c.id !== id);
              if (!other) return toast(T('keepOne'));
              if (!confirm(T('moveCatTx', n, nm(other)))) return;
              S.tx.forEach(t => {
                if (t.catId === id) {
                  t.catId = other.id;
                  delete t.sub;
                }
              });
            } else if (!confirm(T('delCat'))) return;
            keep();
            S.categories[type] = S.categories[type].filter(c => c.id !== id);
            delete S.budgets[id];
            save();
            draw();
          })
      );
  };
  draw();
}

/* ================= Export / backup ================= */
function txRows() {
  return sortTx(S.tx)
    .reverse()
    .map(t => {
      const c = t.type !== 'tr' ? cat(t.type, t.catId) : null;
      const r = {};
      r[T('x_date')] = t.date;
      r[T('x_type')] = t.type === 'inc' ? T('incomeS') : t.type === 'exp' ? T('expenseS') : T('transfer');
      r[T('x_acc')] = nm(acc(t.accountId));
      r[T('x_to')] = t.type === 'tr' ? trToName(t) : '';
      r[T('x_cat')] = c ? nm(c) : '';
      r[T('x_sub')] = t.sub ? subT(t.sub) : '';
      r[T('x_amt')] = t.amount;
      r[T('x_cur')] = txCur(t);
      r[T('x_fee')] = t.fee || '';
      r[T('x_note')] = t.note || '';
      r[T('x_shop')] = t.shop || '';
      r[T('x_desc')] = t.desc || '';
      r[T('x_tags')] = (t.tags || []).join(', ');
      return r;
    });
}
function download(name, data, mime) {
  if (window.AndroidBridge) {
    suppressLock();
    AndroidBridge.saveFile(name, mime, data);
    return;
  }
  const b = new Blob([data], {type: mime});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 500);
}
function exportCSV() {
  // English headers so it can be re-imported
  const rows = sortTx(S.tx)
    .reverse()
    .map(t => {
      const c = t.type !== 'tr' ? cat(t.type, t.catId) : null;
      return {
        Date: t.date,
        Type: {inc: 'Income', exp: 'Expense', tr: 'Transfer'}[t.type],
        Account: nm(acc(t.accountId)),
        ToAccount: t.type === 'tr' ? trToName(t) : '',
        Category: c ? nm(c) : '',
        Subcategory: t.sub || '',
        Amount: t.amount,
        Currency: txCur(t),
        Fee: t.fee || '',
        Note: t.note || '',
        Shop: t.shop || '',
        Description: t.desc || '',
        Tags: (t.tags || []).join(';')
      };
    });
  if (!rows.length) return toast(T('noTxs'));
  const h = Object.keys(rows[0]);
  const q = v => {
    v = String(v ?? '');
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  };
  download(
    `pocket-ledger-${todayS()}.csv`,
    '﻿' + [h.join(','), ...rows.map(r => h.map(k => q(r[k])).join(','))].join('\r\n'),
    'text/csv;charset=utf-8'
  );
}
function exportXLS() {
  const x = v => String(v ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  const cell = v =>
    typeof v === 'number'
      ? `<Cell><Data ss:Type="Number">${v}</Data></Cell>`
      : `<Cell><Data ss:Type="String">${x(v)}</Data></Cell>`;
  const rtl =
    L() === 'ar'
      ? '<WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel"><DisplayRightToLeft/></WorksheetOptions>'
      : '';
  const sheet = (name, rows) => {
    if (!rows.length) rows = [{'—': T('noData')}];
    const h = Object.keys(rows[0]);
    return `<Worksheet ss:Name="${x(name)}"><Table><Row>${h.map(k => `<Cell ss:StyleID="h"><Data ss:Type="String">${x(k)}</Data></Cell>`).join('')}</Row>${rows.map(r => `<Row>${h.map(k => cell(r[k])).join('')}</Row>`).join('')}</Table>${rtl}</Worksheet>`;
  };
  const R = pairs => {
    const o = {};
    pairs.forEach(([k, v]) => (o[T(k)] = v));
    return o;
  };
  const accRows = S.accounts.map(a =>
    R([
      ['x_acc', nm(a)],
      ['x_group', nm(grp(a.groupId))],
      ['x_cur', a.cur],
      ['x_open', +a.initial || 0],
      ['x_bal', Math.round(balance(a.id) * 100) / 100]
    ])
  );
  const mon = {};
  S.tx.forEach(t => {
    const k = t.date.slice(0, 7);
    mon[k] = mon[k] || {inc: 0, exp: 0};
    const tt = totals([t]);
    mon[k].inc += tt.inc;
    mon[k].exp += tt.exp;
  });
  const monRows = Object.keys(mon)
    .sort()
    .map(k =>
      R([
        ['x_month', k],
        ['income', mon[k].inc],
        ['expenses', mon[k].exp],
        ['net', mon[k].inc - mon[k].exp]
      ])
    );
  const catRows = [];
  ['exp', 'inc'].forEach(ty =>
    S.categories[ty].forEach(c => {
      const v = S.tx.filter(t => t.type === ty && t.catId === c.id).reduce((s, t) => s + conv(t.amount, txCur(t)), 0);
      if (v)
        catRows.push(
          R([
            ['x_type', ty === 'exp' ? T('expenseS') : T('incomeS')],
            ['x_cat', nm(c)],
            ['x_total', v],
            ['x_budget', ty === 'exp' ? +S.budgets[c.id] || '' : '']
          ])
        );
    })
  );
  const loanRows = S.loans.map(l => {
    const st = loanState(l);
    return R([
      ['x_loan', l.name],
      ['x_type', l.kind === 'borrowed' ? T('kBorrowed') : T('kLent')],
      ['x_party', l.party || ''],
      ['principal', +l.principal],
      ['x_cur', l.cur],
      ['x_rate', +l.rate || 0],
      ['instCount', `${Math.min(st.paidCount, st.sched.length)}/${st.sched.length}`],
      ['x_remain', Math.round(st.remaining * 100) / 100],
      ['x_pct', Math.round(st.pct * 10) / 10],
      ['x_next', st.next ? st.next.date : '']
    ]);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Styles><Style ss:ID="h"><Font ss:Bold="1"/><Interior ss:Color="#DDEBF7" ss:Pattern="Solid"/></Style></Styles>${sheet(T('sh_tx'), txRows())}${sheet(T('sh_acc'), accRows)}${sheet(T('sh_mon'), monRows)}${sheet(T('sh_cat'), catRows)}${sheet(T('sh_loans'), loanRows)}</Workbook>`;
  download(`pocket-ledger-${todayS()}.xls`, xml, 'application/vnd.ms-excel');
  toast(T('xlsDone'));
}
async function buildBackup(enc) {
  const photos = {};
  const ids = typeof photoIdsUsed === 'function' ? photoIdsUsed() : S.tx.flatMap(t => t.photos || []);
  for (const id of ids) {
    const v = await photoGet(id);
    if (v) photos[id] = v;
  }
  const txt = JSON.stringify({app: 'pocket-ledger', v: 3, date: new Date().toISOString(), data: S, photos});
  if (!enc) return txt;
  const o = await encStr(txt, enc.key);
  return JSON.stringify({app: 'pocket-ledger', enc: 1, salt: enc.salt, iter: enc.iter, iv: o.iv, ct: o.ct});
}
function backupModal() {
  openModal(`<h2>${T('bkTitle')}<button class="iconbtn" data-close>✕</button></h2>
   <label class="f"><span>${T('bkPw')}</span><input class="i" type="password" id="bkP1" autocomplete="new-password"></label>
   <label class="f"><span>${T('bkPw2')}</span><input class="i" type="password" id="bkP2" autocomplete="new-password"></label>
   <div class="muted" style="margin-bottom:12px">${T('bkHint')}</div><div class="row"><button class="btn block" id="bkGo">${T('bk')}</button></div>`);
  $('bkGo').onclick = async () => {
    const p1 = $('bkP1').value,
      p2 = $('bkP2').value;
    if (p1 && p1 !== p2) return toast(T('pwMismatch'));
    if (p1 && !hasSubtle()) return toast(T('noCrypto'));
    $('bkGo').disabled = true;
    $('bkGo').textContent = '…';
    let enc = null;
    if (p1) {
      const salt = newSalt();
      enc = {key: await deriveKey(p1, salt, ITER), salt, iter: ITER};
    }
    const str = await buildBackup(enc);
    download(`pocket-ledger-backup-${todayS()}${enc ? '-encrypted' : ''}.json`, str, 'application/json');
    M.lastBackup = todayS();
    saveMeta();
    closeModal();
    toast(T('bkDone'));
    render();
  };
}
async function autoBackupIfDue() {
  try {
    if (!(window.AndroidBridge && AndroidBridge.hasBackupFolder && AndroidBridge.hasBackupFolder())) return;
    if (M.lastAuto === todayS()) return;
    const str = await buildBackup(M.enc && CK ? {key: CK, salt: M.enc.salt, iter: M.enc.iter} : null);
    if (AndroidBridge.autoBackup(`pocket-ledger-auto-${todayS()}.json`, str) === 'ok') {
      M.lastAuto = todayS();
      M.lastBackup = todayS();
      saveMeta();
    }
  } catch (e) {}
}
window.onFolderPicked = name => {
  M.lastAuto = '';
  saveMeta();
  autoBackupIfDue().then(() => {
    if (U.tab === 'more') render();
  });
  toast('📁 ' + name);
};
function askPassword(label, cb) {
  openModal(
    `<h2>🔑 ${label}<button class="iconbtn" data-close>✕</button></h2><label class="f"><input class="i" type="password" id="apw" autocomplete="off"></label><div class="row"><button class="btn" id="apwGo">OK</button></div>`
  );
  $('apw').focus();
  $('apwGo').onclick = () => {
    const v = $('apw').value;
    closeModal();
    cb(v);
  };
}
function restore(e) {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => restoreText(r.result);
  r.readAsText(f);
  e.target.value = '';
}
async function restoreText(txt) {
  let d;
  try {
    d = JSON.parse(txt);
  } catch (e) {
    return toast(T('badBk'));
  }
  if (d.enc) {
    if (!hasSubtle()) return toast(T('noCrypto'));
    return askPassword(T('bkPassAsk'), async pw => {
      try {
        const key = await deriveKey(pw, d.salt, d.iter);
        applyRestore(JSON.parse(await decStr(d, key)));
      } catch (e) {
        toast(T('wrongPw'));
      }
    });
  }
  applyRestore(d);
}
async function applyRestore(d) {
  const data = d && d.app === 'pocket-ledger' ? d.data : d;
  if (!data || !data.accounts || !data.tx) return toast(T('badBk'));
  if (!confirm(T('restoreQ', data.tx.length))) return;
  const pin = S.settings.pinHash;
  S = data;
  S.settings.pinHash = M.enc ? undefined : pin;
  migrate();
  if (d.photos) for (const [k, v] of Object.entries(d.photos)) await IDB.put(k, M.enc && CK ? await encStr(v) : v);
  await migratePhotos();
  save();
  render();
  toast(T('restored'));
}
function backupBannerHTML() {
  const days = S.settings.bkRemind ?? 7;
  if (!days || S.tx.length < 3) return '';
  const last = M.lastBackup || M.firstUse || todayS();
  const n = daysBetween(last, todayS());
  if (n < days) return '';
  return `<div class="banner"><div style="font-size:22px">💾</div><div class="grow">${M.lastBackup ? T('bkAgo', n) : T('bkNever')}</div><button class="btn sm" data-bkn="1">${T('bkNow')}</button></div>`;
}
/* ================= Import: Money Manager export, any .xlsx, CSV/TSV ================= */
async function unzipEntries(buf) {
  const u8 = new Uint8Array(buf),
    dv = new DataView(buf);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw 'zip';
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  const out = {};
  for (let k = 0; k < n; k++) {
    const meth = dv.getUint16(p + 10, true),
      csz = dv.getUint32(p + 20, true),
      fl = dv.getUint16(p + 28, true),
      xl = dv.getUint16(p + 30, true),
      cl = dv.getUint16(p + 32, true),
      off = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + fl));
    const lh = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    out[name] = {meth, data: u8.subarray(lh, lh + csz)};
    p += 46 + fl + xl + cl;
  }
  return out;
}
async function zipText(ent) {
  if (!ent) return null;
  if (ent.meth === 0) return new TextDecoder().decode(ent.data);
  const ds = new DecompressionStream('deflate-raw');
  const st = new Blob([ent.data]).stream().pipeThrough(ds);
  return await new Response(st).text();
}
async function readXlsx(buf) {
  const z = await unzipEntries(buf);
  const X = t => new DOMParser().parseFromString(t, 'application/xml');
  const ss = [];
  const sst = await zipText(z['xl/sharedStrings.xml']);
  if (sst)
    for (const si of X(sst).getElementsByTagName('si'))
      ss.push([...si.getElementsByTagName('t')].map(t => t.textContent).join(''));
  let sheet = 'xl/worksheets/sheet1.xml';
  try {
    const wb = X(await zipText(z['xl/workbook.xml']));
    const rid = wb.getElementsByTagName('sheet')[0].getAttribute('r:id');
    const rels = X(await zipText(z['xl/_rels/workbook.xml.rels']));
    for (const r of rels.getElementsByTagName('Relationship'))
      if (r.getAttribute('Id') === rid) {
        let t = r.getAttribute('Target');
        sheet = t.startsWith('/') ? t.slice(1) : 'xl/' + t.replace(/^\.\//, '');
      }
  } catch (e) {}
  if (!z[sheet])
    sheet = Object.keys(z)
      .filter(k => /^xl\/worksheets\/sheet\d*\.xml$/.test(k))
      .sort()[0];
  const doc = X(await zipText(z[sheet]));
  const rows = [];
  const col = r => {
    let n = 0;
    for (const ch of r.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64;
    return n - 1;
  };
  for (const row of doc.getElementsByTagName('row')) {
    const a = [];
    let ci = 0;
    for (const c of row.getElementsByTagName('c')) {
      const r = c.getAttribute('r');
      if (r) ci = col(r);
      const t = c.getAttribute('t');
      const v = c.getElementsByTagName('v')[0];
      let val = '';
      if (t === 's') val = ss[+v?.textContent] ?? '';
      else if (t === 'inlineStr') val = [...c.getElementsByTagName('t')].map(x => x.textContent).join('');
      else if (v) {
        val = v.textContent;
        if (t !== 'str' && t !== 'b' && val !== '' && !isNaN(val)) val = +val;
      }
      a[ci] = val;
      ci++;
    }
    for (let k = 0; k < a.length; k++) if (a[k] === undefined) a[k] = '';
    rows.push(a);
  }
  return rows;
}
function readHtmlTable(txt) {
  const d = new DOMParser().parseFromString(txt, 'text/html');
  let rows = [...d.querySelectorAll('tr')].map(tr => [...tr.children].map(c => c.textContent.trim()));
  if (!rows.length) {
    const x = new DOMParser().parseFromString(txt, 'application/xml');
    rows = [...x.getElementsByTagName('Row')].map(r =>
      [...r.getElementsByTagName('Cell')].map(c => c.textContent.trim())
    );
  }
  return rows;
}
function parseDelim(txt) {
  const first = txt.split(/\r?\n/)[0] || '';
  const d = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  if (d === ',') return parseCSV(txt);
  return parseCSV(
    txt
      .split(/\r?\n/)
      .map(l =>
        l
          .split(d)
          .map(v => (/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v))
          .join(',')
      )
      .join('\n')
  );
}
const arDig = v =>
  String(v ?? '')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/٫/g, '.')
    .replace(/٬/g, ',');
function impNum(v) {
  if (typeof v === 'number') return v;
  let s = arDig(v).trim();
  const neg = /^\(.*\)$/.test(s) || /^-|-$/.test(s.replace(/[^\d\-()]/g, ''));
  s = s.replace(/[^\d.,]/g, '');
  if (/,\d{1,2}$/.test(s) && s.indexOf('.') < 0) s = s.replace(',', '.');
  s = s.replace(/,/g, '');
  const n = parseFloat(s);
  return isNaN(n) ? NaN : neg ? -n : n;
}
function impDateParts(v) {
  if (typeof v === 'number' && v > 20000 && v < 80000) {
    const d = new Date(Math.round((v - 25569) * 864e5));
    return {iso: d.toISOString().slice(0, 10)};
  }
  const s = arDig(v).trim();
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return {iso: `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`};
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if (m) {
    let y = +m[3];
    if (y < 100) y += 2000;
    return {a: +m[1], b: +m[2], y};
  }
  const t = Date.parse(s);
  if (!isNaN(t)) {
    const d = new Date(t);
    return {iso: ymd(d)};
  }
  return null;
}
const IMPH = {
  date: ['date', 'period', 'time', 'التاريخ', 'الفترة', 'الوقت'],
  account: ['account', 'accounts', 'الحساب', 'الحسابات'],
  to: ['toaccount', 'to account', 'to', 'إلى'],
  category: ['category', 'الفئة', 'التصنيف'],
  sub: ['subcategory', 'sub category', 'الفئة الفرعية'],
  note: ['note', 'memo', 'ملاحظة', 'الملاحظة', 'ملاحظات'],
  shop: ['shop', 'store', 'merchant', 'payee', 'المحل', 'المتجر'],
  desc: ['description', 'الوصف'],
  type: ['type', 'income/expense', 'inc./exp.', 'inc/exp', 'الدخل/المصروف', 'النوع'],
  amount: ['amount', 'المبلغ'],
  cur: ['currency', 'العملة'],
  fee: ['fee', 'الرسوم'],
  tags: ['tags', 'الوسوم']
};
function impPlan(rows, order) {
  let hi = rows.findIndex(r => r.some(c => IMPH.date.includes(String(c).trim().toLowerCase())));
  if (hi < 0) hi = 0;
  const h = rows[hi].map(c => String(c).trim().toLowerCase());
  const ix = k => h.findIndex(x => IMPH[k].includes(x));
  const I = {};
  for (const k in IMPH) I[k] = ix(k);
  if (I.amount < 0) I.amount = h.findIndex(x => /^[a-z]{3}$/.test(x) && x !== 'fee');
  if (I.date < 0 || I.amount < 0) return {err: T('impNoCols')};
  const data = rows.slice(hi + 1).filter(r => r.some(c => String(c).trim() !== ''));
  const parts = data.map(r => impDateParts(r[I.date]));
  if (!order) {
    order = 'dmy';
    for (const p of parts)
      if (p && !p.iso) {
        if (p.a > 12) {
          order = 'dmy';
          break;
        }
        if (p.b > 12) {
          order = 'mdy';
          break;
        }
      }
  }
  const ambiguous = parts.some(p => p && !p.iso) && !parts.some(p => p && !p.iso && (p.a > 12 || p.b > 12));
  const iso = p => {
    if (!p) return null;
    if (p.iso) return p.iso;
    const [d, m] = order === 'dmy' ? [p.a, p.b] : [p.b, p.a];
    if (m < 1 || m > 12 || d < 1 || d > 31) return null;
    return `${p.y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };
  const G = (r, k) => (I[k] >= 0 ? String(r[I[k]] ?? '').trim() : '');
  const items = [];
  let bad = 0;
  const trIn = [];
  data.forEach((r, n) => {
    const date = iso(parts[n]);
    let amt = impNum(r[I.amount]);
    if (!date || !(Math.abs(amt) > 0)) {
      bad++;
      return;
    }
    const ts = G(r, 'type').toLowerCase();
    let ty;
    if (/transfer.?in|تحويل.?(وارد|داخل)/.test(ts)) ty = 'trin';
    else if (/transfer|تحويل/.test(ts)) ty = 'tr';
    else if (/^inc|income|دخل|إيراد|ايراد/.test(ts)) ty = 'inc';
    else if (ts) ty = 'exp';
    else ty = amt < 0 ? 'exp' : G(r, 'to') ? 'tr' : 'exp';
    const cur = G(r, 'cur').toUpperCase();
    const o = {
      date,
      amount: Math.abs(amt),
      type: ty,
      acc: G(r, 'account') || '',
      cat: G(r, 'category'),
      sub: G(r, 'sub'),
      note: G(r, 'note'),
      shop: G(r, 'shop'),
      desc: G(r, 'desc'),
      cur: CUR[cur] ? cur : '',
      fee: Math.abs(impNum(G(r, 'fee'))) || 0,
      tags: G(r, 'tags')
    };
    if (ty === 'tr') {
      o.to = G(r, 'to') || o.cat;
      o.cat = '';
    }
    if (ty === 'trin') trIn.push(o);
    else items.push(o);
  });
  for (const o of trIn) {
    const from = G0(o.cat);
    const m = items.find(
      x =>
        x.type === 'tr' &&
        !x._paired &&
        x.date === o.date &&
        Math.abs(x.amount - o.amount) < 0.01 &&
        G0(x.acc) === from &&
        G0(x.to) === G0(o.acc)
    );
    if (m) m._paired = true;
    else items.push(Object.assign({}, o, {type: 'tr', acc: o.cat, to: o.acc, cat: ''}));
  }
  function G0(s) {
    return String(s || '')
      .trim()
      .toLowerCase();
  }
  const accByName = name => {
    const lc = G0(name);
    return S.accounts.find(x => G0(nm(x)) === lc || G0(x.name) === lc);
  };
  const newAcc = new Map(),
    newCat = new Set();
  let dup = 0;
  const ok = [];
  for (const o of items) {
    if (!o.acc) o.acc = nm(acc(firstPlainAcc()));
    for (const nmA of o.type === 'tr' ? [o.acc, o.to] : [o.acc])
      if (nmA && !accByName(nmA) && !newAcc.has(G0(nmA))) newAcc.set(G0(nmA), {name: nmA, cur: o.cur});
    if (o.type !== 'tr' && o.cat) {
      const l = S.categories[o.type];
      if (!l.some(x => G0(nm(x)) === G0(o.cat) || G0(x.name) === G0(o.cat))) newCat.add(o.type + ':' + o.cat);
    }
    const a = accByName(o.acc);
    if (
      a &&
      S.tx.some(
        t =>
          t.date === o.date &&
          t.type === o.type &&
          Math.abs(t.amount - o.amount) < 0.01 &&
          t.accountId === a.id &&
          (t.note || '') === o.note
      )
    ) {
      dup++;
      continue;
    }
    ok.push(o);
  }
  const ds = ok.map(o => o.date).sort();
  return {
    ok,
    dup,
    bad,
    rows: data.length,
    newAcc: [...newAcc.values()],
    newCat: [...newCat],
    order,
    ambiguous,
    range: ds.length ? [ds[0], ds[ds.length - 1]] : null,
    cnt: {
      inc: ok.filter(o => o.type === 'inc').length,
      exp: ok.filter(o => o.type === 'exp').length,
      tr: ok.filter(o => o.type === 'tr').length
    },
    accByName
  };
}
function guessGroup(name) {
  const n = name.toLowerCase();
  if (/cash|wallet|نقد|محفظ|كاش/.test(n)) return 'g_cash';
  if (/card|visa|master|credit|بطاق|كي كارد|ماستر|فيزا/.test(n)) return 'g_card';
  if (/bank|مصرف|بنك|رافدين|رشيد|account/.test(n)) return 'g_bank';
  if (/sav|ادخار|توفير/.test(n)) return 'g_sav';
  return grp('g_other') ? 'g_other' : S.groups[0].id;
}
function impApply(P) {
  for (const c of new Set([...P.ok.map(o => o.cur), ...P.newAcc.map(a => a.cur)].filter(Boolean)))
    if (!ensureRate(c)) return;
  undoable(
    () => {
      const by = P.accByName;
      for (const a of P.newAcc) {
        const g = guessGroup(a.name);
        S.accounts.push({
          id: uid(),
          name: a.name,
          groupId: grp(g) ? g : S.groups[0].id,
          initial: 0,
          hidden: false,
          limit: 0,
          cur: a.cur || MAIN()
        });
      }
      const findCat = (ty, name) => {
        const l = S.categories[ty];
        const lc =
          String(name || '')
            .trim()
            .toLowerCase() || 'other';
        let c = l.find(x => nm(x).toLowerCase() === lc || String(x.name).toLowerCase() === lc);
        if (!c) {
          c = {id: uid(), icon: '🏷️', name: name || 'Other', subs: []};
          l.push(c);
        }
        return c;
      };
      let k = 0;
      const t0 = Date.now();
      for (const o of P.ok) {
        const a = by(o.acc);
        const t = {
          id: uid(),
          type: o.type,
          date: o.date,
          amount: o.amount,
          accountId: a.id,
          note: o.note,
          ...(o.shop && o.type === 'exp' ? {shop: o.shop.slice(0, 40)} : {}),
          desc: o.desc,
          ts: t0 + k++,
          cur: o.cur || accCur(a.id)
        };
        if (o.type === 'tr') {
          const b = by(o.to) || a;
          t.toAccountId = b.id;
          if (o.fee) t.fee = o.fee;
          const c1 = t.cur,
            c2 = accCur(b.id);
          if (c1 !== c2) {
            t.toCur = c2;
            t.toAmount = rnd(conv(o.amount, c1, c2), c2);
          }
        } else {
          const c = findCat(o.type, o.cat);
          t.catId = c.id;
          if (o.sub) {
            t.sub = o.sub;
            if (!c.subs.includes(o.sub)) c.subs.push(o.sub);
          }
        }
        if (o.tags)
          t.tags = o.tags
            .split(/[;,]/)
            .map(x => x.trim())
            .filter(Boolean);
        if (t.toAccountId === t.accountId && t.type === 'tr') continue;
        S.tx.push(t);
      }
    },
    T('imported', P.ok.length)
  );
}
async function importCSV(e) {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const buf = await f.arrayBuffer();
    const u8 = new Uint8Array(buf);
    let rows;
    if (u8[0] === 0x50 && u8[1] === 0x4b) rows = await readXlsx(buf);
    else if (u8[0] === 0xd0 && u8[1] === 0xcf) return toast(T('impOld'));
    else {
      let txt = new TextDecoder('utf-8').decode(u8).replace(/^﻿/, '');
      if (/^\s*</.test(txt)) rows = readHtmlTable(txt);
      else rows = parseDelim(txt);
    }
    impPreview(rows, f.name, null);
  } catch (err) {
    toast(T('badBk') + ' (' + err + ')');
  }
}
function impPreview(rows, fname, order) {
  const P = impPlan(rows, order);
  if (P.err) return toast(P.err);
  openModal(`<h2>${T('impT')}<button class="iconbtn" data-close>✕</button></h2><div class="muted" style="margin-bottom:10px">${esc(fname)}</div>
  <table class="t"><tr><td>${T('impRows')}</td><td class="r">${P.rows}</td></tr>
  <tr><td><b>${T('impWill')}</b></td><td class="r"><b>${P.ok.length}</b><div class="muted">${T('incomeS')} ${P.cnt.inc} · ${T('expenseS')} ${P.cnt.exp} · ${T('impTrIn')} ${P.cnt.tr}</div></td></tr>
  ${P.dup ? `<tr><td>${T('impDup')}</td><td class="r">${P.dup}</td></tr>` : ''}${P.bad ? `<tr><td>${T('impBad')}</td><td class="r">${P.bad}</td></tr>` : ''}
  ${P.range ? `<tr><td>${T('impRange')}</td><td class="r">${fdate(P.range[0])} – ${fdate(P.range[1])}</td></tr>` : ''}
  ${P.newAcc.length ? `<tr><td>${T('impNewAcc')}</td><td class="r">${P.newAcc.map(a => esc(a.name) + (a.cur ? ` (${a.cur})` : '')).join('<br>')}</td></tr>` : ''}
  ${P.newCat.length ? `<tr><td>${T('impNewCat')}</td><td class="r">${P.newCat.length}</td></tr>` : ''}</table>
  ${P.ambiguous ? `<label class="f" style="margin-top:10px"><span>${T('impDate')}</span><select class="i" id="impOrd"><option value="dmy" ${P.order === 'dmy' ? 'selected' : ''}>${T('dmy')}</option><option value="mdy" ${P.order === 'mdy' ? 'selected' : ''}>${T('mdy')}</option></select></label>` : ''}
  <div class="muted" style="margin:10px 0">${T('impNote')}</div>
  <div class="row"><button class="btn" id="impGo" ${P.ok.length ? '' : 'disabled'}>${T('impGo')} (${P.ok.length})</button><button class="btn ghost" data-close>${T('cancel')}</button></div>`);
  if ($('impOrd')) $('impOrd').onchange = e => impPreview(rows, fname, e.target.value);
  $('impGo').onclick = () => {
    closeModal();
    impApply(P);
  };
}
function parseCSV(s) {
  const out = [];
  let row = [],
    f = '',
    q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          f += '"';
          i++;
        } else q = false;
      } else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(f);
      f = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(f);
      out.push(row);
      row = [];
      f = '';
    } else f += c;
  }
  if (f || row.length) {
    row.push(f);
    out.push(row);
  }
  return out;
}

/* ---- local error log (item 10): nothing leaves the phone unless you export it ---- */
Object.assign(I18N.en, {
  elT: 'Error log',
  elNone: 'No errors recorded. 👍',
  elHint: 'Errors are kept on this device only (last 60). Export and send the file if you want help with a problem.',
  elExp: 'Export',
  elClr: 'Clear'
});
Object.assign(I18N.ar, {
  elT: 'سجل الأخطاء',
  elNone: 'لا توجد أخطاء مسجلة. 👍',
  elHint: 'الأخطاء محفوظة على جهازك فقط (آخر 60). صدّر الملف وأرسله إن أردت مساعدة في مشكلة.',
  elExp: 'تصدير',
  elClr: 'مسح'
});
const elList = () => {
  try {
    return JSON.parse(localStorage.getItem(ELOG) || '[]');
  } catch (e) {
    return [];
  }
};
const elCount = () => elList().length;
function errLogView() {
  const l = elList().slice().reverse();
  openModal(`<h2>🩺 ${T('elT')}<button class="iconbtn" data-close>✕</button></h2><div class="muted" style="margin-bottom:10px">${T('elHint')}</div>
   <div class="list" style="max-height:50vh;overflow:auto">${l.length ? l.map(e => `<div class="li" style="display:block"><div class="muted" dir="ltr">${new Date(e.t).toLocaleString()} · ${esc(e.w)} · v${esc(e.v || '')}${e.n > 1 ? ' · ×' + e.n : ''}</div><div dir="ltr" style="font-family:monospace;font-size:12px;white-space:pre-wrap;word-break:break-word">${esc(e.m)}</div></div>`).join('') : `<div class="empty">${T('elNone')}</div>`}</div>
   ${l.length ? `<div class="row" style="margin-top:12px"><button class="btn" id="elExp">${T('elExp')}</button><button class="btn ghost danger" id="elClr">${T('elClr')}</button></div>` : ''}`);
  if ($('elExp'))
    $('elExp').onclick = () =>
      download(
        'wallet-errors-' + todayS() + '.json',
        JSON.stringify({app: APPV, ua: navigator.userAgent, store: DS.where, errors: elList()}, null, 1),
        'application/json'
      );
  if ($('elClr'))
    $('elClr').onclick = () => {
      localStorage.removeItem(ELOG);
      closeModal();
      render();
    };
}
Object.assign(I18N.en, {icsT: 'Category icons', icsLine: 'Line icons', icsEmoji: 'Emoji'});
Object.assign(I18N.ar, {icsT: 'أيقونات الفئات', icsLine: 'أيقونات خطية', icsEmoji: 'إيموجي'});
Object.assign(I18N.en, {accYou: 'Phone colours (Material You)'});
Object.assign(I18N.ar, {accYou: 'ألوان الهاتف (Material You)'});
function quickNotif(on) {
  try {
    AndroidBridge.setQuickNotif(
      !!on,
      T('app'),
      '− ' + T('expenseS'),
      '+ ' + T('incomeS'),
      '🎤 ' + T('qnVoice'),
      T('qnL')
    );
  } catch (e) {}
}
Object.assign(I18N.en, {
  qnL: 'Quick-add notification',
  qnH: 'Buttons to add an expense, income or by voice, from the notification shade and the lock screen. Also: Quick Settings › edit ✏️ › add the "Add expense" tile.',
  qnOn: 'Quick-add notification on',
  qnOff: 'Quick-add notification off',
  qnVoice: 'Voice'
});
Object.assign(I18N.ar, {
  qnL: 'إشعار الإضافة السريعة',
  qnH: 'أزرار لإضافة مصروف أو دخل أو بالصوت من شريط الإشعارات وشاشة القفل. وأيضاً: الإعدادات السريعة › تعديل ✏️ › أضف مربع «إضافة مصروف».',
  qnOn: 'تم تفعيل إشعار الإضافة السريعة',
  qnOff: 'تم إيقاف إشعار الإضافة السريعة',
  qnVoice: 'صوت'
});
