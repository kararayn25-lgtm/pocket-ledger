/* ================= Budget tab ================= */
function renderBudget() {
  $('title').textContent = T('titleBudget');
  $('subtabs').innerHTML = subBarHTML('budget', U.budSub, 'bsub');
  const view = subViewOf('budget', U.budSub);
  if (view) return view.render();
  const [a, b] = monthRange(U.y, U.m);
  const hiddenIds = new Set(S.accounts.filter(x => x.hidden && !x.loanId).map(x => x.id));
  const list = txIn(a, b).filter(t => t.type === 'exp' && !hiddenIds.has(t.accountId));
  const spent = {};
  list.forEach(t => (spent[t.catId] = (spent[t.catId] || 0) + conv(t.amount, txCur(t))));
  const prevSpent = {};
  if (S.settings.carryOver) {
    let y = U.y,
      m = U.m - 1;
    if (m < 0) {
      m = 11;
      y--;
    }
    const [pa, pb] = monthRange(y, m);
    txIn(pa, pb)
      .filter(t => t.type === 'exp' && !hiddenIds.has(t.accountId))
      .forEach(t => (prevSpent[t.catId] = (prevSpent[t.catId] || 0) + conv(t.amount, txCur(t))));
  }
  let totB = 0,
    totS = 0;
  const rows = S.categories.exp.map(c => {
    let bud = (+S.budgets[c.id] || 0) + (typeof envAdj === 'function' ? envAdj(c.id) : 0);
    if (S.settings.carryOver && bud) bud += Math.max(0, bud - (prevSpent[c.id] || 0));
    const s = spent[c.id] || 0;
    if (bud) {
      totB += bud;
      totS += s;
    }
    return {c, bud, s};
  });
  const ta = parseD(a),
    tb = parseD(b);
  const dayPct = Math.min(100, Math.max(0, ((new Date() - ta) / (tb - ta + 864e5)) * 100));
  $('summary').style.display = 'grid';
  $('summary').innerHTML =
    `<div>${T('budget')}<b>${fmt(totB)}</b></div><div>${T('spentB')}<b class="exp">${fmt(totS)}</b></div><div>${T('remaining')}<b class="${totB - totS < 0 ? 'exp' : 'inc'}">${fmt(totB - totS)}</b></div>`;
  const rowH = ({c, bud, s}) => {
    const pct = bud ? (s / bud) * 100 : 0;
    const st = !bud
      ? ''
      : pct > 100
        ? ['var(--crit)', T('over')]
        : pct >= 80
          ? ['var(--warn)', T('near')]
          : ['var(--good)', T('ok')];
    return `<div class="li click" data-bud="${c.id}"><div class="ic" style="${chipBg(catColor('exp', c.id))}">${c.icon}</div><div class="grow"><div class="row" style="justify-content:space-between"><b>${esc(nm(c))}</b><span>${fmt(s)}${bud ? ` / ${fmt(bud)}` : ''}</span></div>
     ${bud ? `<div class="bar" style="margin:6px 0 3px"><i style="width:${Math.min(100, pct)}%;background:${st[0]}"></i></div><div class="muted">${st[1]} · ${T('pctUsed', pct.toFixed(0))} · ${bud - s >= 0 ? T('left', fmt(bud - s)) : T('overBy', fmt(s - bud))}</div>` : `<div class="muted">${T('noBudget')}</div>`}</div></div>`;
  };
  const withB = rows.filter(r => r.bud),
    without = rows.filter(r => !r.bud);
  $('main').innerHTML =
    `${totB ? `<div class="card" style="padding:14px"><div class="row" style="justify-content:space-between"><b>${T('total')}</b><span class="muted">${T('pctUsed', ((totS / totB) * 100).toFixed(0))} · ${T('monthPassed', dayPct.toFixed(0))}</span></div><div style="position:relative;margin-top:10px"><div class="bar" style="height:12px"><i style="width:${Math.min(100, (totS / totB) * 100)}%;background:${totS > totB ? 'var(--crit)' : 'linear-gradient(90deg,var(--accent),var(--accent2))'}"></i></div><span style="position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--text);inset-inline-start:${dayPct}%"></span></div></div>` : ''}
   ${withB.length ? `<div class="card"><h3>${T('budgeted')}</h3><div class="list">${withB.map(rowH).join('')}</div></div>` : ''}
   <div class="card"><h3>${T('notBudgeted')}</h3><div class="list">${without.map(rowH).join('') || `<div class="li muted">${T('allHave')}</div>`}</div></div>
   <div class="muted">${T('budRepeat')}${S.settings.carryOver ? T('carryOn') : ''}</div>`;
}
function budgetForm(id) {
  const c = cat('exp', id);
  openModal(`<h2>${c.icon} ${T('budgetFor', esc(nm(c)))}<button class="iconbtn" data-close>✕</button></h2>
  <label class="f"><span>${T('monthlyAmt')}</span><input type="text" inputmode="decimal" data-money class="i" id="bAmt" value="${S.budgets[id] || ''}"></label>
  <div class="row"><button class="btn" id="bSave">${T('save')}</button></div>`);
  $('bAmt').focus();
  $('bSave').onclick = () => {
    const v = +$('bAmt').value || 0;
    if (v) S.budgets[id] = v;
    else delete S.budgets[id];
    save();
    closeModal();
    render();
  };
}

/* ================= Transaction form ================= */
function txForm(t) {
  const isNew = !t || !t.id;
  t = Object.assign(
    {
      type: 'exp',
      date: U.selDay || todayS(),
      amount: '',
      accountId: firstPlainAcc(),
      toAccountId: S.accounts.filter(a => !a.loanId)[1]?.id,
      catId: null,
      sub: '',
      note: '',
      desc: '',
      fee: 0
    },
    JSON.parse(JSON.stringify(t || {}))
  );
  t.tags = t.tags || [];
  if (t.type === 'tr' && t.assetId) t.toAccountId = 'as:' + t.assetId;
  if (!t.cur) t.cur = accCur(t.accountId);
  if (!t.toCur) t.toCur = t.toAmount != null && t.id ? accCur(t.toAccountId) : defToCur(t.cur, t.toAccountId);
  if (t.id) t._curTouched = true;
  if (t.id && t.type === 'tr') t._toCurTouched = true;
  if (t.id || t.catId) t._catTouched = true;
  let type = t.type;
  const draw = () => {
    const cats = S.categories[type] || [];
    if (type !== 'tr' && !cat(type, t.catId)) t.catId = cats[0]?.id;
    const c = cat(type, t.catId);
    const Ln = t.loanId ? loanById(t.loanId) : null;
    const firstDraw = !t._drawn;
    t._drawn = true;
    openModal(
      `<h2>${isNew ? T('addTx') : T('editTx')}<button class="iconbtn" data-close>✕</button></h2>
    ${Ln ? `<div class="banner" style="background:var(--surface-2);border-color:var(--border)">🤝 <div class="grow">${T('loanLinked', esc(Ln.name))}</div></div>` : ''}
    <div class="seg"><button class="${type === 'inc' ? 'on inc' : ''}" data-ty="inc" title="${T('incomeS')}"><span class="w">${T('incomeS')}</span></button><button class="${type === 'exp' ? 'on exp' : ''}" data-ty="exp" title="${T('expenseS')}"><span class="w">${T('expenseS')}</span></button><button class="${type === 'tr' ? 'on' : ''}" data-ty="tr" title="${T('transfer')}"><span class="w">${T('transfer')}</span></button></div>
    ${isNew ? `<div class="qrow"><input class="i" id="tQuick" placeholder="${T('qPh')}" enterkeyhint="done" autocomplete="off"><button type="button" class="btn ghost ibtn" id="tQGo" title="${T('qGo')}" aria-label="${T('qGo')}">⚡</button><button type="button" class="btn ibtn mic" id="tMic" title="${T('vT')}" aria-label="${T('vT')}">🎙️</button></div>` : ''}
    ${type !== 'tr' ? `<label class="scanbtn" id="tScanL"><span class="sic">📸</span><span class="stx"><b>${T('scanT')}</b><small>${T('scanS')}</small></span><span class="sgo">›</span><input type="file" accept="image/*" id="tScan" multiple hidden></label><div id="scanBox"></div>` : ''}
    ${isNew && S.templates.length ? `<div class="chips">${S.templates.map(tp => `<span class="chip" data-tpl="${tp.id}">${esc(tp.name)}</span>`).join('')}</div>` : ''}
    <div class="grid2"><label class="f"><span>${T('date')}</span><input class="i" type="date" id="tDate" value="${t.date}"></label>
    <label class="f"><span>${T('amount')}</span><div class="row" style="flex-wrap:nowrap;gap:6px"><input data-money class="i" type="text" inputmode="decimal" id="tAmt" value="${t.amount}" placeholder="${T('amountPh')}" style="font-weight:700;font-size:17px;min-width:0"><span class="curpick"><b id="tCurL">${t.cur}</b> ▾<select id="tCur" aria-label="${T('curL')}">${curOpts(t.cur)}</select></span></div></label></div>
    ${type === 'exp' ? `<div class="whint" id="tHrs"></div>` : ''}
    ${
      type === 'tr'
        ? `<div class="grid2"><label class="f"><span>${T('from')}</span><select class="i" id="tAcc">${accOpts(t.accountId)}</select></label><label class="f"><span>${T('to')}</span><select class="i" id="tTo">${accOpts(t.toAccountId)}${typeof asTrOpts === 'function' ? asTrOpts(t) : ''}</select></label></div>
      <div class="grid2" id="tToCurRow" style="display:${typeof isAsTo === 'function' && isAsTo(t.toAccountId) ? 'none' : ''}"><label class="f"><span>${T('recvCur')}</span><select class="i" id="tToCur">${curOpts(t.toCur)}</select></label>
      <label class="f" id="toAmtWrap" style="display:${t.toCur !== t.cur ? 'block' : 'none'}"><span>${T('toAmt', t.toCur)}</span><input data-money class="i" type="text" inputmode="decimal" id="tToAmt" value="${t.toAmount != null ? t.toAmount : ''}"></label></div>
      <label class="f"><span>${T('fee')}</span><input type="text" inputmode="decimal" data-money class="i" id="tFee" value="${t.fee || ''}"></label>`
        : `<label class="f"><span>${T('account')}</span><select class="i" id="tAcc">${accOpts(t.accountId)}</select></label>
      <span class="muted" style="font-weight:600">${T('category')}${t._sug ? ` <span class="sugb">${T('sugT')}</span>` : ''}</span><div class="chips" style="margin-top:4px">${cats.map(x => `<span class="chip ${x.id === t.catId ? 'on' : ''}" data-cat="${x.id}">${x.icon} ${esc(nm(x))}</span>`).join('')}</div>
      ${c && c.subs.length ? `<span class="muted" style="font-weight:600">${T('subcat')}</span><div class="chips" style="margin-top:4px"><span class="chip ${!t.sub ? 'on' : ''}" data-subc="">—</span>${c.subs.map(s => `<span class="chip ${s === t.sub ? 'on' : ''}" data-subc="${esc(s)}">${esc(subT(s))}</span>`).join('')}</div>` : ''}`
    }
    ${hookHTML('txForm:fields', t, type)}
    <label class="f"><span>${T('note')}</span><input class="i" id="tNote" value="${esc(t.note)}" placeholder="${T('notePh')}" autocomplete="off" enterkeyhint="next"></label>
    ${type === 'exp' ? `<label class="f"><span>${T('shopL')}</span><input class="i" id="tShop" value="${esc(t.shop || '')}" placeholder="${T('shopPh')}" autocomplete="off" enterkeyhint="next" maxlength="40"></label>` : ''}
    ${type !== 'tr' ? '<div id="itEd" class="ited"></div>' : ''}
    <label class="f"><span>${T('desc')}</span><textarea class="i" id="tDesc" rows="2">${esc(t.desc)}</textarea></label>
    ${type === 'exp' ? warrHTML(t) : ''}
    <div class="f" style="margin-bottom:12px"><span class="muted" style="font-weight:600">${T('tags')}</span><div class="chips" style="margin-top:4px">${[...new Set([...allTags(), ...t.tags])].map(g => `<span class="chip ${t.tags.includes(g) ? 'on' : ''}" data-tag="${esc(g)}">#${esc(g)}</span>`).join('')}</div><input class="i" id="tTagIn" placeholder="${T('tagPh')}" style="margin-top:4px"></div>
    ${isNew && type !== 'tr' && !t.loanId ? `<div class="f" style="margin-bottom:12px"><button type="button" class="btn ghost sm" id="tSplitBtn">${T('split')}</button><div id="splitBox" style="display:${t.lines ? 'block' : 'none'};margin-top:8px"></div></div>` : ''}
    ${
      t.splitId
        ? `<div class="muted" style="margin-bottom:8px">${T(
            'splitPart',
            S.tx
              .filter(x => x.splitId === t.splitId)
              .sort((a, b) => a.ts - b.ts)
              .findIndex(x => x.id === t.id) + 1,
            S.tx.filter(x => x.splitId === t.splitId).length
          )}</div>`
        : ''
    }
    <div class="f" style="margin-bottom:12px"><span class="muted" style="font-weight:600">${T('photos')}</span><div class="thumbs" id="thumbs"></div><label class="btn ghost sm" style="margin-top:8px">${T('addPhoto')}<input type="file" accept="image/*" id="tPhoto" multiple hidden></label></div>
    ${isNew ? `<label class="f"><span>${T('repeat')}</span><select class="i" id="tRep"><option value="">${T('noRepeat')}</option>${['daily', 'weekly', 'monthly', 'yearly'].map(f => `<option value="${f}">${T('f_' + f)}</option>`).join('')}</select></label>` : ''}
    <div class="row fbar" style="flex-wrap:nowrap"><button class="btn grow" id="tSave" style="height:44px" title="${T('save')}">💾 <span class="w">${T('save')}</span></button>${isNew ? `<button class="btn ghost ibtn" id="tSaveNext" title="${T('saveNext')}" aria-label="${T('saveNext')}">➕</button>` : ''}<button class="btn ghost ibtn" id="tTpl" title="${T('saveTpl')}" aria-label="${T('saveTpl')}">⭐</button>${!isNew ? `<button class="btn ghost ibtn" id="tCopy" title="${T('duplicate')}" aria-label="${T('duplicate')}">📄</button><button class="btn danger ibtn" id="tDel" title="${T('del')}" aria-label="${T('del')}">🗑️</button>` : ''}</div>
    ${
      !isNew && t.hist && t.hist.length
        ? `<details style="margin-top:12px"><summary class="muted" style="cursor:pointer">${T('history', t.hist.length)}</summary>${t.hist
            .slice()
            .reverse()
            .map(
              h =>
                `<div class="hist"><b>${fdate(ymd(new Date(h.ts)))} ${new Date(h.ts).toTimeString().slice(0, 5)}</b><br>${h.ch.map(c => `${T('f_' + c[0])}: <s class="muted">${esc(c[1])}</s> → ${esc(c[2])}`).join('<br>')}</div>`
            )
            .join('')}<div class="hist muted">${T('created')}: ${fdate(ymd(new Date(t.ts)))}</div></details>`
        : ''
    }`,
      !firstDraw
    );
    const syncCur = () => {
      if ($('tTo')) {
        const c1 = $('tCur').value,
          c2 = $('tToCur').value;
        $('toAmtWrap').style.display = c1 !== c2 ? 'block' : 'none';
        $('toAmtWrap').querySelector('span').textContent = T('toAmt', c2);
        if (c1 !== c2 && !t._toEdited) {
          const v = calc($('tAmt').value);
          $('tToAmt').value = v > 0 ? rnd(conv(v, c1, c2), c2) : '';
        }
      }
    };
    const autoToCur = () => {
      if (!$('tTo') || t._toCurTouched) return;
      $('tToCur').value = defToCur($('tCur').value, $('tTo').value);
    };
    $('tAcc').addEventListener('change', () => {
      if (!t._curTouched) {
        $('tCur').value = accCur($('tAcc').value);
        $('tCurL').textContent = $('tCur').value;
      }
      autoToCur();
      syncCur();
    });
    $('tCur').addEventListener('change', () => {
      const c = $('tCur').value;
      if (!ensureRate(c)) {
        $('tCur').value = t.cur;
        return;
      }
      t.cur = c;
      $('tCurL').textContent = c;
      t._curTouched = true;
      t._toEdited = false;
      autoToCur();
      syncCur();
    });
    if ($('tTo')) {
      $('tTo').addEventListener('change', () => {
        autoToCur();
        syncCur();
        if (typeof isAsTo === 'function') $('tToCurRow').style.display = isAsTo($('tTo').value) ? 'none' : '';
      });
      $('tToCur').addEventListener('change', () => {
        const c = $('tToCur').value;
        if (!ensureRate(c)) {
          $('tToCur').value = t.toCur;
          return;
        }
        t.toCur = c;
        t._toCurTouched = true;
        t._toEdited = false;
        syncCur();
      });
      $('tAmt').addEventListener('input', syncCur);
      $('tToAmt').addEventListener('input', () => (t._toEdited = true));
    }
    runHooks('txForm:bind', t, type);
    const keep = () => {
      t.date = $('tDate').value;
      t.amount = $('tAmt').value;
      t.accountId = $('tAcc').value;
      t.cur = $('tCur').value;
      if ($('tTo')) {
        t.toAccountId = $('tTo').value;
        t.toCur = $('tToCur').value;
        t.toAmount = $('tToAmt').value === '' ? null : calc($('tToAmt').value);
      }
      if ($('tFee')) t.fee = +$('tFee').value || 0;
      t.note = $('tNote').value;
      if ($('tShop')) t.shop = $('tShop').value;
      t.desc = $('tDesc').value;
      runHooks('txForm:keep', t);
    };
    $('modal')
      .querySelectorAll('[data-ty]')
      .forEach(
        b =>
          (b.onclick = () => {
            keep();
            type = b.dataset.ty;
            t.sub = '';
            draw();
          })
      );
    $('modal')
      .querySelectorAll('[data-cat]')
      .forEach(
        b =>
          (b.onclick = () => {
            keep();
            t.catId = b.dataset.cat;
            t.sub = '';
            t._catTouched = true;
            t._sug = false;
            draw();
          })
      );
    $('modal')
      .querySelectorAll('[data-subc]')
      .forEach(
        b =>
          (b.onclick = () => {
            keep();
            t.sub = b.dataset.subc;
            t._catTouched = true;
            t._sug = false;
            draw();
          })
      );
    /* ⏱️ hours of work */
    const upH = () => {
      const el = $('tHrs');
      if (!el) return;
      const v = calc($('tAmt').value);
      const h = v > 0 ? hoursOf(conv(v, $('tCur').value)) : 0;
      el.textContent = h >= 0.05 ? '⏱️ ' + T('whH', fH(h)) : '';
    };
    if ($('tHrs')) {
      $('tAmt').addEventListener('input', upH);
      $('tCur').addEventListener('change', upH);
      upH();
    }
    /* ✨ category from the note */
    let sgT;
    $('tNote').addEventListener('input', () => {
      if (t._catTouched || type === 'tr') return;
      clearTimeout(sgT);
      sgT = setTimeout(() => {
        const el = $('tNote');
        if (!el || document.activeElement !== el) return;
        const sg = catSuggest(type, el.value);
        if (sg && (sg.catId !== t.catId || (sg.sub || '') !== (t.sub || ''))) {
          const pos = el.selectionStart;
          keep();
          t.catId = sg.catId;
          t.sub = sg.sub || '';
          t._sug = true;
          draw();
          const e2 = $('tNote');
          if (e2) {
            e2.focus();
            try {
              e2.setSelectionRange(pos, pos);
            } catch (e) {}
          }
        }
      }, 450);
    });
    /* ⚡ quick sentence / 🎙️ voice */
    const applyQ = txt => {
      if (!String(txt).trim()) return;
      keep();
      const q = parseQuick(txt);
      if (!(q.amount > 0) && !q.note) {
        toast(T('vNot'));
        return;
      }
      if (q.type !== type) {
        type = q.type;
        t.sub = '';
      }
      if (q.amount > 0) t.amount = String(q.amount);
      if (q.cur && q.cur !== t.cur && (q.cur === MAIN() || +S.settings.rates[q.cur] > 0)) {
        t.cur = q.cur;
        t._curTouched = true;
      }
      if (q.date) t.date = q.date;
      if (q.note) t.note = q.note;
      const sg = catSuggest(type, q.note || txt);
      if (sg) {
        t.catId = sg.catId;
        t.sub = sg.sub || '';
        t._sug = true;
      }
      draw();
      haptic('success');
      toast(T('qDone', [q.amount > 0 ? plain(fmt(q.amount, t.cur)) : '', q.note].filter(Boolean).join(' · ')));
      ['tAmt', 'tNote'].forEach(id => {
        const el = $(id);
        if (el && el.value) {
          el.classList.remove('filled');
          void el.offsetWidth;
          el.classList.add('filled');
        }
      });
    };
    if ($('tQuick')) {
      $('tQuick').onkeydown = e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          applyQ(e.target.value);
        }
      };
      $('tQGo').onclick = () => applyQ($('tQuick').value);
      $('tMic').onclick = () => {
        const first = !S.settings.vPriv;
        const b = $('tMic');
        b.classList.add('rec');
        const ok = listen(sp => {
          const bb = $('tMic');
          if (bb) bb.classList.remove('rec');
          if (sp == null) return;
          if (!sp) {
            toast(T('vNot'));
            return;
          }
          if ($('tQuick')) $('tQuick').value = sp;
          applyQ(sp);
        });
        if (!ok) {
          b.classList.remove('rec');
          toast(T('vNA'));
        } else {
          if (first) {
            toast(T('vPriv'));
            S.settings.vPriv = 1;
            save();
          }
        }
      };
    }
    $('modal')
      .querySelectorAll('[data-tpl]')
      .forEach(
        b =>
          (b.onclick = () => {
            const tp = S.templates.find(x => x.id === b.dataset.tpl);
            Object.assign(t, JSON.parse(JSON.stringify(tp.tpl)), {date: $('tDate').value});
            t.its = null;
            type = t.type;
            draw();
          })
      );
    t.photos = t.photos || [];
    $('modal')
      .querySelectorAll('[data-tag]')
      .forEach(
        c =>
          (c.onclick = () => {
            keep();
            const g = c.dataset.tag;
            t.tags = t.tags.includes(g) ? t.tags.filter(x => x !== g) : [...t.tags, g];
            draw();
          })
      );
    $('tTagIn').onkeydown = e => {
      if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        addTagIn();
      }
    };
    $('tTagIn').onblur = () => {
      if ($('tTagIn').value.trim()) addTagIn();
    };
    function addTagIn() {
      const v = $('tTagIn').value.replace(/[#,]/g, '').trim();
      if (!v) return;
      keep();
      if (!t.tags.includes(v)) t.tags.push(v);
      draw();
      setTimeout(() => $('tTagIn') && $('tTagIn').focus(), 30);
    }
    const drawSplit = () => {
      const box = $('splitBox');
      if (!box || !t.lines) return;
      const tot = calc($('tAmt').value) || 0;
      const sum = t.lines.reduce((a, l) => a + (calc(l.amount) || 0), 0);
      box.innerHTML = `<div class="muted" style="font-weight:600;margin-bottom:6px">${T('splitT')}</div>${t.lines.map((l, i) => `<div class="splitln"><select class="i" data-slc="${i}">${cats.map(x => `<option value="${x.id}" ${x.id === l.catId ? 'selected' : ''}>${x.icon} ${esc(nm(x))}</option>`).join('')}</select><input class="i" inputmode="decimal" data-money data-sla="${i}" value="${l.amount}"><button type="button" class="iconbtn" data-sld="${i}">✕</button></div>`).join('')}
      <div class="row" style="justify-content:space-between"><button type="button" class="btn ghost sm" id="slAdd">${T('addLine')}</button><span class="muted" id="slRem" style="${Math.abs(tot - sum) > 0.005 ? 'color:var(--exp)' : ''}">${T('unalloc', fmt(tot - sum, accCur($('tAcc').value)))}</span></div>`;
      box.querySelectorAll('[data-slc]').forEach(
        el =>
          (el.onchange = () => {
            t.lines[+el.dataset.slc].catId = el.value;
          })
      );
      box.querySelectorAll('[data-sla]').forEach(
        el =>
          (el.oninput = () => {
            t.lines[+el.dataset.sla].amount = el.value;
            const sm = t.lines.reduce((a, l) => a + (calc(l.amount) || 0), 0),
              tt = calc($('tAmt').value) || 0;
            $('slRem').textContent = T('unalloc', fmt(tt - sm, accCur($('tAcc').value)));
            $('slRem').style.color = Math.abs(tt - sm) > 0.005 ? 'var(--exp)' : '';
          })
      );
      box.querySelectorAll('[data-sld]').forEach(
        el =>
          (el.onclick = () => {
            t.lines.splice(+el.dataset.sld, 1);
            if (t.lines.length < 1) {
              t.lines = null;
              box.style.display = 'none';
            }
            drawSplit();
          })
      );
      $('slAdd').onclick = () => {
        const tt = calc($('tAmt').value) || 0;
        const sm = t.lines.reduce((a, l) => a + (calc(l.amount) || 0), 0);
        t.lines.push({
          catId: cats[Math.min(t.lines.length, cats.length - 1)].id,
          amount: tt - sm > 0 ? rnd(tt - sm, accCur($('tAcc').value)) : ''
        });
        drawSplit();
      };
    };
    if ($('tSplitBtn')) {
      $('tSplitBtn').onclick = () => {
        if (t.lines) return;
        const tt = calc($('tAmt').value) || 0;
        t.lines = [
          {catId: t.catId, amount: tt || ''},
          {catId: cats.find(x => x.id !== t.catId)?.id || t.catId, amount: ''}
        ];
        $('splitBox').style.display = 'block';
        drawSplit();
      };
      $('tAmt').addEventListener('input', drawSplit);
      drawSplit();
    }
    const drawThumbs = async () => {
      const el = $('thumbs');
      if (!el) return;
      el.innerHTML = t.photos
        .map(
          (id, i) =>
            `<div class="thumb" data-ph="${id}"><img alt=""><button type="button" class="x" data-phdel="${i}">✕</button></div>`
        )
        .join('');
      for (const id of t.photos) {
        const src = await photoGet(id);
        const im = el.querySelector(`[data-ph="${id}"] img`);
        if (im && src) im.src = src;
      }
    };
    drawThumbs();
    $('tPhoto').onchange = async e => {
      for (const f of e.target.files) {
        try {
          const d = await shrinkImage(f, 1280);
          t.photos.push(await photoPut(d));
        } catch (err) {
          toast('⚠️ ' + err);
        }
      }
      e.target.value = '';
      drawThumbs();
    };
    const runScan = async (files, mode, cam) => {
      if (!files.length || !$('tScan')) return;
      keep();
      haptic('light');
      S.settings.scanUsed = 1;
      const dF = t.date;
      const box = () => $('scanBox');
      const prog = (p, msg) => {
        if (box())
          box().innerHTML = `<div class="scanprog"><div class="row" style="justify-content:space-between"><span>🔎 ${msg}</span><b>${Math.round(p * 100)}%</b></div><div class="bar"><i style="width:${Math.round(p * 100)}%;animation:none"></i></div></div>`;
      };
      prog(0, T('scanLoad'));
      $('tScanL').classList.add('busy');
      const keepPh = async fs => {
        for (const f of fs) {
          try {
            const d = await shrinkImage(f, 1280);
            t.photos.push(await photoPut(d));
          } catch (err) {}
        }
        drawThumbs();
      };
      let r;
      try {
        r = await scanFiles(files, mode, prog);
      } catch (err) {
        await keepPh(files.slice(0, 1));
        if (box()) box().innerHTML = '';
        if ($('tScanL')) $('tScanL').classList.remove('busy');
        if (err && err.message === 'NA') return toast('⚠️ ' + T('scanNA'));
        console.error('scan', err);
        if (box())
          box().innerHTML =
            '<div class="scanres warn">⚠️ ' +
            esc(T('scanFail')) +
            '<small>' +
            esc(String((err && err.message) || err || '').slice(0, 200)) +
            '</small></div>';
        return toast('⚠️ ' + T('scanFail'));
      }
      await keepPh(mode === 'parts' ? files : [files[r.bi || 0]]);
      if (!$('tScan')) return;
      keep();
      if (r.amount > 0) t.amount = String(r.amount);
      if (r.cur && r.cur !== t.cur && (r.cur === MAIN() || +S.settings.rates[r.cur] > 0)) {
        t.cur = r.cur;
        t._curTouched = true;
      }
      if (r.date) t.date = r.date;
      if (r.merchant && type === 'exp' && !String(t.shop || '').trim()) t.shop = r.merchant;
      const g = guessCat(type, {...r, merchant: r.merchantRaw || r.merchant});
      if (g) {
        t.catId = g.catId;
        t.sub = g.sub || '';
      }
      t._catTouched = true;
      const items = itAlias(parseItems(r.t1 || r.text, r.amount, r.sub)),
        no = r.no || rcptNo(r.text);
      t._scan = {
        merchant: r.merchant,
        merchantRaw: r.merchantRaw || r.merchant,
        phone: r.phone,
        no,
        items,
        views: r.views,
        amount: r.amount,
        date: r.date,
        dateSrc: r.dateSrc,
        dateCost: r.dateCost,
        d0: dF,
        adG: r.adG,
        adY: r.adY,
        cur: r.cur || t.cur,
        cat: g && g.catId,
        ms: r.ms,
        shots: r.shots,
        parts: r.parts,
        how: r.how,
        cam: cam ? 1 : 0,
        tpl: r.tpl,
        fixAmt: null
      };
      if (items.length || !t.its) {
        t.its = items;
        t._itOpen = items.length > 0;
      }
      t._scan.items = t.its;
      t._itsEdited = 1;
      const api = {
        cur: () => t.cur,
        dateNow: () => t.date,
        amount: v => {
          keep();
          t.amount = String(v);
          r.amount = v;
          draw();
        },
        date: d => {
          keep();
          t.date = d;
          r.date = d;
          r.dateGuess = 0;
          draw();
        },
        shop: n => {
          keep();
          t.shop = n;
          r.merchant = n;
          draw();
        },
        item: it => {
          if (!(+it.price > 0)) it.price = rd2((+it.total || 0) / (+it.qty || 1));
          t.its.push(it);
          t._itOpen = true;
          t._itsEdited = 1;
          keep();
          draw();
        }
      };
      if (items.length >= 2 && !String(t.desc || '').trim()) {
        t.desc = itemsDesc(items, t.cur);
        t._itemsDesc = t.desc;
      }
      const amt0 = r.amount > 0 ? r.amount : 0,
        d0 = r.date || t.date;
      const dup = no
        ? S.tx.find(
            x =>
              x.id !== t.id &&
              x.rcpt &&
              (x.rcpt === no ||
                (amt0 &&
                  x.rcpt.length === no.length &&
                  levD(x.rcpt, no) <= 1 &&
                  Math.abs(x.amount - amt0) <= amt0 * 0.01))
          )
        : null;
      const maybe =
        !dup && amt0
          ? S.tx.find(
              x =>
                x.id !== t.id &&
                x.type === type &&
                Math.abs(x.amount - amt0) < 0.005 &&
                Math.abs(parseD(x.date) - parseD(d0)) <= 3 * 864e5
            )
          : null;
      t._scanBox = () => {
        const bx = $('scanBox');
        if (!bx) return;
        const c2 = cat(type, t.catId);
        const its = t._scan.items;
        const al = type === 'exp' ? priceAlerts(its, t.cur) : [];
        bx.innerHTML = `<div class="scanres ${r.amount > 0 ? '' : 'warn'}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:10px"><span style="font-size:22px">${r.amount > 0 ? '✅' : '⚠️'}</span><div class="grow"><b>${r.amount > 0 ? fmt(r.amount, t.cur) : T('scanNone')}</b>${c2 ? ` · ${c2.icon} ${esc(nm(c2))}${t.sub ? ' › ' + esc(subT(t.sub)) : ''}` : ''}${r.date ? ` · 📅 ${esc(r.date)}${r.dateGuess ? ` <span class="muted">(${T('dtChk')})</span>` : ''}` : ''}<div class="muted">${T('scanDone')}</div>${r.parts > 1 ? `<div class="scanmeta">${T('mPartsDone', r.parts)}</div>` : ''}${r.agree ? `<div class="scanmeta">${T('agree', r.agree.amt[0], r.agree.amt[1])}</div>` : ''}${r.tpl ? `<div class="scanmeta">${T('tplUsed')}</div>` : ''}</div></div>
        ${(t._scan.views || []).length ? `<div class="scanacts"><button type="button" class="btn ghost sm" id="rvOpen">${T('rvOpen')}</button></div>` : ''}
        ${dup ? `<div class="scandup">${T('dupT', fdate(dup.date), fmt(dup.amount, txCur(dup)))} <button type="button" class="btn ghost sm" data-dupo="${dup.id}">${T('dupOpen')}</button></div>` : maybe ? `<div class="scandup">${T('dupMaybe', esc(maybe.note || nm(cat(maybe.type, maybe.catId)) || ''), fdate(maybe.date))} <button type="button" class="btn ghost sm" data-dupo="${maybe.id}">${T('dupOpen')}</button></div>` : ''}
        ${al.length ? `<div class="palerts">${al.map(x => (x.cheap ? `<div>${T('paCheap', esc(x.name), esc(x.cheap[0]), fmt(x.cheap[1].v))}</div>` : `<div class="${x.ch > 0 ? 'exp' : 'inc'}">${x.ch > 0 ? '📈' : '📉'} ${T(x.ch > 0 ? 'paUp' : 'paDown', esc(x.name), Math.round(Math.abs(x.ch) * 100), fmt(x.a))}</div>`)).join('')}</div>` : ''}
        ${!(r.amount > 0) || (r.conf > 0 && r.conf < 50) ? `<div class="scanweak">${T('scanWeak')} <button type="button" class="btn ghost sm" id="scRe">${T('scanRe')}</button></div>` : ''}
        <details style="margin-top:6px"><summary class="muted" style="cursor:pointer">${T('scanText')}</summary><pre class="ocrtxt">${esc(r.text.trim())}</pre></details></div>`;
        if ($('scRe'))
          $('scRe').onclick = () => {
            const l = $('tScanL');
            if (l) l.click();
          };
        if ($('rvOpen')) $('rvOpen').onclick = () => rcView(t._scan, api);
        bx.querySelectorAll('[data-dupo]').forEach(
          el =>
            (el.onclick = () => {
              const x = S.tx.find(y => y.id === el.dataset.dupo);
              if (x) {
                closeModal();
                txForm(x);
              }
            })
        );
      };
      draw();
      ['tAmt', 'tDate', 'tNote', 'tShop'].forEach(id => {
        const el = $(id);
        if (el && el.value) {
          el.classList.remove('filled');
          void el.offsetWidth;
          el.classList.add('filled');
        }
      });
      haptic(r.amount > 0 ? 'success' : 'light');
    };
    if ($('tScan'))
      $('tScan').onchange = e => {
        const fs = [...e.target.files];
        e.target.value = '';
        if (!fs.length) return;
        if (fs.length === 1) return runScan(fs, 'one');
        const bx = $('scanBox');
        bx.innerHTML = `<div class="scanres"><b>${T('mAsk', fs.length)}</b><div class="scanmode" style="margin-top:8px"><button type="button" class="btn ghost" data-smode="shots">${T('mSame')}<small class="muted" style="display:block">${T('mSameS')}</small></button><button type="button" class="btn ghost" data-smode="parts">${T('mParts')}<small class="muted" style="display:block">${T('mPartsS')}</small></button></div></div>`;
        bx.querySelectorAll('[data-smode]').forEach(b => (b.onclick = () => runScan(fs, b.dataset.smode)));
      };
    if ($('tScanL'))
      $('tScanL').onclick = e => {
        if (e.target.id === 'tScan' || U.camFail || !camOK()) return;
        e.preventDefault();
        camOpen().then(res => {
          if (res.fail) {
            U.camFail = 1;
            toast('⚠️ ' + T('camNA'));
            return;
          }
          if (res.gallery) {
            $('tScan') && $('tScan').click();
            return;
          }
          if (res.files && res.files.length) runScan(res.files, res.files.length > 1 ? res.mode : 'one', 1);
        });
      };
    $('thumbs').onclick = e => {
      const x = e.target.closest('[data-phdel]');
      if (x) {
        t.photos.splice(+x.dataset.phdel, 1);
        drawThumbs();
        return;
      }
      const th = e.target.closest('[data-ph]');
      if (th) viewPhoto(th.querySelector('img').src);
    };
    const build = () => {
      keep();
      const amt = calc(t.amount);
      if (!(amt > 0)) {
        toast(T('invalidAmt'));
        return null;
      }
      if (!t.date) {
        toast(T('pickDate'));
        return null;
      }
      if (type === 'tr' && t.accountId === t.toAccountId) {
        toast(T('sameAcc'));
        return null;
      }
      const o = {
        id: t.id || uid(),
        type,
        date: t.date,
        amount: amt,
        accountId: t.accountId,
        note: t.note.trim(),
        desc: t.desc.trim(),
        ts: t.ts || Date.now()
      };
      o.cur = t.cur;
      if (type === 'exp' && String(t.shop || '').trim()) o.shop = String(t.shop).trim().slice(0, 40);
      if (type === 'tr' && typeof isAsTo === 'function' && isAsTo(t.toAccountId)) {
        if (t.fee) o.fee = t.fee;
        if (t.toAccountId.startsWith('as:')) o.assetId = t.toAccountId.slice(3);
      } else if (type === 'tr') {
        o.toAccountId = t.toAccountId;
        if (t.fee) o.fee = t.fee;
        const c1 = t.cur,
          c2 = t.toCur;
        if (c1 !== c2) {
          o.toCur = c2;
          o.toAmount = t.toAmount > 0 ? t.toAmount : rnd(conv(amt, c1, c2), c2);
        }
      } else {
        o.catId = t.catId;
        if (t.sub) o.sub = t.sub;
      }
      ['recId', 'loanId', 'role', 'payId', 'splitId', 'rcpt'].forEach(k => {
        if (t[k]) o[k] = t[k];
      });
      if (t._scan && t._scan.no && type !== 'tr') o.rcpt = t._scan.no;
      if (t.photos && t.photos.length) o.photos = t.photos.slice();
      if (t.tags.length) o.tags = t.tags.slice();
      if (t.hist) o.hist = t.hist;
      warrOut(t, o);
      runHooks('txForm:build', t, o, type);
      if (type !== 'tr') {
        const its = t.its
          ? t.its
              .filter(i => !i.off && String(i.name || '').trim() && +i.total > 0)
              .map(i => ({
                n: String(i.name).trim().slice(0, 60),
                q: +i.qty || 1,
                t: rd2(+i.total),
                ...(i.chk ? {c: 1} : {})
              }))
          : t.items;
        if (its && its.length) o.items = its;
      }
      return o;
    };
    const storePrices = o => {
      if (type !== 'exp') return;
      const shop = (o.shop || (t._scan && t._scan.merchant) || '').slice(0, 30);
      if (!(t.its && t._itsEdited)) {
        if (o.shop)
          (S.prices || []).forEach(x => {
            if (x.tx === o.id) x.shop = shop;
          });
        return;
      }
      S.prices = (S.prices || []).filter(x => x.tx !== o.id);
      /* only lines that add up (or that you corrected) go into price history: a misread price would spoil the comparison */
      t.its
        .filter(i => !i.off && !i.chk && String(i.name || '').trim().length >= 2 && i.name !== '…' && +i.total > 0)
        .forEach(i => {
          const m = pFind(i.name);
          const rec = pRecord(i, {d: o.date, shop, cur: o.cur, tx: o.id});
          if (m) rec.k = m.k;
          S.prices.push(rec);
        });
      if (S.prices.length > 6000) S.prices = S.prices.slice(-6000);
    };
    const commit = again => {
      const o = build();
      if (!o) return;
      if (t.lines && type !== 'tr') {
        const ls = t.lines.map(l => ({catId: l.catId, amount: calc(l.amount)})).filter(l => l.amount > 0);
        const sum = ls.reduce((a, l) => a + l.amount, 0);
        if (ls.length < 2 || Math.abs(sum - o.amount) > 0.005) {
          toast(T('splitBad'));
          return;
        }
        const sid = 'sp_' + uid();
        ls.forEach((l, k) => {
          const x = JSON.parse(JSON.stringify(o));
          x.id = k ? uid() : o.id;
          x.ts = o.ts + k;
          x.catId = l.catId;
          x.amount = l.amount;
          delete x.sub;
          if (l.catId === t.catId && t.sub) x.sub = t.sub;
          x.splitId = sid;
          if (k) delete x.photos;
          S.tx.push(x);
        });
        rcLearn(t._scan, o, type);
        storePrices(o);
        save();
        closeModal();
        render();
        toast(T('splitSaved', ls.length));
        return;
      }
      if (type === 'tr' && typeof ASTR !== 'undefined' && t.toAccountId === ASTR) {
        closeModal();
        setTimeout(
          () =>
            assetForm(null, {tx: o, amount: o.amount, cur: o.cur, date: o.date, accountId: o.accountId, note: o.note}),
          220
        );
        return;
      }
      const i = S.tx.findIndex(x => x.id === o.id);
      if (i >= 0) {
        const old = S.tx[i];
        const ch = diffTx(old, o);
        if (ch.length) {
          o.hist = (old.hist || []).concat([{ts: Date.now(), ch}]).slice(-10);
          o.mt = Date.now();
        }
        S.tx[i] = o;
        if (o.assetId && typeof asFundSync === 'function') asFundSync(o);
      } else {
        S.tx.push(o);
        if (typeof roundUp === 'function') roundUp(o);
      }
      const rep = $('tRep')?.value;
      if (rep) {
        const r = {id: uid(), freq: rep, next: addPeriod(o.date, rep), end: '', active: true, tpl: stripTx(o)};
        o.recId = r.id;
        S.recurring.push(r);
        toast(T('repeating', T('f_' + rep)));
      }
      if (t._scan && t._scan.merchant && type !== 'tr') {
        const L = (S.settings.rcptLearn = S.settings.rcptLearn || {});
        const k = arNorm(t._scan.merchantRaw || t._scan.merchant)
          .replace(/[^\p{L}\p{N} ]/gu, '')
          .trim();
        if (k.length >= 3) {
          delete L[k];
          L[k] = {type, catId: o.catId, sub: o.sub || '', ...(o.shop ? {name: o.shop} : {})};
          const ks = Object.keys(L);
          if (ks.length > 300) delete L[ks[0]];
        }
      }
      if (t._scan && t._scan.phone && type !== 'tr') {
        const L = (S.settings.rcptLearn = S.settings.rcptLearn || {});
        const k = 'tel:' + t._scan.phone;
        delete L[k];
        L[k] = {
          type,
          catId: o.catId,
          sub: o.sub || '',
          name: String(o.shop || '')
            .trim()
            .slice(0, 40)
        };
      }
      rcLearn(t._scan, o, type);
      storePrices(o);
      save();
      U._flash = o.id;
      haptic('success');
      if (type === 'exp') {
        const u = usualOf(o.catId, o.date, o.id);
        if (u && TV(o) > u.med * 3)
          setTimeout(() => toast(T('anToast', nm(cat('exp', o.catId)) || '', (TV(o) / u.med).toFixed(1))), 1300);
      }
      if (again) {
        const k = {type, accountId: o.accountId, date: o.date, catId: o.catId};
        closeModal();
        render();
        txForm(k);
      } else {
        closeModal();
        render();
        if (!rep) toast(T('saved'));
      }
    };
    $('tSave').onclick = () => commit(false);
    if ($('tSaveNext')) $('tSaveNext').onclick = () => commit(true);
    $('tTpl').onclick = () => {
      const o = build();
      if (!o) return;
      const name = prompt(T('tplName'), o.note || nm(cat(o.type, o.catId)) || T('transfer'));
      if (!name) return;
      S.templates.push({id: uid(), name, tpl: stripTx(o)});
      save();
      toast(T('tplSaved'));
    };
    if ($('tCopy'))
      $('tCopy').onclick = () => {
        const o = build();
        if (!o) return;
        closeModal();
        const c2 = stripTx(o);
        c2.date = todayS();
        txForm(c2);
      };
    if ($('tDel'))
      $('tDel').onclick = () => {
        closeModal();
        undoable(() => {
          S.tx = S.tx.filter(x => x.id !== t.id);
        });
      };
    if (t._scanBox && type !== 'tr') t._scanBox();
    if (type !== 'tr') itEditor(t, type, keep);
    noteAC(t, () => type, keep, draw);
    shopAC(t, keep);
    warrBind(t, () => {
      keep();
      draw();
    });
    if (firstDraw && type === 'exp') ocrWarm();
    if (isNew && firstDraw) setTimeout(() => $('tAmt')?.focus(), 60);
  };
  draw();
}
function defToCur(c, toId) {
  if (!toId || !acc(toId)) return c;
  const m = balances(toId);
  return accCur(toId) === c || (m[c] && Math.abs(m[c]) > 0) ? c : accCur(toId);
}
function allTags() {
  const m = {};
  for (const t of S.tx) for (const g of t.tags || []) m[g] = (m[g] || 0) + 1;
  return Object.keys(m).sort((a, b) => m[b] - m[a]);
}
function diffTx(a, b) {
  const ch = [];
  const D = (k, f) => {
    const x = f(a),
      y = f(b);
    if (String(x) !== String(y)) ch.push([k, x, y]);
  };
  D('type', x => (x.type === 'inc' ? T('incomeS') : x.type === 'exp' ? T('expenseS') : T('transfer')));
  D('amount', x => plain(fmt(x.amount, txCur(x))));
  D('date', x => x.date);
  D('account', x => nm(acc(x.accountId)) || '');
  D('to', x => (x.type === 'tr' ? trToName(x) || '' : ''));
  D('category', x => {
    const c = x.type !== 'tr' && cat(x.type, x.catId);
    return c ? nm(c) + (x.sub ? ' · ' + subT(x.sub) : '') : '';
  });
  D('note', x => x.note || '');
  D('shop', x => x.shop || '');
  D('tags', x => (x.tags || []).join(', '));
  return ch.filter(c => c[1] !== '' || c[2] !== '');
}
function stripTx(o) {
  const c = JSON.parse(JSON.stringify(o));
  ['id', 'date', 'recId', 'ts', 'photo', 'photos', 'loanId', 'role', 'payId', 'hist', 'splitId'].forEach(
    k => delete c[k]
  );
  return c;
}
function calc(s) {
  s = String(s)
    .replace(/,/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/٫/g, '.')
    .trim();
  if (!s || !/^[\d+\-*/.() ]+$/.test(s)) return NaN;
  try {
    const v = Function('"use strict";return (' + s + ')')();
    return isFinite(v) ? Math.round(v * 100) / 100 : NaN;
  } catch (e) {
    return NaN;
  }
}
function shrinkImage(file, max) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => res(Promise.reject('image'));
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
