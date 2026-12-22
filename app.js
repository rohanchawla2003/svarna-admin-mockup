// Behaviour for the admin mockups. Sample data only: nothing is sent or stored.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = n => '₹' + Number(n).toLocaleString('en-IN');
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const TODAY = new Date(2026, 11, 22);
const day = iso => new Date(iso + 'T00:00');
const nice = (d, year) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(year ? { year: 'numeric' } : {}) });
const first = n => n.split(' ')[0];
const { people, offers, alerts, rates, total } = DATA;

function toast(msg, undo) {
  const t = $('#toast'); t.innerHTML = ic('check') + '<span></span>'; $('span', t).textContent = msg;
  if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { undo(); t.classList.remove('show'); }; t.append(b); }
  t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), undo ? 6000 : 3200);
}

/* ---------- Shared pieces ---------- */
const daysLeft = o => Math.round((day(o.to) - TODAY) / 864e5);
const leftText = o => { if (!o.to) return ''; const d = daysLeft(o); return d < 0 ? 'Ended' : d === 0 ? 'Expires today' : d === 1 ? '1 day left' : d === 2 ? '2 days left' : ''; };
const codeFor = (o, name) => o.code.replace('NAME', first(name).toUpperCase());
const ticket = (o, name, left = leftText(o)) => `<div class="ticket"><div class="t1"><div><b>${esc(o.name)}</b><span>${o.off}% off making charges</span></div><span class="left">${left}</span></div><div class="code mono">${esc(codeFor(o, name))}</div></div>`;

$$('input[type=password]').forEach(inp => {
  const w = document.createElement('div'); w.className = 'pw'; inp.before(w); w.append(inp);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'eye'; w.append(b);
  const paint = () => { const hidden = inp.type === 'password'; b.innerHTML = ic(hidden ? 'eye' : 'eyeoff'); b.setAttribute('aria-label', hidden ? 'Show password' : 'Hide password'); };
  b.onclick = () => { inp.type = inp.type === 'password' ? 'text' : 'password'; paint(); inp.focus(); }; paint();
});

const side = $('.side'), menu = $('.menu-btn');
if (menu) {
  const set = open => { side.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); (open ? $('a', side) : menu).focus(); };
  menu.onclick = () => set(true);
  document.addEventListener('click', e => { if (side.classList.contains('open') && !side.contains(e.target) && !menu.contains(e.target)) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('open')) set(false); });
  $('#logout').onclick = () => { sessionStorage.removeItem('svarna'); location.href = 'index.html'; };
}
$$('.tip').forEach(t => {
  $('.tipbtn', t).onclick = () => { t.classList.remove('shut'); t.classList.toggle('open'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { t.classList.remove('open'); t.classList.add('shut'); } });
  document.addEventListener('click', e => { if (!t.contains(e.target)) t.classList.remove('open'); });
  t.addEventListener('pointerleave', () => t.classList.remove('shut'));
});

/* Forms marked data-viewable open read-only. Edit opens the form, Cancel restores it, a valid save returns to the read-only view. */
const inputsOf = f => $$('input, select, textarea', f);
function renderView(form) {
  const v = form._view, dl = document.createElement('dl'); dl.className = 'facts' + (form.dataset.keep ? ' keep' : ''); v.replaceChildren(dl);
  $$('.field', form).filter(f => !f.closest('[hidden]') && !('skipView' in f.dataset)).forEach(f => {
    const lab = $('label, .lbl', f), inp = $('input:not([type=file]), select, textarea', f), row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = f.dataset.viewLabel || lab.textContent;
    if (inp) dd.textContent = inp.closest('.pw') ? '••••••••' : inp.tagName === 'SELECT' ? inp.selectedOptions[0].textContent : inp.type === 'date' ? (inp.value ? nice(day(inp.value), true) : 'Not set') : inp.value || 'Not given';
    else [...f.children].filter(c => c !== lab && !c.matches('.hint')).forEach(c => { const k = c.cloneNode(true); $$('button, input, label', k).forEach(b => b.remove()); dd.append(k); });
    if (dd.textContent.length > 38) row.className = 'wide';
    row.append(dt, dd); dl.append(row);
  });
  const act = document.createElement('div'), b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.dataset.editStart = ''; b.innerHTML = ic('edit'); b.append(form.dataset.editLabel || 'Edit');
  b.onclick = () => editForm(form); act.append(b); v.append(act);
}
function viewForm(form) { renderView(form); form.classList.add('vm'); }
function editForm(form) { form._snap = inputsOf(form).map(i => i.value); form.classList.remove('vm'); inputsOf(form).find(i => i.offsetParent && !['checkbox', 'file'].includes(i.type))?.focus(); }
$$('form[data-viewable]').forEach(form => {
  form._view = document.createElement('div'); form._view.className = 'viewmode';
  [...form.children].find(c => !c.matches('.back, .head')).before(form._view);
  const c = document.createElement('button'); c.type = 'button'; c.className = 'btn ghost'; c.textContent = 'Cancel'; c.dataset.cancelEdit = '';
  $('[type=submit]', form).after(c);
  c.onclick = () => {
    inputsOf(form).forEach((i, n) => { if (!['checkbox', 'file'].includes(i.type)) { i.value = form._snap[n]; i.dispatchEvent(new Event('input')); } i.classList.remove('bad'); });
    $$('.hint.err-t', form).forEach(h => h.textContent = '');
    viewForm(form); form.dispatchEvent(new Event('editcancel')); $('[data-edit-start]', form)?.focus();
  };
  form.addEventListener('submit', e => { e.preventDefault(); setTimeout(() => { if (!$('.in.bad', form)) { viewForm(form); $('[data-edit-start]', form).focus(); } }); });
});
function fail(input, hint, msg) { input.classList.add('bad'); hint.textContent = msg; hint.className = 'hint err-t'; input.focus(); }
function pass(input, hint) { input.classList.remove('bad'); hint.textContent = ''; }

/* ---------- Gold graph ---------- */
// opts: days, dark, ladder (draw the waiting customers), draft (the rate being typed), h
function drawChart(host, opts) {
  const o = { days: 30, h: 220, ...opts }, W = host.clientWidth; if (!W) return;
  const ink = o.dark ? '#cdc0d4' : '#665672', grid = o.dark ? 'rgba(239,231,220,.14)' : '#e9e3ec', line = o.dark ? '#c2af97' : '#7c6848', ground = o.dark ? '#33203f' : '#fff', strong = o.dark ? '#f4eee6' : '#2a1836';
  const data = rates.slice(-o.days).map(p => ({ ...p })), now = o.draft ?? o.rate ?? data.at(-1).v; data.at(-1).v = now;
  const narrow = W < 640, padL = 76, padR = o.ladder ? (narrow ? 34 : 176) : 12, padT = 14, padB = 30;
  const vals = data.map(d => d.v), lows = o.ladder ? [...vals, 122000] : vals;
  const step = 2000, lo = Math.floor((Math.min(...lows) - 400) / step) * step, hi = Math.ceil((Math.max(...vals) + 400) / step) * step;
  const x = i => padL + i * (W - padL - padR) / (data.length - 1), y = v => padT + (hi - v) * (o.h - padT - padB) / (hi - lo);
  const every = Math.max(1, Math.ceil((hi - lo) / step / 5)); let g = '';
  for (let v = lo, k = 0; v <= hi; v += step, k++) if (k % every === 0) g += `<line x1="${padL}" x2="${W - padR}" y1="${y(v)}" y2="${y(v)}" stroke="${grid}"/><text x="0" y="${y(v) + 5}" fill="${ink}">${inr(v)}</text>`;
  const date = ago => new Date(TODAY - ago * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  [0, Math.floor((data.length - 1) / 2), data.length - 1].forEach((i, n) => g += `<text x="${x(i)}" y="${o.h - 4}" fill="${ink}" text-anchor="${['start', 'middle', 'end'][n]}">${n === 2 ? 'Today' : date(data[i].ago)}</text>`);
  const path = data.map((d, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(d.v).toFixed(1)).join('');
  g += `<path d="${path}L${x(data.length - 1)} ${y(lo)}L${padL} ${y(lo)}Z" fill="${line}" fill-opacity=".12"/>`;
  if (o.ladder) alerts.forEach(([p, n]) => {
    const hit = o.draft != null && p >= o.draft;
    g += `<line x1="${padL}" x2="${W - padR + 6}" y1="${y(p)}" y2="${y(p)}" stroke="${hit ? '#f4eee6' : ink}" stroke-width="1.5" ${hit ? '' : 'stroke-dasharray="6 4" stroke-opacity=".55"'}/><text x="${W - padR + 14}" y="${y(p) + 5}" fill="${hit ? '#fff' : ink}" font-weight="${hit ? 600 : 400}">${narrow ? n : n + (hit ? ' will be told' : ' waiting at ' + inr(p))}</text>`;
  });
  const ex = x(data.length - 1), ey = y(now);
  g += `<path d="${path}" fill="none" stroke="${line}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="6" fill="${line}" stroke="${ground}" stroke-width="2"/>`;
  g += `<g class="x" visibility="hidden"><line y1="${padT}" y2="${o.h - padB}" stroke="${strong}" stroke-opacity=".6"/><circle r="6" fill="${line}" stroke="${strong}" stroke-width="2"/></g>`;
  host.innerHTML = `<svg height="${o.h}" viewBox="0 0 ${W} ${o.h}" tabindex="0" role="img" aria-label="24K rate for the last ${o.days} days, from ${inr(data[0].v)} to ${inr(now)} today. Use the left and right arrow keys to read each day.">${g}</svg><div class="tt" aria-live="polite"></div>`;
  const svg = $('svg', host), cross = $('.x', host), tt = $('.tt', host); let cur = data.length - 1;
  const show = i => { cur = Math.max(0, Math.min(data.length - 1, i)); const d = data[cur], px = x(cur), py = y(d.v); cross.setAttribute('visibility', 'visible'); $('line', cross).setAttribute('x1', px); $('line', cross).setAttribute('x2', px); $('circle', cross).setAttribute('cx', px); $('circle', cross).setAttribute('cy', py); tt.innerHTML = `<b>${inr(d.v)}</b>${d.ago ? date(d.ago) : 'Today'}`; tt.style.visibility = 'visible'; const tw = tt.offsetWidth; tt.style.transform = `translate(${Math.max(0, Math.min(W - tw, px + 14 + tw > W - padR ? px - tw - 14 : px + 14))}px, ${Math.max(0, py - 70)}px)`; };
  const hide = () => { cross.setAttribute('visibility', 'hidden'); tt.style.visibility = 'hidden'; };
  svg.onpointermove = e => show(Math.round((e.clientX - svg.getBoundingClientRect().left - padL) / (W - padL - padR) * (data.length - 1))); svg.onpointerdown = svg.onpointermove; svg.onpointerleave = hide; svg.onblur = hide;
  svg.onkeydown = e => { if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'Escape') hide(); else return; e.preventDefault(); };
}
const onResize = f => { let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; f(); } }); };

/* ---------- Pages ---------- */
const PAGES = {
  login() {
    if (sessionStorage.svarna === '1') location.replace('today.html');
    const H = ['fd73a68e9353ec3650fd2f15b035bd7d77a621b033127b1b9e7e06159a2cc86a', '7536cdc0f4f603cb93f2dd57345d694af2ed731d22b3685085a90c3330c9400b'];
    const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
    $('#f').onsubmit = async e => {
      e.preventDefault(); const ok = await sha($('#e').value.trim().toLowerCase()) === H[0] && await sha($('#p').value) === H[1];
      $('#err').hidden = ok; $('#e').classList.toggle('bad', !ok); $('#p').classList.toggle('bad', !ok);
      if (ok) { sessionStorage.svarna = '1'; location.href = 'today.html'; } else { $('#p').value = ''; $('#p').focus(); }
    };
    $('#forgot').onclick = () => toast('A reset link goes to the owner\'s email');
  },

  today() {
    const draw = () => drawChart($('#chart'), { days: 30, h: 240 }); draw(); onResize(draw);
    $$('[data-send]').forEach(b => b.onclick = () => { b.outerHTML = `<span class="st">${ic('check')}Sent just now</span>`; toast('Wish and gift sent to ' + b.dataset.send); });
  },

  customers() {
    const TESTS = { all: () => true, bday: p => p.bday.includes('December'), ann: p => p.ann.includes('December'), fresh: p => ['18 December', '19 December', '22 December'].includes(p.joined), ref: p => p.ref };
    const TOTALS = { all: total, bday: 14, ann: 9, fresh: 12, ref: 31 }; let filter = 'all', cur = 0;
    const list = () => {
      const q = $('#q').value.trim().toLowerCase(), hits = people.map((p, i) => [p, i]).filter(([p]) => TESTS[filter](p) && (!q || (p.name + p.mobile.replace(' ', '')).toLowerCase().includes(q.replace(/^(\d+) (\d+)$/, '$1$2'))));
      $('#pick').innerHTML = hits.map(([p, i]) => `<button role="option" aria-selected="${i === cur}" data-i="${i}"><span class="av">${esc(p.ini)}</span><span class="grow"><span class="nm">${esc(p.name)}</span><span class="sub">${esc(p.mobile)}</span></span></button>`).join('');
      $('#none').hidden = hits.length > 0; $('#count').textContent = q ? (hits.length === 1 ? '1 match' : hits.length + ' matches') : `${hits.length} of ${TOTALS[filter]} shown in this demo`; $('#count').hidden = !hits.length;
    };
    const fld = (k, label, v, type = 'text') => `<div class="field"><label for="c-${k}">${label}</label><input class="in" id="c-${k}" type="${type}" value="${esc(v)}"><span class="hint" id="h-${k}"></span></div>`;
    const back = `<button class="btn quiet flush back" id="back">${ic('back')}All customers</button>`;
    const show = (i, edit) => {
      const isNew = i < 0, p = isNew ? { name: '', mobile: '', email: '', bday: '', ann: '', ref: '', joined: '22 December', offers: [2, 3], msgs: [], alert: 0 } : people[i]; if (!isNew) cur = i;
      const fact = (l, v, c = '') => `<div class="${c}"><dt>${l}</dt><dd>${v ? esc(v) : '<span class="muted">Not given</span>'}</dd></div>`, now = rates.at(-1).v;
      $('#rec').innerHTML = edit ? `${back}<form class="form" id="cf" novalidate><h2 class="t-title">${isNew ? 'New customer' : 'Edit ' + esc(p.name)}</h2><div class="two">${fld('name', 'Name', p.name)}${fld('mobile', 'Mobile', p.mobile, 'tel')}${fld('email', 'Email', p.email, 'email')}${fld('bday', 'Birthday, like 14 March', p.bday)}${fld('ann', 'Anniversary, like 2 February', p.ann)}</div><div class="actions"><button class="btn" type="submit">${isNew ? 'Add customer' : 'Save changes'}</button><button class="btn ghost" type="button" id="cancel">Cancel</button></div></form>`
        : `${back}<div class="id"><div class="grow"><h2 class="t-title">${esc(p.name)}</h2><p class="muted">Joined ${esc(p.joined)}${p.ref ? ', brought in by ' + esc(p.ref) : ''}</p></div><div class="actions"><button class="btn ghost" id="edit">${ic('edit')}Edit</button><a class="btn" href="notify.html#to=${encodeURIComponent(p.name)}">${ic('send')}Send a message</a></div></div>
        <dl class="facts keep">${fact('Mobile', p.mobile)}${fact('Email', p.email, 'long')}${fact('Birthday', p.bday)}${fact('Anniversary', p.ann)}</dl>
        <div class="block"><h2>${p.offers.length === 1 ? '1 coupon' : p.offers.length + ' coupons'} on ${esc(first(p.name))}'s phone</h2><div class="tickets">${p.offers.map(k => ticket(offers[k], p.name, offers[k].auto ? '7 days left' : leftText(offers[k]))).join('')}</div></div>
        <div class="block"><h2>Gold price alert</h2><p>${p.alert ? `Waiting for 24K to fall to <b>${inr(p.alert)}</b>. It is ${inr(now)} today, so ${inr(now - p.alert)} to go.` : '<span class="muted">No alert set.</span>'}</p></div>
        <div class="block"><h2>Messages sent</h2>${p.msgs.length ? `<ul class="rows">${p.msgs.map(m => `<li><span class="grow">${m[0]}</span><span class="small muted">${m[1]}</span></li>`).join('')}</ul>` : '<p class="muted">Nothing sent yet.</p>'}</div>`;
      $('#back').onclick = () => { $('#dir').classList.remove('show-record'); $('[aria-selected=true]', $('#pick'))?.focus(); };
      if (!edit) { $('#edit').onclick = () => show(i, true); return; }
      $('#c-name').focus(); $('#cancel').onclick = () => { show(isNew ? cur : i); $('#edit').focus(); };
      $('#cf').onsubmit = e => {
        e.preventDefault(); const v = k => $('#c-' + k).value.trim(), digits = v('mobile').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
        ['name', 'mobile'].forEach(k => pass($('#c-' + k), $('#h-' + k)));
        if (!v('name')) return fail($('#c-name'), $('#h-name'), 'Enter the customer\'s name.');
        if (digits.length !== 10) return fail($('#c-mobile'), $('#h-mobile'), 'Enter a 10-digit mobile number.');
        const parts = v('name').split(/\s+/); Object.assign(p, { name: v('name'), ini: (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase(), mobile: digits.slice(0, 5) + ' ' + digits.slice(5), email: v('email'), bday: v('bday'), ann: v('ann') });
        if (isNew) { people.unshift(p); i = 0; } show(i); list(); $('#edit').focus(); toast(isNew ? p.name + ' added' : 'Changes saved');
      };
    };
    $('#pick').onclick = e => { const b = e.target.closest('[role=option]'); if (!b) return; show(+b.dataset.i); list(); $('#dir').classList.add('show-record'); if (!$('#back').offsetParent) $(`[data-i="${cur}"]`).focus(); else { $('#back').focus(); scrollTo(0, 0); } };
    $('#pick').onkeydown = e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const all = $$('[role=option]'); all[all.indexOf(document.activeElement) + d]?.focus(); } };
    $('#q').oninput = list; $('#clear').onclick = () => { $('#q').value = ''; list(); $('#q').focus(); };
    $('#filter').onchange = e => { filter = e.target.value; list(); };
    $('#add').onclick = () => { $('#dir').classList.add('show-record'); show(-1, true); };
    const at = people.findIndex(p => '#' + encodeURIComponent(p.name) === location.hash); if (at >= 0) $('#dir').classList.add('show-record');
    show(Math.max(0, at)); list();
  },

  gold() {
    const Y = rates.at(-2).v, r50 = n => Math.round(n / 50) * 50; let rate = rates.at(-1).v, saved = rate, editing = false, days = 30;
    const draw = () => {
      $('#rate').value = inr(rate); $('#k24').textContent = inr(rate); $('#k22').textContent = inr(r50(rate * 22 / 24)); $('#k18').textContent = inr(r50(rate * 18 / 24));
      const d = rate - Y; $('#delta').textContent = d ? (d > 0 ? 'up ' : 'down ') + inr(Math.abs(d)) + ' since yesterday' : 'same as yesterday';
      let hit = 0, rows = '';
      alerts.forEach(([p, n]) => { const on = p >= rate; if (on) hit += n; rows += `<tr><td class="w6">${inr(p)}</td><td>${n}</td><td>${on ? 'Reached' : inr(rate - p)}</td><td class="r"><span class="st ${on ? 'ok-t' : 'muted'}">${on ? ic('check') + (editing ? 'Will be told' : 'Told') : editing ? 'Keeps waiting' : 'Waiting'}</span></td></tr>`; });
      $('#al').innerHTML = rows; const left = alerts.reduce((a, b) => a + b[1], 0) - (editing ? 0 : hit); $('#wait').textContent = left + ' customers are waiting for gold to fall';
      $('#sum').innerHTML = ic(hit && editing ? 'bell' : 'info') + `<span>${editing ? (hit ? `Update to ${inr(rate)} and <b>${hit} customers</b> get a notification.` : `Nobody is waiting at ${inr(rate)} or above, so nobody is notified.`) : (innerWidth < 900 ? 'Dashed lines are prices customers are waiting for, with how many are waiting.' : 'Dashed lines are the prices customers are waiting for.')}</span>`;
      drawChart($('#chart'), { days, dark: true, ladder: true, rate, draft: editing ? rate : null, h: innerWidth < 640 ? 300 : 360 });
    };
    const mode = on => { editing = on; $('#gview').hidden = on; $('#gform').hidden = !on; draw(); };
    $('#gedit').onclick = () => { mode(true); $('#rate').focus(); }; $('#gcancel').onclick = () => { rate = saved; mode(false); $('#gedit').focus(); };
    const read = () => { const v = parseInt($('#rate').value.replace(/\D/g, ''), 10); if (v >= 50000 && v <= 500000) { rate = v; $('#rerr').textContent = ''; return true; } $('#rerr').textContent = 'Enter a rate between ₹50,000 and ₹5,00,000.'; return false; };
    $('#gform').onsubmit = e => { e.preventDefault(); if (!read()) return; saved = rate; mode(false); $('#gedit').focus(); toast('24K is now ' + inr(rate) + ' in the customer app'); };
    $('#up').onclick = () => { rate += 1000; draw(); }; $('#dn').onclick = () => { rate = Math.max(50000, rate - 1000); draw(); };
    $('#rate').onchange = () => { if (read()) draw(); }; $('#rate').onfocus = e => e.target.select();
    $$('#range button').forEach(b => b.onclick = () => { days = +b.dataset.d; $$('#range button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
    mode(location.hash === '#edit'); onResize(draw);
  },

  offers() {
    let cur = 0, prev = 0; const form = $('#form');
    const status = o => o.auto ? (o.on ? ['check', 'ok-t', 'On'] : ['x', 'muted', 'Off']) : day(o.from) > TODAY ? ['clock', 'muted', 'Starts ' + nice(day(o.from))] : daysLeft(o) < 0 ? ['x', 'muted', 'Ended'] : daysLeft(o) <= 2 ? ['clock', 'warn-t', leftText(o)] : ['check', 'ok-t', 'Until ' + nice(day(o.to))];
    const list = () => $('#pick').innerHTML = offers.map((o, i) => { const s = status(o); return `<button role="option" aria-selected="${i === cur}" data-i="${i}"><span class="grow"><span class="nm">${esc(o.name)}</span><span class="sub">${o.off}% off, used by ${o.used}</span></span><span class="st ${s[1]}">${ic(s[0])}${s[2]}</span></button>`; }).join('');
    const pv = () => {
      const o = { name: $('#name').value.trim() || 'Offer name', off: parseInt($('#disc').value, 10) || 0, code: $('#code').value, to: $('#dates').hidden ? '' : $('#to').value }, other = offers[cur === 2 ? 3 : 2];
      $('#pv').innerHTML = [ticket(o, 'Priya', o.to ? leftText(o) : $('#valid').value + ' left'), ticket(other, 'Priya')].join('');
    };
    const load = i => {
      cur = i; const o = offers[i]; $('#ftitle').textContent = o.name; $('#name').value = o.name; $('#disc').value = o.off + '%'; $('#code').value = o.code; $('#autorow').hidden = !o.auto; $('#auto').checked = o.on; $('#autost').textContent = o.on ? 'Sent by itself' : 'Turned off';
      $('#whof').hidden = o.auto; if (!o.auto) $('#who').value = o.who; $('#validf').hidden = !o.auto; $('#dates').hidden = !!o.auto; if (o.auto) $('#valid').value = o.valid; else { $('#from').value = o.from; $('#to').value = o.to; }
      $('#end').hidden = !!o.auto || daysLeft(o) < 0; pass($('#name'), $('#nerr')); pass($('#to'), $('#derr')); pv(); viewForm(form); list();
    };
    $('#pick').onclick = e => { const b = e.target.closest('[role=option]'); if (!b) return; load(+b.dataset.i); $('#dir').classList.add('show-record'); if ($('#back').offsetParent) scrollTo(0, 0); else $(`[data-i="${cur}"]`).focus(); };
    $('#back').onclick = () => $('#dir').classList.remove('show-record');
    $('#new').onclick = () => { prev = cur < 0 ? prev : cur; load(prev); cur = -1; list(); $('#ftitle').textContent = 'New offer'; $('#name').value = ''; $('#disc').value = '10%'; $('#code').value = 'Made from the name'; $('#who').value = 'All customers'; $('#from').value = '2026-12-22'; $('#to').value = '2027-01-05'; ['#autorow', '#validf', '#end'].forEach(s => $(s).hidden = true); $('#whof').hidden = $('#dates').hidden = false; $('#dir').classList.add('show-record'); pv(); editForm(form); };
    form.addEventListener('editcancel', () => load(cur < 0 ? prev : cur));
    const nudge = d => { $('#disc').value = Math.max(5, Math.min(90, (parseInt($('#disc').value, 10) || 0) + d)) + '%'; pv(); }; $('#du').onclick = () => nudge(5); $('#dd').onclick = () => nudge(-5);
    ['name', 'disc', 'to', 'valid'].forEach(id => $('#' + id).addEventListener('input', pv));
    $('#auto').onchange = e => { offers[cur].on = e.target.checked; $('#autost').textContent = e.target.checked ? 'Sent by itself' : 'Turned off'; list(); toast(offers[cur].name + (e.target.checked ? ' is on' : ' is off. No new ones will be sent.')); };
    $('#end').onclick = () => { const o = offers[cur], was = o.to; o.to = '2026-12-21'; load(cur); toast(o.name + ' ended', () => { o.to = was; load(cur); }); };
    form.addEventListener('submit', () => {
      const nm = $('#name').value.trim(), off = Math.max(1, Math.min(90, parseInt($('#disc').value, 10) || 10)); pass($('#name'), $('#nerr')); pass($('#to'), $('#derr'));
      if (!nm) return fail($('#name'), $('#nerr'), 'Give the offer a name.');
      if (!$('#dates').hidden && !($('#to').value >= $('#from').value)) return fail($('#to'), $('#derr'), 'The end date must be after the start date.');
      const isNew = cur < 0; if (isNew) { offers.push({ code: first(nm).toUpperCase().replace(/[^A-Z0-9]/g, '') + off, used: 0 }); cur = offers.length - 1; }
      const o = offers[cur]; Object.assign(o, { name: nm, off }, o.auto ? { valid: $('#valid').value } : { who: $('#who').value, from: $('#from').value, to: $('#to').value }); load(cur); toast(isNew ? nm + ' created' : 'Offer saved');
    });
    load(0);
  },

  redeem() {
    const C = { 'BDAY-PRIYA10': ['ok', 0, 'Priya Sharma', '7 days left'], 'DIWALI25': ['ok', 2, 'Any customer', '2 days left'], 'WED-KAVITA': ['warn', 3, 'Kavita Menon', 'Used on 19 December'], 'BDAY-SUNITA10': ['err', 0, 'Sunita Rao', 'Ended on 20 December'] };
    const box = $('#code'), res = $('#res'), idle = res.innerHTML, reset = () => { box.value = ''; res.innerHTML = idle; box.focus(); };
    const check = raw => {
      const code = raw.trim().toUpperCase(); box.classList.toggle('bad', !code); if (!code) { res.innerHTML = `<div class="note err">${ic('alert')}<span>Type a code first.</span></div>`; box.focus(); return; }
      const c = C[code]; if (!c) { res.innerHTML = `<div class="verdict err"><div class="vt t-title">${ic('x')}No such code</div><p>Nothing matches <b class="mono">${esc(code)}</b>. Check each letter with the customer.</p></div>`; return; }
      const [st, k, who, when] = c, o = offers[k];
      if (st !== 'ok') { res.innerHTML = `<div class="verdict ${st}"><div class="vt t-title">${ic(st === 'warn' ? 'alert' : 'x')}${st === 'warn' ? 'Already used' : 'Expired'}</div><p>${who}'s ${o.name.toLowerCase()}. ${when}. Do not give the discount.</p></div>`; return; }
      res.innerHTML = `<div class="verdict ok"><div class="vt t-title">${ic('check')}Give ${o.off}% off making charges</div><p>${who}. ${o.name}, ${when}.</p><div class="actions"><button class="btn" id="mark">Mark as used</button><button class="btn ghost" id="no">Not now</button></div></div>`;
      $('#no').onclick = reset; $('#mark').onclick = () => { C[code] = ['warn', k, who, 'Used today']; $('#log').insertAdjacentHTML('afterbegin', `<li><span class="grow"><b>${who}</b><br><span class="small muted">${o.name}, ${o.off}% off</span></span><span class="small muted">Just now</span></li>`); res.innerHTML = `<div class="verdict ok"><div class="vt t-title">${ic('check')}Marked as used</div><p><b class="mono">${code}</b> can't be used again.</p><div class="actions"><button class="btn" id="next">Check the next code</button></div></div>`; $('#next').onclick = reset; $('#next').focus(); };
    };
    $('#cf').onsubmit = e => { e.preventDefault(); check(box.value); }; $$('[data-t]').forEach(b => b.onclick = () => { box.value = b.dataset.t; check(b.dataset.t); });
  },

  notify() {
    const SQ = [{ t: 'New Year surprise', b: '12% off making charges from today until 7 January.', to: `Everyone (${total})`, at: '2026-12-31T09:00' }, { t: 'Republic Day offer', b: 'Visit us this week for a special price on making charges.', to: `Everyone (${total})`, at: '2027-01-26T10:00' }];
    const T = { bday: ['Happy birthday, {name}', 'Your birthday gift is here: 10% off making charges for 7 days.'], ann: ['Happy anniversary, {name}', 'A gift for you both: 10% off making charges for 7 days.'], fest: ['Diwali Dhamaka', '25% off making charges. Two days left, come in and see the new collection.'], rev: ['How was your visit?', 'Tell us in one minute. It helps us look after you better.'] };
    const when = at => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true }), later = () => $('#when [aria-pressed=true]').dataset.w === 'later'; let editing = -1;
    const pickOne = (sel, attr, id, val) => $$(sel).forEach(b => b.setAttribute(attr, b.dataset[id] === val));
    const tab = n => { pickOne('#tabs button', 'aria-selected', 'tab', n); ['sched', 'manual'].forEach(t => $('#tab-' + t).hidden = t !== n); }, sub = n => { pickOne('#sub button', 'aria-selected', 'sub', n); ['auto', 'you'].forEach(t => $('#sub-' + t).hidden = t !== n); };
    const setWhen = w => { pickOne('#when button', 'aria-pressed', 'w', w); $('#timef').hidden = w !== 'later'; pv(); };
    const drawQ = () => { SQ.sort((a, b) => a.at < b.at ? -1 : 1); $('#sq').innerHTML = SQ.map((r, i) => `<tr><td class="w6">${esc(r.t)}</td><td>${esc(r.to)}</td><td>${when(r.at)}</td><td class="r"><button class="btn quiet" data-edit="${i}">Edit</button><button class="btn quiet" data-cancel="${i}">Cancel</button></td></tr>`).join(''); $('#sq-empty').hidden = SQ.length > 0; $('#sq-t').hidden = !SQ.length; $('#sc').textContent = SQ.length; };
    function pv() { const n = $('#aud').value, one = !n.includes('('), who = one ? first(n) : 'Priya', put = s => s.replaceAll('{name}', who), c = one ? n : (n.match(/\d+/)[0] + ' customers'); $('#pt').textContent = put($('#tt').value) || 'Title'; $('#pb').textContent = put($('#bd').value) || 'Your message'; $('#tc').textContent = $('#tt').value.length + ' of 40 letters'; $('#go span').textContent = later() ? (editing < 0 ? 'Schedule for ' : 'Save for ') + c : 'Send to ' + c; }
    $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { editing = -1; tab(b.dataset.tab); pv(); } }; $('#sub').onclick = e => { const b = e.target.closest('button'); if (b) sub(b.dataset.sub); };
    const compose = () => { editing = -1; tab('manual'); setWhen('later'); $('#tt').focus(); scrollTo(0, 0); }; $('#newsched').onclick = compose; $('#newsched2').onclick = compose;
    $('#sq').onclick = e => { const c = e.target.closest('[data-cancel]'), d = e.target.closest('[data-edit]'); if (d) { const r = SQ[+d.dataset.edit]; editing = +d.dataset.edit; tab('manual'); $('#tt').value = r.t; $('#bd').value = r.b; $('#aud').value = r.to; $('#dt').value = r.at; $$('#tp .chip').forEach(x => x.setAttribute('aria-pressed', false)); setWhen('later'); $('#tt').focus(); } if (c) { const r = SQ.splice(+c.dataset.cancel, 1)[0]; drawQ(); toast(r.t + ' cancelled', () => { SQ.push(r); drawQ(); }); } };
    $('#tp').onclick = e => { const c = e.target.closest('.chip'); if (!c) return; pickOne('#tp .chip', 'aria-pressed', 't', c.dataset.t); [$('#tt').value, $('#bd').value] = T[c.dataset.t]; pv(); };
    $('#when').onclick = e => { const b = e.target.closest('button'); if (b) setWhen(b.dataset.w); }; ['tt', 'bd', 'aud'].forEach(id => $('#' + id).addEventListener('input', pv));
    $('#nf').onsubmit = e => {
      e.preventDefault(); pass($('#tt'), $('#terr')); pass($('#bd'), $('#berr')); if (!$('#tt').value.trim()) return fail($('#tt'), $('#terr'), 'Add a title.'); if (!$('#bd').value.trim()) return fail($('#bd'), $('#berr'), 'Write the message.');
      const r = { t: $('#tt').value.trim(), b: $('#bd').value.trim(), to: $('#aud').value, at: $('#dt').value };
      if (later()) { if (!r.at) { $('#dt').focus(); return; } if (editing >= 0) SQ[editing] = r; else SQ.push(r); editing = -1; drawQ(); tab('sched'); sub('you'); setWhen('now'); scrollTo(0, 0); toast(r.t + ' goes out on ' + when(r.at)); }
      else { $('#hist').insertAdjacentHTML('afterbegin', `<tr><td class="w6">${esc(r.t.replaceAll('{name}', 'customer name'))}</td><td>${esc(r.to)}</td><td class="r">Just now</td></tr>`); toast('Sent to ' + r.to.replace(/ \((\d+)\)/, ', $1 customers')); }
    };
    ['bday', 'ann'].forEach(id => {
      const q = k => $('#' + k + '-' + id), paint = () => { q('pt').textContent = q('ti').value.replaceAll('{name}', id === 'bday' ? 'Priya' : 'Anil'); q('pb').textContent = q('bo').value.replaceAll('{name}', id === 'bday' ? 'Priya' : 'Anil'); const t = q('t').value; q('ck').textContent = t.replace(/ [ap]m/, ''); };
      ['ti', 'bo', 't'].forEach(k => q(k).addEventListener('input', paint)); paint();
      q('f').addEventListener('submit', () => { const t = q('t').value; $$('li', q('up')).filter(li => !$('.ok-t', li)).forEach(li => { const w = $('[data-when]', li); w.textContent = w.textContent.split(', ')[0] + ', ' + t; }); toast('Saved. ' + $('#h-' + id).textContent + ' go out at ' + t + '.'); });
      $('#sw-' + id).onchange = e => { const on = e.target.checked; q('st').textContent = on ? 'On' : 'Off'; q('off').hidden = on; q('up').classList.toggle('off', !on); };
      q('up').onclick = e => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'), skip = b.dataset.skip === 'no'; b.dataset.skip = skip ? 'yes' : 'no'; b.textContent = skip ? 'Undo skip' : 'Skip'; $('.grow', li).classList.toggle('off', skip); };
    });
    const m = location.hash.match(/^#to=(.+)/); if (m) { const n = decodeURIComponent(m[1]), op = new Option(n, n, true, true); $('#aud').prepend(op); tab('manual'); }
    drawQ(); pv();
  },

  referrals() {
    let owed = 2; $$('[data-give]').forEach(b => b.onclick = () => { b.outerHTML = `<span class="st ok-t">${ic('check')}Given</span>`; owed--; $('#owed').textContent = owed ? owed + (owed === 1 ? ' reward' : ' rewards') + ' still to give' : 'Every reward has been given'; });
    $('#rf').onsubmit = e => { e.preventDefault(); const w = $('#who'); pass(w, $('#we')); if (!w.value) return fail(w, $('#we'), 'Choose who to ask.'); $('#asked').insertAdjacentHTML('afterbegin', `<li><span class="grow">${esc(w.value)}</span><span class="small muted">Just now</span></li>`); toast('Review request sent to ' + w.value); w.value = ''; };
  },

  settings() {
    $('#s1').addEventListener('submit', () => { pass($('#sn'), $('#snh')); if (!$('#sn').value.trim()) return fail($('#sn'), $('#snh'), 'Enter the shop name.'); $('.side .name').firstChild.textContent = $('#sn').value.trim(); toast('Shop details saved'); });
    $('#logo').onchange = e => { const f = e.target.files[0]; if (f) $$('.mark').forEach(m => { m.style.backgroundImage = `url(${URL.createObjectURL(f)})`; m.textContent = ''; }); };
    $('#s3').addEventListener('submit', () => toast('Text saved in the customer app'));
    $('#s2').addEventListener('submit', () => { const a = $('#np').value, b = $('#rp').value; pass($('#rp'), $('#pe')); if (a !== b) return fail($('#rp'), $('#pe'), "The two passwords don't match."); $('#np').value = $('#rp').value = ''; toast(a ? 'Login and password saved' : 'Login saved'); });
  },
};
PAGES[document.body.dataset.page]?.();
$$('form[data-viewable]').forEach(f => { if (!f.classList.contains('vm') && !f._snap) viewForm(f); });
