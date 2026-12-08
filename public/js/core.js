/* Core utilities: escaping, icons, placeholders, tracking, forms, lightbox. Everything dynamic goes through esc(). */
window.MI = window.MI || {};
(function (M) {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  M.esc = esc;
  M.$ = (s, r) => (r || document).querySelector(s);
  M.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  M.D = {};
  M.S = () => M.D.settings || {};
  M.demo = () => M.S().demoMode === true;

  /* ---------- icons ---------- */
  const P = {
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-6 7-10 16-10 0 9-4 17-9 17z"/><path d="M4 21c3-6 6-9 11-12"/>',
    shirt: '<path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
    sparkle: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
    bank: '<path d="M3 10 12 4l9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11L21 7H6"/>',
    heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
    plane: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    factory: '<path d="M3 21V9l6 4V9l6 4V5h4v16z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    pin: '<path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    x: '<path d="M5 5l14 14M19 5 5 19"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6M11 8v6"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    left: '<path d="m15 5-7 7 7 7"/>', right: '<path d="m9 5 7 7-7 7"/>', up: '<path d="m5 15 7-7 7 7"/>', down: '<path d="m6 9 6 6 6-6"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    quote: '<path d="M7 7h4v4a4 4 0 0 1-4 4M15 7h4v4a4 4 0 0 1-4 4"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    eyeV: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-7M12 13a3 3 0 0 1 6 0v4"/>',
    youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z"/>',
    twitter: '<path d="M4 4l16 16M20 4 4 20"/>',
    whatsapp: '<path d="M3 21l1.6-5A9 9 0 1 1 8 19.5z"/><path d="M9 9c0 3 3 6 6 6l1.5-1.5-2-1-1 .8c-1-.4-2-1.3-2.4-2.4l.8-1-1-2z"/>'
  };
  M.ic = (n, cls) => `<svg class="icon ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.check}</svg>`;

  /* ---------- placeholders & photos ---------- */
  M.phSvg = (label, w = 800, h = 600) => {
    const t = M.demo() ? label : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dbe6ff"/><stop offset="1" stop-color="#b3c8f5"/></linearGradient><pattern id="p" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="#8fa9e6"/></pattern></defs><rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#p)" opacity=".55"/><g transform="translate(${w / 2 - 34} ${h / 2 - 70})" fill="none" stroke="#4a6fc4" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 22h14l6-10h28l6 10h14a6 6 0 0 1 6 6v38a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V28a6 6 0 0 1 6-6z"/><circle cx="44" cy="46" r="13"/></g>${t ? `<text x="50%" y="${h / 2 + 52}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${Math.round(w / 38)}" font-weight="700" fill="#243f8c">${esc(t)}</text><text x="50%" y="${h / 2 + 52 + Math.round(w / 24)}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${Math.round(w / 44)}" fill="#4a6fc4">Photo placeholder - upload in Admin &gt; Media</text>` : ''}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
  M.media = key => (M.D.media || {})[key] || '';
  // photo from an uploaded URL (or a placeholder when none)
  M.pic = (url, label, ratio, alt, opt) => {
    opt = opt || {};
    return `<div class="ph ${ratio || 'r-4x3'} ${opt.zoom === false ? '' : 'zoom'}"><img src="${esc(url || M.phSvg(label || 'Photo'))}" alt="${esc(alt || label || '')}" ${opt.eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" width="800" height="600"></div>`;
  };
  // photo from a named media slot (see Admin > Media)
  M.slot = (key, label, ratio, alt, opt) => M.pic(M.media(key), label, ratio, alt, opt);
  M.sampleTag = it => (it && it.sample && M.demo()) ? '<span class="sample-tag">Sample</span>' : '';
  M.ph = t => M.demo() ? `<span class="ph-text">${esc(t)}</span>` : '';
  M.fmtDate = d => { if (!d) return ''; const x = new Date(d + 'T00:00:00'); return isNaN(x) ? '' : x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
  M.paras = t => String(t || '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  M.phoneOk = v => /^\+?[\d\s\-()]{8,}$/.test(v || '');
  M.tel = v => String(v || '').replace(/[^\d+]/g, '');
  M.wa = () => {
    const n = String(M.S().whatsapp || '').replace(/\D/g, '');
    return n.length >= 10 ? `https://wa.me/${n}?text=${encodeURIComponent(M.S().whatsappMessage || '')}` : '/contact';
  };
  M.ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/); return m ? m[1] : ''; };
  M.vimeoId = u => { const m = String(u || '').match(/vimeo\.com\/(?:video\/)?(\d+)/); return m ? m[1] : ''; };
  M.q = () => new URLSearchParams(location.search);
  M.uniq = arr => [...new Set(arr.filter(Boolean))];

  /* ---------- tracking (first-party counters + GA4 / Meta Pixel when configured) ---------- */
  M.track = (ev) => {
    try {
      fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: ev, path: location.pathname }), keepalive: true }).catch(() => {});
      if (window.gtag) window.gtag('event', ev);
      if (window.fbq && /submit/.test(ev)) window.fbq('track', 'Lead');
    } catch (e) { /* analytics must never break the site */ }
  };
  M.toast = msg => {
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  };

  /* ---------- forms ---------- */
  M.STATES = ['Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry', 'Andaman & Nicobar Islands', 'Dadra & Nagar Haveli and Daman & Diu', 'Lakshadweep'];
  M.QUALS = ['Below 8th', '8th Pass', '10th Pass', '12th Pass', 'ITI / Diploma', 'Graduate', 'Post Graduate', 'Other'];

  function fieldHtml(f, id) {
    const req = f.req ? ' required' : '', fid = `${id}-${f.k}`, v = f.value != null ? f.value : '';
    let input;
    if (f.type === 'select') {
      input = `<select id="${fid}" name="${f.k}"${req}><option value="">${esc(f.ph || 'Select')}</option>${(f.opts || []).map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    } else if (f.type === 'textarea') {
      input = `<textarea id="${fid}" name="${f.k}" maxlength="${f.max || 1500}"${req} placeholder="${esc(f.ph || '')}">${esc(v)}</textarea>`;
    } else if (f.type === 'file') {
      input = `<div class="upload"><input id="${fid}" type="file" name="${f.k}" accept="${esc(f.accept || '')}"${req}><small>${esc(f.help || '')}</small></div>`;
    } else if (f.type === 'check') {
      return `<div class="full"><label class="check"><input type="checkbox" name="${f.k}"${req}><span>${f.html || esc(f.label)}</span></label><div class="err" data-for="${f.k}"></div></div>`;
    } else {
      const ac = { name: 'name', fullName: 'name', mobile: 'tel', email: 'email' }[f.k] || 'off';
      input = `<input id="${fid}" type="${f.type || 'text'}" name="${f.k}" value="${esc(v)}" maxlength="${f.max || 150}"${req} placeholder="${esc(f.ph || '')}" autocomplete="${ac}"${f.type === 'tel' ? ' inputmode="numeric" pattern="[0-9+ ]{10,15}" title="Enter a 10-digit mobile number"' : ''}>`;
    }
    return `<div class="${f.full ? 'full' : ''}"><label for="${fid}">${esc(f.label)}${f.req ? ' *' : ''}</label>${input}<div class="err" data-for="${f.k}"></div></div>`;
  }
  M.form = (id, endpoint, fields, o) => {
    o = o || {};
    return `<form class="form" id="${id}" data-endpoint="${endpoint}" data-event="${o.event || ''}" data-ok="${esc(o.ok || 'Thank you. Our career counselor will contact you shortly.')}" data-multipart="${o.multipart ? 1 : 0}" novalidate>
      ${fields.map(f => fieldHtml(f, id)).join('')}
      <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="full captcha"><span>Security check:</span><b data-q>…</b><input type="text" name="captchaAnswer" inputmode="numeric" placeholder="Answer" required aria-label="Security answer"><input type="hidden" name="captchaToken"><button type="button" class="btn btn-ghost btn-sm" data-refresh aria-label="New question">↻</button></div>
      <div class="full"><button class="btn btn-primary btn-lg" type="submit">${esc(o.button || 'Submit Enquiry')}</button></div>
      <div class="full" data-msg role="status" aria-live="polite"></div>
    </form>`;
  };
  async function loadCaptcha(form) {
    try {
      const r = await (await fetch('/api/captcha', { cache: 'no-store' })).json();
      M.$('[data-q]', form).textContent = r.q + ' = ?';
      form.elements.captchaToken.value = r.token; form.elements.captchaAnswer.value = '';
    } catch (e) { M.$('[data-q]', form).textContent = 'Unavailable'; }
  }
  M.bindForms = root => {
    M.$$('form[data-endpoint]', root).forEach(form => {
      if (form.dataset.bound) return; form.dataset.bound = 1;
      loadCaptcha(form);
      M.$('[data-refresh]', form).addEventListener('click', () => loadCaptcha(form));
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const msg = M.$('[data-msg]', form), btn = M.$('button[type=submit]', form);
        M.$$('.err', form).forEach(x => x.textContent = ''); M.$$('.bad', form).forEach(x => x.classList.remove('bad'));
        if (!form.checkValidity()) { form.reportValidity(); return; }
        btn.disabled = true; msg.innerHTML = '';
        try {
          const fd = new FormData(form);
          let opts;
          if (form.dataset.multipart === '1') opts = { method: 'POST', body: fd };
          else {
            const o = {}; fd.forEach((v, k) => { o[k] = v; });
            M.$$('input[type=checkbox]', form).forEach(c => { o[c.name] = c.checked; });
            opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) };
          }
          const res = await fetch(form.dataset.endpoint, opts), j = await res.json().catch(() => ({}));
          if (res.ok && j.ok) {
            if (form.dataset.event) M.track(form.dataset.event);
            form.innerHTML = `<div class="full form-msg ok" role="status">${esc(form.dataset.ok)}${j.ref ? `<br>Your reference number: <b>${esc(j.ref)}</b>` : ''}</div>`;
            form.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
          }
          Object.entries(j.fields || {}).forEach(([k, m]) => {
            const el = M.$(`[data-for="${k}"]`, form); if (el) el.textContent = m;
            const inp = form.elements[k]; if (inp && inp.classList) inp.classList.add('bad');
          });
          msg.innerHTML = `<div class="form-msg no">${esc(j.error || 'Could not submit. Please try again.')}</div>`;
          loadCaptcha(form);
        } catch (err) {
          msg.innerHTML = '<div class="form-msg no">Network error. Please check your connection and try again.</div>';
        } finally { btn.disabled = false; }
      });
    });
  };

  /* ---------- lightbox (zoom, fullscreen, keyboard, swipe) ---------- */
  const LB = { items: [], i: 0 };
  M.lightbox = {
    open(items, i) { LB.items = items; LB.i = i; draw(); const el = M.$('#lightbox'); el.classList.add('open'); document.body.style.overflow = 'hidden'; M.$('.lb-close', el).focus(); },
    close() { const el = M.$('#lightbox'); el.classList.remove('open'); document.body.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen(); },
    step(d) { LB.i = (LB.i + d + LB.items.length) % LB.items.length; draw(); },
    zoom() { const im = M.$('#lightbox .lb-stage img'); if (im) im.classList.toggle('zoomed'); }
  };
  function draw() {
    const it = LB.items[LB.i], el = M.$('#lightbox');
    M.$('.lb-stage img', el).className = '';
    M.$('.lb-stage img', el).src = it.src; M.$('.lb-stage img', el).alt = it.alt || it.cap || '';
    M.$('.lb-cap', el).innerHTML = `<b>${esc(it.cap || '')}</b><span>${[M.fmtDate(it.date), it.loc].filter(Boolean).map(esc).join(' · ')}${LB.items.length > 1 ? ` · ${LB.i + 1} / ${LB.items.length}` : ''}</span>`;
  }
  M.lightboxHtml = () => `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer">
    <div class="lb-bar"><span></span><div style="display:flex;gap:8px"><button class="lb-btn" data-lb="zoom" aria-label="Zoom">${M.ic('zoom')}</button><button class="lb-btn" data-lb="full" aria-label="Full screen">${M.ic('expand')}</button><button class="lb-btn lb-close" data-lb="close" aria-label="Close">${M.ic('x')}</button></div></div>
    <div class="lb-stage"><button class="lb-btn lb-nav prev" data-lb="prev" aria-label="Previous">${M.ic('left')}</button><img alt="" src="data:,"><button class="lb-btn lb-nav next" data-lb="next" aria-label="Next">${M.ic('right')}</button></div>
    <div class="lb-cap"></div></div>
    <div class="pdf-view" id="docview" role="dialog" aria-modal="true" aria-label="Document viewer"><div class="lb-bar"><b id="docview-title" style="color:#fff"></b><button class="lb-btn" data-doc="close" aria-label="Close">${M.ic('x')}</button></div><div id="docview-body" style="flex:1;display:flex;min-height:0"></div></div>`;
  M.viewDoc = (url, title) => {
    const isPdf = /\.pdf$/i.test(url);
    M.$('#docview-title').textContent = title || '';
    M.$('#docview-body').innerHTML = isPdf ? `<iframe src="${esc(url)}" title="${esc(title || 'Document')}" style="flex:1;border:0;background:#fff;border-radius:10px"></iframe>` : `<img src="${esc(url)}" alt="${esc(title || 'Document')}" style="flex:1;min-width:0;object-fit:contain;background:#fff;border-radius:10px">`;
    M.$('#docview').classList.add('open'); document.body.style.overflow = 'hidden';
  };
  document.addEventListener('keydown', e => {
    const lb = M.$('#lightbox'), dv = M.$('#docview');
    if (lb && lb.classList.contains('open')) { if (e.key === 'Escape') M.lightbox.close(); if (e.key === 'ArrowRight') M.lightbox.step(1); if (e.key === 'ArrowLeft') M.lightbox.step(-1); }
    if (dv && dv.classList.contains('open') && e.key === 'Escape') { dv.classList.remove('open'); document.body.style.overflow = ''; M.$('#docview-body').innerHTML = ''; }
  });
  let tx = 0;
  document.addEventListener('touchstart', e => { tx = e.changedTouches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => {
    const lb = M.$('#lightbox'); if (!lb || !lb.classList.contains('open')) return;
    const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 60) M.lightbox.step(dx < 0 ? 1 : -1);
  }, { passive: true });
})(window.MI);
