(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const root = $('#root');
  let ME = null, SCHEMA = null, view = 'dashboard';

  function toast(m, bad) { const d = document.createElement('div'); d.textContent = m; if (bad) d.className = 'bad'; $('#toast').appendChild(d); setTimeout(() => d.remove(), 3200); }
  async function api(path, opt) {
    opt = opt || {};
    const o = { method: opt.method || 'GET', headers: { 'X-Requested-With': 'fetch' }, credentials: 'same-origin' };
    if (opt.body instanceof FormData) o.body = opt.body;
    else if (opt.body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(opt.body); }
    const r = await fetch('/api/admin' + path, o);
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && path !== '/login') { ME = null; loginView(); throw new Error('signed out'); }
    if (!r.ok) { const e = new Error(j.error || 'Request failed'); e.fields = j.fields; throw e; }
    return j;
  }

  /* ---------- login ---------- */
  function loginView(msg) {
    root.innerHTML = `<div class="login"><div class="box"><img src="/img/logo.png" alt="Mascot"><h1>Admin Sign In</h1><p class="help" style="margin-bottom:14px">Authorised staff only.</p>
      <form id="lf"><div><label for="e">Email</label><input id="e" type="email" autocomplete="username" required></div><div><label for="p">Password</label><input id="p" type="password" autocomplete="current-password" required></div>
      <div class="err" id="le">${esc(msg || '')}</div><button class="btn" type="submit">Sign in</button></form></div></div>`;
    $('#lf').addEventListener('submit', async e => {
      e.preventDefault();
      try { await api('/login', { method: 'POST', body: { email: $('#e').value, password: $('#p').value } }); await boot(); }
      catch (er) { $('#le').textContent = er.message; }
    });
  }

  /* ---------- shell ---------- */
  const SECTIONS = [['Website content', ['sectors', 'courses', 'centers', 'govProjects', 'partners', 'gallery', 'videos', 'news', 'activities', 'testimonials', 'stories', 'certificates', 'jobs', 'timeline', 'stats']], ['Submissions', ['enquiries', 'registrations', 'applications']]];
  async function boot() {
    try { ME = (await api('/me')).user; SCHEMA = await api('/schema'); } catch (e) { return loginView(); }
    shell(); go(view);
  }
  function shell() {
    const c = SCHEMA.collections, canEdit = ['superadmin', 'editor'].includes(ME.role);
    root.innerHTML = `<div class="app"><aside class="side" id="side"><a class="logo" href="/" target="_blank" rel="noopener"><img src="/img/logo.png" alt="Mascot"></a>
      <a class="nav" data-v="dashboard">Dashboard</a>
      ${SECTIONS.map(([g, ks]) => { const k = ks.filter(x => c[x]); return k.length ? `<div class="grp">${g}</div>${k.map(x => `<a class="nav" data-v="col:${x}">${esc(c[x].label)}</a>`).join('')}` : ''; }).join('')}
      <div class="grp">Site</div>${canEdit ? '<a class="nav" data-v="settings">Site Settings</a><a class="nav" data-v="media">Image Library</a>' : ''}
      ${ME.role === 'superadmin' ? '<a class="nav" data-v="users">Users & Roles</a><a class="nav" data-v="backup">Backup</a>' : ''}<a class="nav" data-v="account">My Account</a></aside>
      <div class="main"><div class="top"><div><button class="btn sec sm menu-btn" id="mb">☰ Menu</button> <span class="who">${esc(ME.name || ME.email)} · <span class="tag">${esc(ME.role)}</span></span></div><div><a class="btn sec sm" href="/" target="_blank" rel="noopener">View site</a> <button class="btn sec sm" id="lo">Sign out</button></div></div><div class="content" id="c"></div></div></div>`;
    $('#side').addEventListener('click', e => { const a = e.target.closest('[data-v]'); if (a) { go(a.dataset.v); $('#side').classList.remove('open'); } });
    $('#mb').addEventListener('click', () => $('#side').classList.toggle('open'));
    $('#lo').addEventListener('click', async () => { await api('/logout', { method: 'POST' }).catch(() => {}); ME = null; loginView(); });
  }
  function go(v) {
    view = v; $$('.side .nav').forEach(a => a.classList.toggle('on', a.dataset.v === v));
    const c = $('#c'); c.innerHTML = '<p>Loading…</p>';
    const [k, a] = v.split(':');
    ({ dashboard, settings, media, users, backup, account, col: () => collection(a) }[k] || dashboard)().catch(e => { if (e.message !== 'signed out') c.innerHTML = `<div class="note">${esc(e.message)}</div>`; });
  }

  /* ---------- dashboard ---------- */
  async function dashboard() {
    const d = await api('/dashboard'), max = Math.max(1, ...d.days.map(x => x.views));
    $('#c').innerHTML = `<h1>Dashboard</h1>
      ${d.demoMode ? '<div class="note"><b>Setup / Preview mode is ON.</b> Sample content and bracketed placeholders are visible on the public site. Fill in your real details, then turn it off under <b>Site Settings › General</b> before launch.</div>' : ''}
      <div class="cards">${Object.entries(d.counts).map(([k, v]) => `<div class="kpi" style="cursor:pointer" data-go="col:${k}"><b>${v.total}</b><span>${esc(v.label)}${v.fresh ? ` <span class="badge">${v.fresh} new</span>` : ''}</span></div>`).join('')}</div>
      <div class="two"><div class="panel"><h2>Page views – last 14 days <span class="tag">${d.total30} total</span></h2><div class="bars">${d.days.map(x => `<div style="height:${Math.round(x.views / max * 100)}%" title="${x.day}: ${x.views}"><small>${x.day.slice(8)}</small></div>`).join('')}</div><div style="height:18px"></div>
        <h3 style="margin-top:14px">Top pages</h3><table>${d.topPages.map(([p, n]) => `<tr><td>${esc(p)}</td><td style="text-align:right">${n}</td></tr>`).join('') || '<tr><td>No visits recorded yet</td></tr>'}</table></div>
      <div class="panel"><h2>Conversions (30 days)</h2><table>${Object.entries(d.conversions).map(([k, v]) => `<tr><td>${k}</td><td style="text-align:right"><b>${v}</b></td></tr>`).join('')}</table>
        ${d.topCourses && d.topCourses.length ? `<h3 style="margin-top:16px">Most enquired courses</h3><table>${d.topCourses.map(([k, v]) => `<tr><td>${esc(k)}</td><td style="text-align:right">${v}</td></tr>`).join('')}</table>` : ''}</div></div>
      ${d.recent ? `<div class="panel"><h2>Recent enquiries</h2><table>${d.recent.map(r => `<tr><td>${esc(new Date(r.createdAt).toLocaleString())}</td><td>${esc(r.name)}</td><td>${esc(r.type)}</td><td>${esc(r.course || '')}</td><td><span class="tag">${esc(r.status)}</span></td></tr>`).join('') || '<tr><td>None yet</td></tr>'}</table></div>` : ''}`;
    $$('[data-go]').forEach(k => k.addEventListener('click', () => go(k.dataset.go)));
  }

  /* ---------- field widgets ---------- */
  function refOpts(f, data) { return f.opts === 'ref:sectors' ? (data.sectorNames || []) : f.opts; }
  function fieldHtml(f, v, data) {
    const id = 'f_' + f.k, h = f.help ? `<div class="help">${esc(f.help)}</div>` : '', lab = `<label for="${id}">${esc(f.label)}${f.req ? ' *' : ''}</label>`, E = `<div class="err" data-e="${f.k}"></div>`;
    const full = ['area', 'list', 'images', 'file', 'image'].includes(f.t) || f.t === 'bool' ? 'full' : '';
    let w;
    switch (f.t) {
      case 'area': w = `<textarea id="${id}" name="${f.k}" maxlength="${f.max || 5000}" ${f.req ? 'required' : ''}>${esc(v || '')}</textarea>`; break;
      case 'list': w = `<textarea id="${id}" name="${f.k}">${esc((v || []).join('\n'))}</textarea>`; break;
      case 'images': w = `<textarea id="${id}" name="${f.k}">${esc((v || []).join('\n'))}</textarea><div style="margin-top:6px"><input type="file" data-up="${id}" data-multi="1" accept="image/*"></div>`; break;
      case 'select': { const o = refOpts(f, data) || []; w = `<select id="${id}" name="${f.k}"><option value="">—</option>${o.map(x => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`; break; }
      case 'bool': return `<div class="full"><label class="chk"><input type="checkbox" id="${id}" name="${f.k}" ${v ? 'checked' : ''}><span>${esc(f.label)}</span></label>${E}</div>`;
      case 'number': w = `<input id="${id}" name="${f.k}" type="number" min="0" value="${esc(v == null ? 0 : v)}">`; break;
      case 'date': w = `<input id="${id}" name="${f.k}" type="date" value="${esc(v || '')}">`; break;
      case 'image': case 'file': w = `<div class="imgfield">${f.t === 'image' ? `<img class="thumb" id="${id}_p" src="${esc(v || '')}" alt="" ${v ? '' : 'hidden'}>` : `<a id="${id}_p" href="${esc(v || '#')}" target="_blank" rel="noopener" ${v ? '' : 'hidden'}>View current file</a>`}
        <input type="hidden" id="${id}" name="${f.k}" value="${esc(v || '')}"><input type="file" data-up="${id}" data-kind="${f.t}" accept="${f.t === 'image' ? 'image/*' : '.pdf,image/*,video/mp4,video/webm'}"><button type="button" class="btn bad sm" data-clear="${id}">Remove</button></div>`; break;
      default: w = `<input id="${id}" name="${f.k}" type="${f.t === 'email' ? 'email' : f.t === 'url' ? 'url' : 'text'}" maxlength="${f.max || 200}" value="${esc(v || '')}" ${f.req ? 'required' : ''}>`;
    }
    return `<div class="${full}">${lab}${w}${h}${E}</div>`;
  }
  function bindUploads(scope) {
    $$('[data-up]', scope).forEach(inp => inp.addEventListener('change', async () => {
      if (!inp.files[0]) return; const fd = new FormData(); fd.append('file', inp.files[0]);
      try {
        const { url } = await api('/upload?accept=' + (inp.dataset.kind === 'image' || inp.dataset.multi ? 'image' : 'any'), { method: 'POST', body: fd });
        const t = $('#' + inp.dataset.up, scope);
        if (inp.dataset.multi) t.value = (t.value ? t.value + '\n' : '') + url; else { t.value = url; const p = $('#' + inp.dataset.up + '_p', scope); if (p) { p.hidden = false; if (p.tagName === 'IMG') p.src = url; else p.href = url; } }
        toast('Uploaded');
      } catch (e) { toast(e.message, true); }
      inp.value = '';
    }));
    $$('[data-clear]', scope).forEach(b => b.addEventListener('click', () => { $('#' + b.dataset.clear, scope).value = ''; const p = $('#' + b.dataset.clear + '_p', scope); if (p) p.hidden = true; }));
  }
  function readForm(form, fields) {
    const o = {};
    fields.forEach(f => { const el = form.elements[f.k]; if (!el) return; o[f.k] = f.t === 'bool' ? el.checked : f.t === 'number' ? Number(el.value) : el.value; });
    return o;
  }
  function showErrors(form, e) { $$('.err', form).forEach(x => x.textContent = ''); Object.entries(e.fields || {}).forEach(([k, m]) => { const el = $(`[data-e="${k}"]`, form); if (el) el.textContent = m; }); toast(e.message, true); }

  /* ---------- collections ---------- */
  async function collection(key) {
    const def = SCHEMA.collections[key]; if (!def) throw new Error('No access');
    const rows = await api('/col/' + key), isSub = def.kind === 'submission', canW = SCHEMA.canWrite[key];
    const data = { sectorNames: key === 'courses' ? (await api('/col/sectors')).map(s => s.name) : [] };
    const fmt = (c, r) => { let v = r[c]; if (c === 'createdAt') return esc(new Date(v).toLocaleString()); if (v === true) return '<span class="tag g">Yes</span>'; if (v === false) return '<span class="tag">No</span>'; if (c === 'published') return v === false ? '<span class="tag r">Hidden</span>' : '<span class="tag g">Live</span>'; if (c === 'status') return `<span class="tag ${v === 'New' ? 'o' : ''}">${esc(v)}</span>`; return esc(Array.isArray(v) ? v.join(', ') : v == null ? '' : v); };
    const label = c => c === 'createdAt' ? 'Received' : c === 'published' ? 'Visible' : ((def.fields.find(f => f.k === c) || {}).label || c);
    const draw = term => {
      const vis = rows.filter(r => !term || JSON.stringify(r).toLowerCase().includes(term));
      $('#tb').innerHTML = vis.map(r => `<tr>${def.cols.map(c => `<td>${fmt(c, r)}</td>`).join('')}<td style="white-space:nowrap"><button class="btn sec sm" data-edit="${r.id}">${isSub ? 'Open' : 'Edit'}</button> ${(!isSub || ME.role === 'superadmin') && canW !== false && (isSub || canW) ? `<button class="btn bad sm" data-del="${r.id}">Delete</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="${def.cols.length + 1}">Nothing here yet.</td></tr>`;
    };
    $('#c').innerHTML = `<h1>${esc(def.label)}</h1>${key === 'govProjects' || key === 'partners' ? '<div class="note">Nothing appears on the public site until the item is <b>verified</b> and has its supporting document uploaded. Partner logos additionally need written permission.</div>' : ''}${key === 'testimonials' || key === 'stories' ? '<div class="note">Publish only with the candidate\'s written consent – tick the consent box once you have it.</div>' : ''}
      <div class="toolbar"><input id="q" type="search" placeholder="Search…">${!isSub && canW ? '<button class="btn" id="new">+ Add new</button>' : ''}<a class="btn sec" href="/api/admin/export/${key}">Export CSV / Excel</a></div>
      <div class="tbl"><table><thead><tr>${def.cols.map(c => `<th>${esc(label(c))}</th>`).join('')}<th></th></tr></thead><tbody id="tb"></tbody></table></div>`;
    draw('');
    $('#q').addEventListener('input', e => draw(e.target.value.toLowerCase()));
    const open = rec => editor(key, def, rec, data, isSub, () => go('col:' + key));
    if ($('#new')) $('#new').addEventListener('click', () => open(null));
    $('#tb').addEventListener('click', async e => {
      const ed = e.target.closest('[data-edit]'), dl = e.target.closest('[data-del]');
      if (ed) open(rows.find(r => r.id === ed.dataset.edit));
      if (dl && confirm('Delete this record permanently?')) { try { await api(`/col/${key}/${dl.dataset.del}`, { method: 'DELETE' }); toast('Deleted'); go('col:' + key); } catch (er) { toast(er.message, true); } }
    });
  }
  function editor(key, def, rec, data, isSub, done) {
    const m = document.createElement('div'); m.className = 'modal';
    const fields = isSub ? def.fields : def.fields.concat([{ k: 'order', t: 'number', label: 'Display order (1 = first)' }, { k: 'published', t: 'bool', label: 'Visible on website' }]);
    const r = rec || { published: true, order: 0 };
    m.innerHTML = `<div class="box"><h2>${rec ? 'Edit' : 'Add'} – ${esc(def.label)}</h2><form id="ef"><div class="grid">${fields.map(f => {
      const ro = isSub && !def.editable.includes(f.k);
      if (ro) return `<div class="${f.t === 'area' ? 'full' : ''}"><label>${esc(f.label)}</label><div style="padding:8px 0;white-space:pre-wrap;word-break:break-word">${key === 'applications' && f.k === 'resume' && r.resume ? `<a href="/api/admin/resume/${r.id}">Download resume</a>` : esc(r[f.k] || '—')}</div></div>`;
      return fieldHtml(f, r[f.k], data);
    }).join('')}</div><div class="foot"><button type="button" class="btn sec" id="cx">Cancel</button><button class="btn" type="submit">Save</button></div></form></div>`;
    document.body.appendChild(m); bindUploads(m);
    $('#cx', m).addEventListener('click', () => m.remove());
    $('#ef', m).addEventListener('submit', async e => {
      e.preventDefault();
      try {
        const body = readForm(e.target, fields.filter(f => !isSub || def.editable.includes(f.k)));
        await api(rec ? `/col/${key}/${rec.id}` : `/col/${key}`, { method: rec ? 'PUT' : 'POST', body });
        toast('Saved'); m.remove(); done();
      } catch (er) { if (er.message !== 'signed out') showErrors(e.target, er); }
    });
  }

  /* ---------- settings ---------- */
  async function settings() {
    const s = await api('/settings'); let tab = 0;
    const draw = () => {
      $('#c').innerHTML = `<h1>Site Settings</h1><div class="tabs">${SCHEMA.settings.map((g, i) => `<button class="${i === tab ? 'on' : ''}" data-t="${i}">${esc(g.group)}</button>`).join('')}</div>
        <form class="panel" id="sf"><div class="grid">${SCHEMA.settings[tab].fields.map(f => fieldHtml(f, s[f.k], {})).join('')}</div><div style="margin-top:16px"><button class="btn" type="submit">Save changes</button></div></form>`;
      $$('.tabs button').forEach(b => b.addEventListener('click', () => { Object.assign(s, readForm($('#sf'), SCHEMA.settings[tab].fields)); tab = +b.dataset.t; draw(); }));
      $('#sf').addEventListener('submit', async e => {
        e.preventDefault(); Object.assign(s, readForm(e.target, SCHEMA.settings[tab].fields));
        try { Object.assign(s, await api('/settings', { method: 'PUT', body: s })); toast('Settings saved'); } catch (er) { showErrors(e.target, er); }
      });
    };
    draw();
  }

  /* ---------- image library ---------- */
  async function media() {
    const m = await api('/media');
    $('#c').innerHTML = `<h1>Image Library</h1><p class="help">Upload your real photographs here. Until then the website shows placeholders. Images are resized and optimised automatically.</p>
      ${SCHEMA.slots.map(g => `<h2 style="margin-top:22px">${esc(g.group)}</h2><div class="slots">${g.items.map(([k, l]) => `<div class="slot">${m[k] ? `<img src="${esc(m[k])}" alt="${esc(l)}">` : '<div class="empty">No photo yet</div>'}<b>${esc(l)}</b><input type="file" accept="image/*" data-slot="${k}">${m[k] ? `<button class="btn bad sm" data-rm="${k}" style="margin-top:6px">Remove</button>` : ''}</div>`).join('')}</div>`).join('')}`;
    $$('[data-slot]').forEach(i => i.addEventListener('change', async () => {
      const fd = new FormData(); fd.append('file', i.files[0]);
      try { await api('/media/' + i.dataset.slot, { method: 'POST', body: fd }); toast('Photo updated'); media(); } catch (e) { toast(e.message, true); }
    }));
    $$('[data-rm]').forEach(b => b.addEventListener('click', async () => { await api('/media/' + b.dataset.rm, { method: 'DELETE' }); media(); }));
  }

  /* ---------- users, backup, account ---------- */
  async function users() {
    const u = await api('/users');
    $('#c').innerHTML = `<h1>Users & Roles</h1><div class="note"><b>superadmin</b> – everything · <b>editor</b> – website content &amp; uploads · <b>counselor</b> – enquiries, registrations, applications · <b>viewer</b> – read-only.</div>
      <div class="tbl"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>${u.map(x => `<tr><td>${esc(x.name)}</td><td>${esc(x.email)}</td><td><select data-role="${x.id}">${SCHEMA.roles.map(r => `<option${r === x.role ? ' selected' : ''}>${r}</option>`).join('')}</select></td><td>${x.active ? '<span class="tag g">Active</span>' : '<span class="tag r">Disabled</span>'}</td><td style="white-space:nowrap"><button class="btn sec sm" data-act="${x.id}" data-on="${x.active}">${x.active ? 'Disable' : 'Enable'}</button> <button class="btn sec sm" data-pw="${x.id}">Reset password</button> ${x.id !== ME.id ? `<button class="btn bad sm" data-rm="${x.id}">Delete</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
      <form class="panel" id="nu" style="margin-top:18px"><h2>Add user</h2><div class="grid"><div><label>Name</label><input name="name" required></div><div><label>Email</label><input name="email" type="email" required></div><div><label>Role</label><select name="role">${SCHEMA.roles.map(r => `<option>${r}</option>`).join('')}</select></div><div><label>Password</label><input name="password" type="text" minlength="10" required><div class="help">10+ characters with upper-case, lower-case and a number.</div></div></div><button class="btn" style="margin-top:14px">Create user</button></form>`;
    const act = async (fn) => { try { await fn(); users(); } catch (e) { toast(e.message, true); } };
    $$('[data-role]').forEach(s => s.addEventListener('change', () => act(() => api('/users/' + s.dataset.role, { method: 'PUT', body: { role: s.value } }))));
    $$('[data-act]').forEach(b => b.addEventListener('click', () => act(() => api('/users/' + b.dataset.act, { method: 'PUT', body: { active: b.dataset.on !== 'true' } }))));
    $$('[data-pw]').forEach(b => b.addEventListener('click', () => { const p = prompt('New password (10+ chars, upper, lower, number):'); if (p) act(() => api('/users/' + b.dataset.pw, { method: 'PUT', body: { password: p } })); }));
    $$('[data-rm]').forEach(b => b.addEventListener('click', () => confirm('Delete this user?') && act(() => api('/users/' + b.dataset.rm, { method: 'DELETE' }))));
    $('#nu').addEventListener('submit', e => { e.preventDefault(); const o = {}; new FormData(e.target).forEach((v, k) => o[k] = v); act(() => api('/users', { method: 'POST', body: o })); });
  }
  async function backup() {
    $('#c').innerHTML = `<h1>Backup</h1><div class="panel"><p>Download a full copy of all website data (content, submissions – personal fields stay encrypted – settings, users). The server also keeps automatic daily backups of the last 14 days in <code>data/backups</code>. Uploaded photos live in the <code>uploads</code> folder and resumes in <code>private/resumes</code>; include those folders in your server backups.</p><a class="btn" href="/api/admin/backup">Download data backup</a></div>`;
  }
  async function account() {
    $('#c').innerHTML = `<h1>My Account</h1><form class="panel" id="pf" style="max-width:480px"><h2>Change password</h2><div style="display:grid;gap:12px"><div><label>Current password</label><input type="password" name="current" autocomplete="current-password" required></div><div><label>New password</label><input type="password" name="password" autocomplete="new-password" minlength="10" required><div class="help">10+ characters with upper-case, lower-case and a number.</div></div></div><button class="btn" style="margin-top:14px">Update password</button></form>`;
    $('#pf').addEventListener('submit', async e => { e.preventDefault(); const o = {}; new FormData(e.target).forEach((v, k) => o[k] = v); try { await api('/me/password', { method: 'POST', body: o }); toast('Password updated'); e.target.reset(); } catch (er) { toast(er.message, true); } });
  }

  boot();
})();
