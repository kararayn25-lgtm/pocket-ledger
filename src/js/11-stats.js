/* ================= Stats tab ================= */
function renderStats() {
  $('title').textContent = T('titleStats');
  $('subtabs').innerHTML = [
    ['cats', 'sCats'],
    ['insights', 'sInsights'],
    ['compare', 'sCmp'],
    ['smart', 'sSmart'],
    ['prices', 'sPrices'],
    ['report', 'sReport'],
    ['forecast', 'sForecast']
  ]
    .map(([k, l]) => `<button class="${U.statSub === k ? 'on' : ''}" data-ssub="${k}">${T(l)}</button>`)
    .join('');
  if (U.statSub === 'compare') return renderCompare();
  if (U.statSub === 'report') return renderReport();
  if (U.statSub === 'forecast') return renderForecast();
  if (U.statSub === 'insights') return renderInsights();
  if (U.statSub === 'prices') return renderPrices();
  if (U.statSub === 'smart') return renderSmart();
  const segH = `<div class="row" style="gap:8px;margin-bottom:0"><div class="seg grow"><button class="${U.statType === 'exp' ? 'on exp' : ''}" data-stype="exp" title="${T('expenses')}"><span class="w">${T('expenses')}</span></button><button class="${U.statType === 'inc' ? 'on inc' : ''}" data-stype="inc" title="${T('income')}"><span class="w">${T('income')}</span></button></div><div class="seg grow"><button class="${U.statRange === 'month' ? 'on' : ''}" data-srange="month" title="${T('month')}">🗓️ <span class="w">${T('month')}</span></button><button class="${U.statRange === 'year' ? 'on' : ''}" data-srange="year" title="${T('year')}">📆 <span class="w">${T('year')}</span></button></div></div>`;
  const [a, b] = curRange();
  const list = txIn(a, b);
  setSummary(totals(list), null, list, [a, b]);
  const type = U.statType;
  const by = {};
  for (const t of list) {
    const c = txCur(t);
    if (t.type === type) by[t.catId] = (by[t.catId] || 0) + conv(t.amount, c);
    else if (type === 'exp' && t.type === 'tr' && t.fee) by._fees = (by._fees || 0) + conv(t.fee, c);
  }
  const cats = S.categories[type];
  const rows = Object.keys(by)
    .map(id => ({id, c: id === '_fees' ? {icon: '💱', name: T('trFees')} : cat(type, id), v: by[id]}))
    .sort((x, y) => y.v - x.v);
  const total = rows.reduce((s, r) => s + r.v, 0);
  const shown = rows.slice(0, 7);
  const rest = rows.slice(7);
  if (rest.length)
    shown.push({id: '_other', c: {icon: '⋯', name: T('otherN', rest.length)}, v: rest.reduce((s, r) => s + r.v, 0)});
  const used = {};
  shown.forEach(r => {
    if (r.id === '_other') {
      r.col = 'var(--sOther)';
      return;
    }
    let k =
      Math.max(
        0,
        cats.findIndex(c => c.id === r.id)
      ) % 8;
    while (used[k]) k = (k + 1) % 8;
    used[k] = 1;
    r.col = `var(${SER[k]})`;
  });
  const lbl = type === 'exp' ? T('expenses') : T('income');
  let h = segH;
  if (!total) h += `<div class="card"><div class="empty"><span class="big">📊</span>${T('noData')}</div></div>`;
  else
    h += `<div class="card"><h3>${T('byCat', lbl)} <span class="muted">${fmt(total)}</span></h3><div class="chartwrap" style="display:flex;justify-content:center">${donut(shown, total, 1)}</div><div class="dnd" id="dnDet" aria-live="polite"></div>
      <table class="t"><tr><th>${T('category')}</th><th class="r">%</th><th class="r">${T('amount')}</th></tr>${shown.map(r => `<tr ${r.id[0] !== '_' ? `data-catdrill="${r.id}" style="cursor:pointer"` : ''}><td><span class="sw" style="background:${r.col}"></span>${r.c ? ci(r.c.icon, r.col) : ''} ${esc(nm(r.c))}<div class="bar" style="height:4px;margin-top:5px"><i style="width:${(r.v / rows[0].v) * 100}%;background:${r.col}"></i></div></td><td class="r">${((r.v / total) * 100).toFixed(1)}</td><td class="r">${fmt(r.v)}</td></tr>`).join('')}</table></div>`;
  const n = U.statRange === 'year' ? 12 : 6;
  const pts = [];
  for (let i = n - 1; i >= 0; i--) {
    let y = U.y,
      m = U.statRange === 'year' ? 11 - i : U.m - i;
    while (m < 0) {
      m += 12;
      y--;
    }
    const [s, e] = monthRange(y, m);
    const t2 = totals(txIn(s, e));
    pts.push({l: MS(m) + (U.statRange === 'year' ? '' : ' ' + String(y).slice(2)), inc: t2.inc, exp: t2.exp, y, m});
  }
  h += `<div class="card"><h3>${T('incVsExp')} <span class="muted">${T('nMonths', n)}</span></h3><div class="legend" style="padding-top:10px"><span><i style="background:var(--s1)"></i>${T('income')}</span><span><i style="background:var(--s2)"></i>${T('expenses')}</span></div><div class="chartwrap">${bars(pts, 1)}</div><div class="dnd" id="barDet" aria-live="polite"></div></div>`;
  $('main').innerHTML = h;
  if (total) dnLive(shown, total, list, type, cats);
  barLive(pts);
}
/* tap a slice: it lifts out, the centre shows it, details fade in below; tap anywhere else to let go */
function dnLive(shown, total, list, type, cats) {
  const svg = document.querySelector('svg.dn.live'),
    box = $('dnDet');
  if (!svg || !box) return;
  const ctr = svg.querySelector('[data-dnc]'),
    ctr0 = ctr.innerHTML;
  let cur = -1,
    tm;
  const [a, b] = curRange();
  const yr = isYearly();
  const [pa, pb] = yr ? [U.y - 1 + '-01-01', U.y - 1 + '-12-31'] : monthRange(U.m ? U.y : U.y - 1, U.m ? U.m - 1 : 11);
  const inRow = (r, t) =>
    r.id === '_fees'
      ? t.type === 'tr' && t.fee
      : r.id === '_other'
        ? t.type === type && !shown.some(x => x.id === t.catId)
        : t.type === type && t.catId === r.id;
  const valOf = (r, t) => conv(r.id === '_fees' ? t.fee : t.amount, txCur(t));
  const close = () => {
    if (cur < 0) return;
    cur = -1;
    svg.classList.remove('sel');
    svg.querySelectorAll('.dsl.on').forEach(x => x.classList.remove('on'));
    box.classList.remove('show');
    ctr.classList.remove('swap');
    void ctr.getBBox;
    ctr.innerHTML = ctr0;
    ctr.classList.add('swap');
    document.querySelectorAll('tr.dnrow').forEach(x => x.classList.remove('dnrow'));
  };
  const open = k => {
    const r = shown[k];
    if (!r) return;
    cur = k;
    haptic('light');
    svg.classList.add('sel');
    svg.querySelectorAll('.dsl').forEach(x => x.classList.toggle('on', +x.dataset.dk === k));
    const pct = (r.v / total) * 100,
      nmR = nm(r.c) || '';
    const tx = list.filter(t => inRow(r, t)),
      n = tx.length;
    const prev = txIn(pa, pb)
      .filter(t => inRow(r, t))
      .reduce((s2, t) => s2 + valOf(r, t), 0);
    const big = tx.slice().sort((x, y) => valOf(r, y) - valOf(r, x))[0];
    const ch = prev > 0 ? r.v / prev - 1 : null;
    const notes = {};
    tx.forEach(t => {
      const k2 = String(t.note || '').trim();
      if (k2) notes[k2] = (notes[k2] || 0) + valOf(r, t);
    });
    const top = Object.entries(notes)
      .sort((x, y) => y[1] - x[1])
      .slice(0, 3);
    const sh = nmR.length > 11 ? nmR.slice(0, 10) + '…' : nmR;
    ctr.classList.remove('swap');
    void ctr.getBBox;
    ctr.innerHTML = `${ciSvg(r.c?.icon || '', 100, 80, r.col)}<text x="100" y="103" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--text-2)">${esc(sh)}</text><text x="100" y="119" text-anchor="middle" font-size="14" font-weight="800" fill="${r.col}">${pct.toFixed(pct < 10 ? 1 : 0)}%</text>`;
    ctr.classList.add('swap');
    document.querySelectorAll('tr.dnrow').forEach(x => x.classList.remove('dnrow'));
    const tr = r.id[0] !== '_' && document.querySelector(`tr[data-catdrill="${r.id}"]`);
    if (tr) tr.classList.add('dnrow');
    box.style.setProperty('--c', r.col);
    box.innerHTML = `<div class="dndh"><span class="dndi">${r.c?.icon || ''}</span><div class="grow"><b>${esc(nmR)}</b><div class="muted">${T('dnShare', pct.toFixed(1))}</div></div><b class="dnda">${fmt(r.v)}</b></div>
      <div class="dndbar"><i style="width:${Math.max(2, pct).toFixed(1)}%"></i></div>
      <div class="dndg"><div><small>${T('dnCount')}</small><b>${n}</b></div><div><small>${T('dnAvg')}</small><b>${n ? fmt(r.v / n) : '—'}</b></div><div><small>${T(yr ? 'dnPrevY' : 'dnPrevM')}</small><b class="${ch == null ? '' : ch > 0 ? (type === 'exp' ? 'exp' : 'inc') : type === 'exp' ? 'inc' : 'exp'}">${ch == null ? '—' : (ch > 0 ? '▲ ' : '▼ ') + Math.abs(Math.round(ch * 100)) + '%'}</b></div></div>
      ${big ? `<div class="dndr"><small>${T('dnBig')}</small><span>${esc(String(big.note || nmR).slice(0, 40))} · ${fdate(big.date)}</span><b>${fmt(valOf(r, big))}</b></div>` : ''}
      ${top.length > 1 ? `<div class="dndt">${top.map(([k2, v]) => `<span>${esc(k2.slice(0, 24))} <b>${fmt(v)}</b></span>`).join('')}</div>` : ''}
      ${r.id[0] !== '_' ? `<button type="button" class="btn ghost sm dndo" data-catdrill="${r.id}">${T('dnOpen', n)} ${backArrow() === '‹' ? '›' : '‹'}</button>` : ''}`;
    box.classList.remove('show');
    void box.offsetWidth;
    box.classList.add('show');
  };
  svg.addEventListener('click', e => {
    const sl = e.target.closest('.dsl');
    if (!sl) return;
    e.stopPropagation();
    const k = +sl.dataset.dk;
    if (k === cur) close();
    else open(k);
  });
  const off = e => {
    if (!document.body.contains(svg)) {
      document.removeEventListener('pointerdown', off, true);
      return;
    }
    if (cur < 0) return;
    if (e.target.closest('svg.dn.live .dsl') || e.target.closest('#dnDet')) return;
    close();
  };
  document.addEventListener('pointerdown', off, true);
}
function donut(rows, total, live) {
  const R = 80,
    r = 52,
    cx = 100,
    cy = 100;
  let a0 = -Math.PI / 2;
  let p = '';
  const gap = rows.length > 1 ? 0.012 : 0;
  let k = -1;
  for (const row of rows) {
    k++;
    const frac = row.v / total;
    const a1 = a0 + frac * 2 * Math.PI;
    const s = a0 + gap,
      e = Math.max(s + 0.001, a1 - gap);
    const tipT = plain(`${nm(row.c)}: ${fmt(row.v)} (${(frac * 100).toFixed(1)}%)`);
    const mid = (a0 + a1) / 2;
    const at = live
      ? `class="dsl" data-dk="${k}" style="--dx:${(Math.cos(mid) * 7).toFixed(2)}px;--dy:${(Math.sin(mid) * 7).toFixed(2)}px"`
      : `data-tip="${esc(tipT)}"`;
    if (rows.length === 1)
      p += `<circle cx="${cx}" cy="${cy}" r="${(R + r) / 2}" fill="none" stroke="${row.col}" stroke-width="${R - r}" ${at}/>`;
    else {
      const large = e - s > Math.PI ? 1 : 0;
      const P = (rad, a) => [cx + rad * Math.cos(a), cy + rad * Math.sin(a)].map(v => v.toFixed(2)).join(' ');
      p += `<path d="M${P(R, s)} A${R} ${R} 0 ${large} 1 ${P(R, e)} L${P(r, e)} A${r} ${r} 0 ${large} 0 ${P(r, s)} Z" fill="${row.col}" ${at}/>`;
    }
    a0 = a1;
  }
  return `<svg class="dn${live ? ' live' : ''}" viewBox="0 0 200 200" width="220" height="220" role="img">${p}<g class="dnc" data-dnc><text x="100" y="96" text-anchor="middle" font-size="11" fill="var(--text-2)">${T('total')}</text><text x="100" y="113" text-anchor="middle" font-size="13" font-weight="700" fill="var(--text)">${esc(compact(total))}</text></g></svg>`;
}
function bars(pts, live) {
  const W = 640,
    H = 220,
    Lp = 8,
    B = 26,
    Tp = 22;
  const max = Math.max(1, ...pts.map(p => Math.max(p.inc, p.exp)));
  const gw = (W - Lp * 2) / pts.length;
  const bw = Math.min(22, gw / 2 - 6);
  let g = '';
  for (let i = 0; i <= 4; i++) {
    const y = Tp + ((H - B - Tp) * i) / 4;
    g += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--border)" stroke-width="1"/>`;
  }
  const fs = pts.length > 6 ? 17 : 14;
  pts.forEach((p, i) => {
    const x = Lp + gw * i + gw / 2;
    let b = `<rect class="bhit" x="${x - gw / 2 + 2}" y="2" width="${gw - 4}" height="${H - B + 20}" rx="10"/>`;
    [
      [p.inc, 'var(--s1)', -bw - 1],
      [p.exp, 'var(--s2)', 1]
    ].forEach(([v, c, dx]) => {
      const h = ((H - B - Tp) * v) / max;
      const y = H - B - h;
      const rr = Math.min(4, h, bw / 2);
      if (h > 0)
        b += `<path class="gb" style="animation-delay:${i * 0.04}s" d="M${x + dx} ${H - B} V${y + rr} q0 -${rr} ${rr} -${rr} H${x + dx + bw - rr} q${rr} 0 ${rr} ${rr} V${H - B} Z" fill="${c}"/>`;
      if (live && v > 0)
        b += `<text class="bv" x="${x + dx + bw / 2}" y="${Math.max(12, y - 5)}" text-anchor="middle" font-size="${pts.length > 6 ? 13 : 12}" fill="${c}">${esc(compact(v))}</text>`;
    });
    b += `<text class="bl" x="${x}" y="${H - 7}" text-anchor="middle" font-size="${fs}" fill="var(--text-2)">${esc(p.l)}</text>`;
    g += live ? `<g class="bg" data-bk="${i}">${b}</g>` : b;
  });
  return `<svg class="bars${live ? ' live' : ''}" viewBox="0 0 ${W} ${H}" width="100%" role="img">${g}</svg>`;
}
/* tap a month: it stays lit, the rest dim, details fade in below; tap anywhere else to let go */
function barLive(pts) {
  const svg = document.querySelector('svg.bars.live'),
    box = $('barDet');
  if (!svg || !box) return;
  let cur = -1;
  const close = () => {
    if (cur < 0) return;
    cur = -1;
    svg.classList.remove('sel');
    svg.querySelectorAll('.bg.on').forEach(x => x.classList.remove('on'));
    box.classList.remove('show');
  };
  const sumOf = (y, m) => {
    const [a, b] = monthRange(y, m);
    const l = txIn(a, b);
    return {l, t: totals(l)};
  };
  const open = k => {
    const p = pts[k];
    if (!p) return;
    cur = k;
    haptic('light');
    svg.classList.add('sel');
    svg.querySelectorAll('.bg').forEach(x => x.classList.toggle('on', +x.dataset.bk === k));
    const {l} = sumOf(p.y, p.m);
    const net = p.inc - p.exp;
    const py = p.m ? p.y : p.y - 1,
      pm = p.m ? p.m - 1 : 11;
    const pv = sumOf(py, pm).t;
    const chE = pv.exp > 0 ? p.exp / pv.exp - 1 : null,
      chI = pv.inc > 0 ? p.inc / pv.inc - 1 : null;
    const rate = p.inc > 0 ? net / p.inc : null;
    const cats = {};
    l.forEach(t => {
      if (t.type !== 'exp') return;
      const v = conv(t.amount, txCur(t));
      cats[t.catId] = (cats[t.catId] || 0) + v;
    });
    const top = Object.entries(cats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    const col = net >= 0 ? 'var(--inc)' : 'var(--exp)';
    const tag = (ch, good) =>
      ch == null
        ? '—'
        : Math.abs(ch) < 0.005
          ? '= 0%'
          : `<span class="${ch > 0 === good ? 'inc' : 'exp'}">${ch > 0 ? '▲' : '▼'} ${Math.abs(Math.round(ch * 100)) || '<1'}%</span>`;
    const tot = p.inc + p.exp;
    const ttl = MN(p.m) + ' ' + p.y;
    box.style.setProperty('--c', col);
    box.innerHTML = !l.length
      ? `<div class="dndh"><div class="grow"><b>${esc(ttl)}</b><div class="muted">${T('bNone')}</div></div></div>`
      : `<div class="dndh"><div class="grow"><b>${esc(ttl)}</b><div class="muted">${T('bNet')}</div></div><b class="dnda">${fmt(net)}</b></div>
      ${tot > 0 ? `<div class="bsplit"><i style="width:${((p.inc / tot) * 100).toFixed(1)}%;background:var(--s1)"></i><i style="width:${((p.exp / tot) * 100).toFixed(1)}%;background:var(--s2);animation-delay:.08s"></i></div>` : ''}
      <div class="dndg"><div><small>${T('income')}</small><b style="color:var(--s1)">${fmt(p.inc)}</b></div><div><small>${T('expenses')}</small><b style="color:var(--s2)">${fmt(p.exp)}</b></div><div><small>${T('bRate')}</small><b class="${rate == null ? '' : rate >= 0 ? 'inc' : 'exp'}">${rate == null ? '—' : Math.round(rate * 100) + '%'}</b></div></div>
      <div class="dndr"><small>${T('bPrev')}</small><span>${T('expenses')} ${tag(chE, false)} · ${T('income')} ${tag(chI, true)}</span><b></b></div>
      ${
        top.length
          ? `<div class="dndr"><small>${T('bTop')}</small></div><div class="dndt">${top
              .map(([id, v]) => {
                const c = cat('exp', id);
                return `<span>${c ? ci(c.icon, catColor('exp', c.id)) + ' ' + esc(nm(c)) : T('uncat')} <b>${fmt(v)}</b></span>`;
              })
              .join('')}</div>`
          : ''
      }
      <button type="button" class="btn ghost sm dndo" data-bopen="${k}">${T('bOpen', esc(MN(p.m)))} ${backArrow() === '‹' ? '›' : '‹'}</button>`;
    box.classList.remove('show');
    void box.offsetWidth;
    box.classList.add('show');
  };
  svg.addEventListener('click', e => {
    const gg = e.target.closest('.bg');
    if (!gg) return;
    e.stopPropagation();
    const k = +gg.dataset.bk;
    if (k === cur) close();
    else open(k);
  });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-bopen]');
    if (!b) return;
    const p = pts[+b.dataset.bopen];
    if (!p) return;
    U.tab = 'tx';
    U.sub = 'daily';
    U.y = p.y;
    U.m = p.m;
    U.search = null;
    U.selDay = null;
    render();
    window.scrollTo(0, 0);
  });
  const off = e => {
    if (!document.body.contains(svg)) {
      document.removeEventListener('pointerdown', off, true);
      return;
    }
    if (cur < 0) return;
    if (e.target.closest('svg.bars.live .bg') || e.target.closest('#barDet')) return;
    close();
  };
  document.addEventListener('pointerdown', off, true);
}
function lineChart(planned, actual) {
  const W = 640,
    H = 200,
    Lp = 10,
    Rp = 10,
    B = 22,
    Tp = 10;
  const n = Math.max(planned.length, actual.length, 2);
  const max = Math.max(1, ...planned, ...actual);
  const X = i => Lp + ((W - Lp - Rp) * i) / (n - 1),
    Y = v => Tp + (H - B - Tp) * (1 - v / max);
  let g = '';
  for (let i = 0; i <= 4; i++) {
    const y = Tp + ((H - B - Tp) * i) / 4;
    g += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--border)"/>`;
  }
  const path = a => a.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
  g += `<path d="${path(planned)}" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-dasharray="6 5"/>`;
  if (actual.length) {
    g += `<path d="${path(actual)} L${X(actual.length - 1)} ${H - B} L${X(0)} ${H - B} Z" fill="var(--s1)" opacity=".12"/><path d="${path(actual)}" fill="none" stroke="var(--s1)" stroke-width="2.5"/>`;
    actual.forEach(
      (v, i) =>
        (g += `<circle cx="${X(i)}" cy="${Y(v)}" r="${n > 40 ? 3 : 5}" fill="var(--s1)" stroke="var(--surface)" stroke-width="2" data-tip="${esc(plain(`#${i} · ${T('actual')}: ${fmt(v)}${planned[i] !== undefined ? ' · ' + T('planned') + ': ' + fmt(planned[i]) : ''}`))}"/>`)
    );
  }
  g += `<text x="${X(0)}" y="${H - 5}" font-size="13" fill="var(--text-2)">0</text><text x="${X(n - 1)}" y="${H - 5}" font-size="13" text-anchor="end" fill="var(--text-2)">${n - 1}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">${g}</svg>`;
}
function ring(pct, size = 110) {
  const r = size / 2 - 9,
    c = 2 * Math.PI * r;
  const col = pct >= 100 ? 'var(--good)' : 'var(--accent)';
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="flex:none"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="12"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" class="rg" style="--c:${c}" stroke-dashoffset="${c * (1 - pct / 100)}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-size="${size / 5}" font-weight="800" fill="var(--text)">${Math.floor(pct)}%</text></svg>`;
}

/* ================= Report ================= */
function rpRange() {
  const r = U.rp,
    y = now.getFullYear(),
    m = now.getMonth();
  const mr = (yy, mm) => {
    while (mm < 0) {
      mm += 12;
      yy--;
    }
    return monthRange(yy, mm);
  };
  if (r.preset === 'lastM') {
    const c = mr(y, m - 1),
      p = mr(y, m - 2);
    return {a: c[0], b: c[1], pa: p[0], pb: p[1]};
  }
  if (r.preset === 'last3') {
    const c = [mr(y, m - 2)[0], mr(y, m)[1]],
      p = [mr(y, m - 5)[0], mr(y, m - 3)[1]];
    return {a: c[0], b: c[1], pa: p[0], pb: p[1]};
  }
  if (r.preset === 'thisY') return {a: y + '-01-01', b: y + '-12-31', pa: y - 1 + '-01-01', pb: y - 1 + '-12-31'};
  if (r.preset === 'custom' && r.from && r.to && r.from <= r.to) {
    const n = daysBetween(r.from, r.to) + 1;
    const pb = ymd(new Date(parseD(r.from).getTime() - 864e5));
    const pa = ymd(new Date(parseD(r.from).getTime() - n * 864e5));
    return {a: r.from, b: r.to, pa, pb};
  }
  const c = mr(y, m),
    p = mr(y, m - 1);
  return {a: c[0], b: c[1], pa: p[0], pb: p[1]};
}
function pctCh(c, p) {
  return p ? ((c - p) / Math.abs(p)) * 100 : null;
}
function deltaH(c, p, upGood) {
  const d = pctCh(c, p);
  if (d === null || !isFinite(d)) return `<div class="d muted">—</div>`;
  const up = d >= 0;
  const good = upGood ? up : !up;
  return `<div class="d ${Math.abs(d) < 0.5 ? 'muted' : good ? 'up-good' : 'up-bad'}">${up ? '▲' : '▼'} ${Math.abs(d).toFixed(0)}% <span class="muted" style="font-weight:400">${T('vsPrev')}</span></div>`;
}
function reportData(a, b) {
  const list = txIn(a, b);
  const tt = totals(list);
  const days = Math.max(1, Math.min(daysBetween(a, b) + 1, daysBetween(a, todayS()) + 1));
  const cats = {};
  const tags = {};
  const accs = {};
  for (const t of list) {
    const c = txCur(t);
    const v = conv(t.amount, c);
    if (t.type === 'exp') {
      cats[t.catId] = (cats[t.catId] || 0) + v;
      for (const g of t.tags || []) tags[g] = (tags[g] || 0) + v;
    }
    if (t.type !== 'tr') {
      const k = t.accountId;
      accs[k] = accs[k] || {inc: 0, exp: 0};
      accs[k][t.type] += v;
    }
  }
  return {
    list,
    tt,
    cats,
    tags,
    accs,
    days,
    daily: tt.exp / Math.max(1, days),
    rate: tt.inc ? (tt.net / tt.inc) * 100 : null
  };
}
function renderReport() {
  const R0 = rpRange();
  const cur = reportData(R0.a, R0.b),
    prev = reportData(R0.pa, R0.pb);
  setSummary(cur.tt, null, cur.list, [R0.a, R0.b]);
  const presets = [
    ['thisM', 'pThisM'],
    ['lastM', 'pLastM'],
    ['last3', 'p3M'],
    ['thisY', 'pThisY'],
    ['custom', 'pCustom']
  ];
  const catRows = Object.keys(Object.assign({}, cur.cats, prev.cats))
    .map(id => ({c: cat('exp', id), v: cur.cats[id] || 0, p: prev.cats[id] || 0}))
    .sort((x, y) => y.v - x.v)
    .slice(0, 10);
  const top = cur.list
    .filter(t => t.type === 'exp')
    .sort((x, y) => conv(y.amount, txCur(y)) - conv(x.amount, txCur(x)))
    .slice(0, 5);
  const tagRows = Object.entries(cur.tags).sort((x, y) => y[1] - x[1]);
  const accRows = Object.entries(cur.accs)
    .map(([id, v]) => ({a: acc(id), ...v}))
    .filter(r => r.a)
    .sort((x, y) => y.inc + y.exp - (x.inc + x.exp));
  const chg = (c, p) => {
    const d = pctCh(c, p);
    return d === null
      ? '<span class="muted">—</span>'
      : `<span class="${d > 0.5 ? 'up-bad' : d < -0.5 ? 'up-good' : 'muted'}">${d >= 0 ? '▲' : '▼'}${Math.abs(d).toFixed(0)}%</span>`;
  };
  const maxCat = Math.max(1, ...catRows.map(r => Math.max(r.v, r.p)));
  $('main').innerHTML =
    `<div class="printhead"><h2 style="margin:0">${T('reportT')}</h2><div>${fdate(R0.a)} – ${fdate(R0.b)} · ${T('mainCur')}: ${MAIN()}</div><div style="font-size:12px">${T('genOn', fdate(todayS()))}</div></div>
  <div class="card noprint" style="padding:12px"><div class="chips">${presets.map(([k, l]) => `<span class="chip ${U.rp.preset === k ? 'on' : ''}" data-rpp="${k}">${T(l)}</span>`).join('')}</div>
   ${U.rp.preset === 'custom' ? `<div class="grid2" style="margin-top:8px"><input class="i" type="date" id="rpFrom" value="${U.rp.from || R0.a}"><input class="i" type="date" id="rpTo" value="${U.rp.to || R0.b}"></div>` : ''}
   <div class="row" style="justify-content:space-between;margin-top:8px"><span class="muted">${fdate(R0.a)} – ${fdate(R0.b)}<br>${T('prevP')}: ${fdate(R0.pa)} – ${fdate(R0.pb)}</span><button class="btn sm" id="rpPrint">${T('printPdf')}</button></div></div>
  <div class="kpis">
   <div class="kpi"><div class="l">${T('income')}</div><div class="v inc">${fmt(cur.tt.inc)}</div>${deltaH(cur.tt.inc, prev.tt.inc, true)}</div>
   <div class="kpi"><div class="l">${T('expenses')}</div><div class="v exp">${fmt(cur.tt.exp)}</div>${deltaH(cur.tt.exp, prev.tt.exp, false)}</div>
   <div class="kpi"><div class="l">${T('net')}</div><div class="v">${fmt(cur.tt.net)}</div>${deltaH(cur.tt.net, prev.tt.net, true)}</div>
   <div class="kpi"><div class="l">${T('savRate')}</div><div class="v">${cur.rate === null ? '—' : cur.rate.toFixed(0) + '%'}</div><div class="d muted">${T('prevP')}: ${prev.rate === null ? '—' : prev.rate.toFixed(0) + '%'}</div></div>
   <div class="kpi" style="grid-column:1/-1"><div class="l">${T('dailyAvg')}</div><div class="v">${fmt(cur.daily)}</div>${deltaH(cur.daily, prev.daily, false)}</div></div>
  <div class="card"><h3>${T('catCmp')}</h3>${catRows.length ? `<table class="t"><tr><th>${T('category')}</th><th class="r">${T('prevP')}</th><th class="r">${T('amount')}</th><th class="r">${T('change')}</th></tr>${catRows.map(r => `<tr><td>${r.c ? ci(r.c.icon, catColor('exp', r.c.id)) + ' ' + esc(nm(r.c)) : T('uncat')}<div class="bar" style="height:4px;margin-top:5px"><i style="width:${(r.v / maxCat) * 100}%;background:var(--s2)"></i></div><div class="bar" style="height:3px;margin-top:2px;opacity:.6"><i style="width:${(r.p / maxCat) * 100}%;background:var(--sOther)"></i></div></td><td class="r muted">${fmt(r.p)}</td><td class="r"><b>${fmt(r.v)}</b></td><td class="r">${chg(r.v, r.p)}</td></tr>`).join('')}</table>` : `<div class="empty">${T('noData')}</div>`}</div>
  <div class="card"><h3>${T('top5')}</h3>${top.length ? `<div>${top.map(txRowHTML).join('')}</div>` : `<div class="empty">${T('noData')}</div>`}</div>
  <div class="card"><h3>${T('byTag')}</h3>${tagRows.length ? `<table class="t">${tagRows.map(([g, v]) => `<tr><td><span class="tag" style="margin:0">#${esc(g)}</span></td><td class="r">${cur.tt.exp ? ((v / cur.tt.exp) * 100).toFixed(0) + '%' : ''}</td><td class="r"><b>${fmt(v)}</b></td></tr>`).join('')}</table>` : `<div class="li muted">${T('noTags')}</div>`}</div>
  <div class="card"><h3>${T('byAcc')}</h3>${accRows.length ? `<table class="t"><tr><th>${T('account')}</th><th class="r">${T('income')}</th><th class="r">${T('expenses')}</th></tr>${accRows.map(r => `<tr><td>${esc(nm(r.a))}</td><td class="r inc">${fmt(r.inc)}</td><td class="r exp">${fmt(r.exp)}</td></tr>`).join('')}</table>` : `<div class="empty">${T('noData')}</div>`}</div>`;
  if ($('rpFrom')) {
    const up = () => {
      U.rp.from = $('rpFrom').value;
      U.rp.to = $('rpTo').value;
      render();
    };
    $('rpFrom').onchange = up;
    $('rpTo').onchange = up;
  }
  $('rpPrint').onclick = printPage;
  runHooks('report:after');
}
function printPage() {
  if (window.AndroidBridge && AndroidBridge.print) {
    suppressLock();
    AndroidBridge.print('Walletti ' + todayS());
  } else window.print();
}
/* ================= Forecast ================= */
function forecastData(H, extra) {
  const liquid = S.accounts.filter(a => !a.hidden && !a.loanId);
  const ids = new Set(liquid.map(a => a.id));
  const start = liquid.reduce((s, a) => s + balance(a.id, null, MAIN()), 0);
  const today = todayS();
  const end = ymd(new Date(parseD(today).getTime() + H * 864e5));
  const ev = [];
  for (const r of S.recurring) {
    if (!r.active) continue;
    let d = r.next,
      g = 0;
    const t = r.tpl;
    while (d <= end && (!r.end || d <= r.end) && g++ < 400) {
      if (d > today) {
        let v = 0;
        const c = t.cur || accCur(t.accountId);
        if (t.type === 'inc' && ids.has(t.accountId)) v = conv(+t.amount, c);
        else if (t.type === 'exp' && ids.has(t.accountId)) v = -conv(+t.amount, c);
        else if (t.type === 'tr') {
          if (ids.has(t.accountId)) v -= conv(+t.amount + (+t.fee || 0), c);
          if (ids.has(t.toAccountId)) {
            const c2 = t.toCur || (t.toAmount != null ? accCur(t.toAccountId) : c);
            v += conv(
              c2 !== c && t.toAmount != null ? +t.toAmount : +t.amount,
              c2 !== c && t.toAmount != null ? c2 : c
            );
          }
        }
        if (v) {
          const ct = t.type !== 'tr' && cat(t.type, t.catId);
          ev.push({date: d, v, label: t.note || (ct ? ct.icon + ' ' + nm(ct) : T('transfer')), ic: '🔁'});
        }
      }
      d = addPeriod(d, r.freq);
    }
  }
  for (const Ln of S.loans) {
    if (Ln.closed) continue;
    const st = loanState(Ln);
    if (st.done || !st.next) continue;
    let rem = st.remaining,
      i = st.paidCount,
      row = Object.assign({}, st.next),
      gd = 0;
    while (row && row.date <= end && rem > 0.005 && gd++ < 400) {
      let pay = row.pay,
        prin = row.prin;
      if (prin > rem) {
        pay = pay - prin + rem;
        prin = rem;
      }
      ev.push({
        date: row.date < today ? today : row.date,
        v: (Ln.kind === 'borrowed' ? -1 : 1) * conv(pay, Ln.cur || MAIN()),
        label: Ln.name,
        ic: '🤝'
      });
      rem -= prin;
      i++;
      row = st.sched[i]
        ? Object.assign({}, st.sched[i])
        : rem > 0.005
          ? {date: addPeriod(Ln.first, Ln.freq || 'monthly', i), pay: rem, prin: rem}
          : null;
    }
  }
  let avg = 0;
  if (U.fcAvg) {
    const from = ymd(new Date(parseD(today).getTime() - 90 * 864e5));
    const ls = S.tx.filter(
      t => t.date > from && t.date <= today && !t.recId && !t.loanId && t.type !== 'tr' && ids.has(t.accountId)
    );
    avg = ls.reduce((s, t) => s + (t.type === 'inc' ? 1 : -1) * conv(t.amount, txCur(t)), 0) / 90;
  }
  if (extra)
    extra.forEach(e => {
      if (e.date > today && e.date <= end) ev.push(Object.assign({}, e));
    });
  ev.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const pts = [];
  let bal = start,
    k = 0,
    low = {v: start, date: today};
  for (let i = 0; i <= H; i++) {
    const d = ymd(new Date(parseD(today).getTime() + i * 864e5));
    if (i > 0) bal += avg;
    while (k < ev.length && ev[k].date <= d) {
      bal += ev[k].v;
      ev[k].bal = bal;
      k++;
    }
    pts.push({d, v: bal});
    if (bal < low.v) low = {v: bal, date: d};
  }
  const neg = pts.find(p => p.v < 0);
  return {start, pts, ev, low, end: bal, neg, avg};
}
function fcChart(pts, low, pts2) {
  const W = 640,
    H = 220,
    Lp = 8,
    Rp = 8,
    B = 24,
    Tp = 12;
  const vs = pts.map(p => p.v).concat(pts2 ? pts2.map(p => p.v) : []);
  const mx = Math.max(0, ...vs),
    mn = Math.min(0, ...vs);
  const span = mx - mn || 1;
  const X = i => Lp + ((W - Lp - Rp) * i) / Math.max(1, pts.length - 1),
    Y = v => Tp + ((H - B - Tp) * (mx - v)) / span;
  let g = '';
  for (let i = 0; i <= 4; i++) {
    const y = Tp + ((H - B - Tp) * i) / 4;
    g += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--border)"/>`;
  }
  if (mn < 0) g += `<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--crit)" stroke-dasharray="5 4"/>`;
  const path = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  g += `<path d="${path} L${X(pts.length - 1)} ${Y(Math.max(mn, 0))} L${X(0)} ${Y(Math.max(mn, 0))} Z" fill="var(--s1)" opacity=".12"/><path d="${path}" fill="none" stroke="var(--s1)" stroke-width="2.5" stroke-linejoin="round"/>`;
  if (pts2) {
    const p2 = pts2.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
    g += `<path d="${p2}" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-dasharray="6 5" opacity=".75"/>`;
  }
  const li = pts.findIndex(p => p.d === low.date);
  if (li >= 0)
    g += `<circle cx="${X(li)}" cy="${Y(low.v)}" r="6" fill="${low.v < 0 ? 'var(--crit)' : 'var(--warn)'}" stroke="var(--surface)" stroke-width="2"/>`;
  const w = (W - Lp - Rp) / Math.max(1, pts.length - 1);
  pts.forEach(
    (p, i) =>
      (g += `<rect x="${X(i) - w / 2}" y="0" width="${w}" height="${H - B}" fill="transparent" data-tip="${esc(plain(fdate(p.d) + ' · ' + T('fcBal') + ': ' + fmt(p.v)))}"/>`)
  );
  [0, Math.floor((pts.length - 1) / 2), pts.length - 1].forEach(
    (i, j) =>
      (g += `<text x="${X(i)}" y="${H - 6}" font-size="14" text-anchor="${j === 0 ? 'start' : j === 2 ? 'end' : 'middle'}" fill="var(--text-2)">${esc(fdate(pts[i].d))}</text>`)
  );
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img">${g}</svg>`;
}
function renderForecast() {
  const H = U.fcH;
  const f = forecastData(H);
  const fw = (U.wi || []).length ? forecastData(H, wiEvents(H)) : null;
  $('summary').style.display = 'grid';
  $('summary').innerHTML =
    `<div>${T('fcStart')}<b>${fmt(f.start)}</b></div><div>${T('fcLow')}<b class="${f.low.v < 0 ? 'exp' : ''}">${fmt(f.low.v)}</b></div><div>${T('fcEnd', H)}<b class="${f.end < 0 ? 'exp' : 'inc'}">${fmt(f.end)}</b></div>`;
  $('main').innerHTML =
    `<div class="seg">${[30, 60, 90, 180, 365].map(n => `<button class="${H === n ? 'on' : ''}" data-fch="${n}">${L() === 'ar' ? {30: '30 يوماً', 60: '60 يوماً', 90: '90 يوماً', 180: '6 أشهر', 365: 'سنة'}[n] : {30: '30 d', 60: '60 d', 90: '90 d', 180: '6 mo', 365: '1 yr'}[n]}</button>`).join('')}</div>
  <div class="banner ${f.neg ? 'crit' : ''}" style="${f.neg ? '' : 'background:color-mix(in srgb,var(--good) 12%,transparent);border-color:color-mix(in srgb,var(--good) 35%,transparent)'}"><div class="grow">${f.neg ? T('fcNeg', fdate(f.neg.d)) : T('fcOk')}</div></div>
  <div class="card"><h3>${T('fcTitle')} <span class="muted">${T('fcLow')}: ${fdate(f.low.date)}</span></h3><div class="chartwrap">${fcChart(fw ? fw.pts : f.pts, fw ? fw.low : f.low, fw ? f.pts : null)}</div>
   <label class="row" style="padding:0 14px 12px;gap:8px;align-items:flex-start"><input type="checkbox" id="fcAvg" ${U.fcAvg ? 'checked' : ''} style="margin-top:3px"><span class="muted">${T('fcAvg')}${U.fcAvg ? ` · ${T('avgSpend')}: ${fmt(f.avg)}/${L() === 'ar' ? 'يوم' : 'day'}` : ''}</span></label></div>
  ${wiHTML(H, f)}
  <div class="card"><h3>${T('fcEvents')}</h3>${
    f.ev.length
      ? `<table class="t">${f.ev
          .slice(0, 40)
          .map(
            e =>
              `<tr><td>${e.ic} ${esc(e.label)}<div class="muted">${fdate(e.date)}</div></td><td class="r ${e.v < 0 ? 'exp' : 'inc'}">${fmt(e.v)}</td><td class="r muted">${fmt(e.bal)}</td></tr>`
          )
          .join('')}</table>`
      : `<div class="empty">${T('fcNone')}</div>`
  }</div>
  <div class="muted">${T('fcHint')}</div>`;
  $('fcAvg').onchange = e => {
    U.fcAvg = e.target.checked;
    render();
  };
  bindWi();
}
/* ================= Goals ================= */
function goalSaved(g) {
  if (g.accountId && acc(g.accountId)) return Math.max(0, balance(g.accountId, null, g.cur));
  return (g.adds || []).reduce((s, x) => s + x.amount, 0);
}
function renderGoals() {
  const gs = S.goals;
  let totT = 0,
    totS = 0;
  gs.forEach(g => {
    totT += conv(+g.target, g.cur);
    totS += conv(Math.min(goalSaved(g), +g.target), g.cur);
  });
  $('summary').style.display = 'grid';
  $('summary').innerHTML =
    `<div>${T('goalTarget')}<b>${fmt(totT)}</b></div><div>${T('goalSaved')}<b class="inc">${fmt(totS)}</b></div><div>${T('remaining')}<b>${fmt(Math.max(0, totT - totS))}</b></div>`;
  $('main').innerHTML =
    `<div class="row" style="justify-content:flex-end;margin-bottom:10px"><button class="btn" id="gNew">${T('addGoal')}</button></div>
  ${
    gs.length
      ? `<div class="card">${gs
          .map(g => {
            const sv = goalSaved(g),
              tg = +g.target || 1,
              pct = Math.min(100, (sv / tg) * 100);
            const done = sv >= tg - 0.005;
            let sub = '';
            if (done) sub = T('goalDone');
            else if (g.date) {
              const ml = Math.max(0, (parseD(g.date) - parseD(todayS())) / (30.44 * 864e5));
              sub =
                ml <= 0
                  ? `<span class="up-bad">${T('goalLate')}</span>`
                  : `${T('perMonth', fmt((tg - sv) / Math.max(1, ml), g.cur))} · ${T('monthsLeft', Math.ceil(ml))}`;
            } else sub = T('noDate');
            return `<div class="goal"><div data-goal="${g.id}" style="cursor:pointer">${ring(pct, 86)}</div><div class="grow" data-goal="${g.id}" style="cursor:pointer"><b style="font-size:16px">${g.icon || '🎯'} ${esc(g.name)}</b><div><b class="inc">${fmt(sv, g.cur)}</b> <span class="muted">${T('ofT', fmt(tg, g.cur))}</span></div><div class="muted">${sub}</div>${g.accountId ? `<div class="muted">${T('goalLinked', esc(nm(acc(g.accountId)) || '?'))}</div>` : ''}${g.date ? `<div class="muted">${fdate(g.date)}</div>` : ''}</div>
     ${g.accountId ? '' : `<div style="display:flex;flex-direction:column;gap:6px"><button class="btn sm" data-gadd="${g.id}">${T('addMoney')}</button><button class="btn ghost sm" data-gsub="${g.id}">${T('withdraw')}</button></div>`}</div>`;
          })
          .join('')}</div>`
      : `<div class="card"><div class="empty"><span class="big">🎯</span>${T('goalNone')}</div></div>`
  }`;
  $('gNew').onclick = () => goalForm();
  runHooks('goals:after');
}
const GICONS = ['🎯', '🛟', '🚗', '🏠', '🕋', '✈️', '🎓', '💍', '📱', '💻', '🏥', '🎁'];
function goalForm(g) {
  const isNew = !g;
  g = Object.assign(
    {icon: '🎯', name: '', target: '', cur: MAIN(), date: '', accountId: '', adds: []},
    g ? JSON.parse(JSON.stringify(g)) : {}
  );
  openModal(`<h2>${g.icon} ${isNew ? T('addGoal').replace('+ ', '') : esc(g.name)}<button class="iconbtn" data-close>✕</button></h2>
  <span class="muted" style="font-weight:600">${T('goalIcon')}</span><div class="chips" style="margin:4px 0 10px">${GICONS.map(i => `<span class="chip ${g.icon === i ? 'on' : ''}" data-gi="${i}">${i}</span>`).join('')}</div>
  <label class="f"><span>${T('goalName')}</span><input class="i" id="gName" value="${esc(g.name)}"></label>
  <div class="grid2"><label class="f"><span>${T('goalTarget')}</span><input data-money class="i" id="gT" inputmode="decimal" value="${g.target}"></label><label class="f"><span>${T('curL')}</span><select class="i" id="gCur">${curOpts(g.cur)}</select></label></div>
  <label class="f"><span>${T('goalDate')}</span><input class="i" type="date" id="gDate" value="${g.date || ''}"></label>
  <label class="f"><span>${T('goalLink')}</span><select class="i" id="gAcc"><option value="">${T('goalManual')}</option>${accOpts(g.accountId, true)}</select></label>
  ${
    !isNew && !g.accountId && g.adds.length
      ? `<details style="margin-bottom:10px"><summary class="muted">${T('goalSaved')}: ${fmt(goalSaved(g), g.cur)}</summary>${g.adds
          .slice()
          .reverse()
          .map(
            x =>
              `<div class="hist">${fdate(x.date)} · <b class="${x.amount < 0 ? 'exp' : 'inc'}">${fmt(x.amount, g.cur)}</b></div>`
          )
          .join('')}</details>`
      : ''
  }
  <div class="row"><button class="btn" id="gSave">${T('save')}</button>${isNew ? '' : `<button class="btn danger" id="gDel">${T('del')}</button>`}</div>`);
  if (isNew) $('gAcc').value = '';
  $('gCur').onchange = e => {
    if (!ensureRate(e.target.value)) e.target.value = g.cur;
  };
  $('modal')
    .querySelectorAll('[data-gi]')
    .forEach(
      c =>
        (c.onclick = () => {
          $('modal')
            .querySelectorAll('[data-gi]')
            .forEach(x => x.classList.remove('on'));
          c.classList.add('on');
          g.icon = c.dataset.gi;
        })
    );
  $('gSave').onclick = () => {
    const t = calc($('gT').value);
    const name = $('gName').value.trim();
    if (!name) return toast(T('goalName'));
    if (!(t > 0)) return toast(T('invalidAmt'));
    Object.assign(g, {name, target: t, cur: $('gCur').value, date: $('gDate').value, accountId: $('gAcc').value});
    if (!g.id) {
      g.id = uid();
      S.goals.push(g);
    } else S.goals[S.goals.findIndex(x => x.id === g.id)] = g;
    save();
    closeModal();
    render();
    toast(T('saved'));
  };
  if ($('gDel'))
    $('gDel').onclick = () => {
      if (!confirm(T('delGoal'))) return;
      closeModal();
      undoable(() => {
        S.goals = S.goals.filter(x => x.id !== g.id);
      });
    };
}
function goalMoney(id, sign) {
  const g = S.goals.find(x => x.id === id);
  openModal(
    `<h2>${g.icon} ${esc(g.name)}<button class="iconbtn" data-close>✕</button></h2><label class="f"><span>${sign > 0 ? T('addMoney') : T('withdraw')} (${g.cur})</span><input data-money class="i" id="gm" inputmode="decimal" style="font-size:18px;font-weight:700"></label><div class="row"><button class="btn" id="gmSave">${T('save')}</button></div>`
  );
  $('gm').focus();
  $('gmSave').onclick = () => {
    const v = calc($('gm').value);
    if (!(v > 0)) return toast(T('invalidAmt'));
    const was = goalSaved(g) >= +g.target;
    g.adds = g.adds || [];
    g.adds.push({date: todayS(), amount: sign * v});
    save();
    closeModal();
    render();
    if (!was && goalSaved(g) >= +g.target) toast(T('goalDone'));
  };
}
