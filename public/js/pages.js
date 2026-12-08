/* Layout, router and pages. */
(function (M) {
  'use strict';
  const { esc, ic, $, $$ } = M, sec = M.sec, head = M.head, btn = M.btn;
  const D = () => M.D, S = () => M.D.settings || {};
  const arrow = ic('arrow');
  const ORG = 'Mascot Institute';

  /* ---------- navigation ---------- */
  const NAV = [['Home', '/'], ['About Us', '/about'], ['Our Programs', '/programs'], ['Skill Development', '/skill-development'], ['Government Projects', '/government-projects'], ['Corporate/CSR', '/corporate-csr'], ['Training Centers', '/training-centers'], ['Courses', '/courses'], ['Placement', '/placement'], ['Contact Us', '/contact']];
  const MORE = [['Achievements', '/achievements'], ['Activities', '/activities'], ['Gallery', '/gallery'], ['News & Events', '/news'], ['Careers', '/careers']];
  const cleanPath = () => location.pathname.replace(/\/+$/, '') || '/';
  const isActive = h => { const p = cleanPath(); return h === '/' ? p === '/' : (p === h || p.startsWith(h + '/')); };

  function layout() {
    const s = S();
    const phone = M.phoneOk(s.phone) ? `<a href="tel:${esc(M.tel(s.phone))}" data-track="call_click">${ic('phone')} ${esc(s.phone)}</a>` : (M.demo() ? `<span>${ic('phone')} ${M.ph('[INSERT OFFICIAL CONTACT NUMBER]')}</span>` : '');
    const mail = s.email ? `<a href="mailto:${esc(s.email)}">${ic('mail')} ${esc(s.email)}</a>` : '';
    return `
    <div class="topbar"><div class="container"><div class="inline hide-sm">${phone}${mail}<span>${ic('pin')} Varanasi, Uttar Pradesh</span></div><div class="inline"><span class="tagline-top" style="font-weight:600;color:#fff">${esc(s.tagline)}</span><div class="socials">${sec.socials()}</div></div></div></div>
    <header class="header" id="header"><div class="container head-top">
      <a class="brand" href="/" aria-label="${esc(s.siteName)} – Home"><img src="${esc(M.media('logo') || '/img/logo.png')}" alt="Mascot logo" width="125" height="54"><span class="brand-text">Mascot Institute of <b>Information &amp; Technology</b> Society</span></a>
      <div class="head-cta"><button class="btn btn-ghost btn-sm keep" data-toggle="search" aria-label="Search" style="min-width:44px;padding:8px 12px">${ic('search')}</button>
        <a class="btn btn-primary btn-sm keep" href="/enquiry" data-track="cta_click">ENQUIRE NOW</a><a class="btn btn-blue btn-sm" href="/register" data-track="cta_click">JOIN A COURSE</a><a class="btn btn-ghost btn-sm" href="/partner" data-track="cta_click">PARTNER WITH US</a>
        <button class="burger" data-toggle="drawer" aria-label="Open menu" aria-expanded="false">${ic('menu')}</button></div></div>
      <div class="nav-row"><nav class="container nav" aria-label="Main">${NAV.map(([l, h]) => `<a href="${h}" class="${isActive(h) ? 'active' : ''}">${l}</a>`).join('')}
        <div class="dd"><button class="dd-btn" aria-haspopup="true" aria-expanded="false">More ${ic('down')}</button><div class="dd-menu">${MORE.map(([l, h]) => `<a href="${h}" class="${isActive(h) ? 'active' : ''}">${l}</a>`).join('')}</div></div></nav></div></header>
    <main id="main" tabindex="-1"></main>
    ${sec.footer()}
    <a class="wa-float" href="${esc(M.wa())}" ${M.wa().startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''} aria-label="Chat on WhatsApp" data-track="whatsapp_click">${ic('whatsapp')}</a>
    <button class="to-top" aria-label="Back to top" data-top>${ic('up')}</button>
    <div class="drawer" id="drawer"><div class="scrim" data-toggle="drawer"></div><div class="panel"><div class="drawer-head"><img src="${esc(M.media('logo') || '/img/logo.png')}" alt="Mascot logo" height="40" style="height:40px;width:auto"><button class="lb-btn" style="background:var(--grey);color:var(--navy)" data-toggle="drawer" aria-label="Close menu">${ic('x')}</button></div>
      <div class="stack"><button class="btn btn-ghost btn-block" data-toggle="search">${ic('search')} Search</button><a class="btn btn-primary btn-block" href="/enquiry">ENQUIRE NOW</a><a class="btn btn-blue btn-block" href="/register">JOIN A COURSE</a><a class="btn btn-ghost btn-block" href="/partner">PARTNER WITH US</a></div>
      ${NAV.concat(MORE).map(([l, h]) => `<a class="m ${isActive(h) ? 'active' : ''}" href="${h}">${l}${arrow}</a>`).join('')}<div class="socials" style="margin-top:20px;color:var(--navy)">${sec.socials(true)}</div></div></div>
    <div class="search-pop" id="search"><div class="search-box"><div style="display:flex;gap:10px"><input type="search" id="search-in" placeholder="Search courses, sectors, centers, news…" aria-label="Search the site"><button class="btn btn-ghost" data-toggle="search" aria-label="Close search">${ic('x')}</button></div><div class="search-res" id="search-res"></div></div></div>
    ${M.lightboxHtml()}`;
  }

  /* ---------- page helpers ---------- */
  const hero = (title, lead, crumb) => `<section class="page-hero"><div class="container"><div class="crumbs"><a href="/">Home</a> › ${esc(crumb || title)}</div><h1>${esc(title)}</h1>${lead ? `<p>${esc(lead)}</p>` : ''}</div></section>`;
  const maybe = (list, html) => (list.length || M.demo()) ? html : '';
  const wrap = inner => `<section class="section"><div class="container">${inner}</div></section>`;
  const page = (title, desc, html, after) => ({ title, desc, html, after });
  const processSteps = () => `<section class="section"><div class="container">${head('How It Works', 'From Counselling to Career', 'A simple, supportive path for every learner.')}<div class="grid g4">${[['Counselling', 'Understand your goals and choose the right course.', 'users'], ['Skill Training', 'Learn through classroom and practical sessions.', 'monitor'], ['Assessment & Certification', 'Get assessed and certified.', 'award'], ['Placement Support', 'Interview preparation, job fairs and employer connections.', 'briefcase']].map(([t, d, i], n) => `<div class="card hover reveal d${n + 1}"><div class="ico-box">${ic(i)}</div><h3>${t}</h3><p style="color:var(--muted);margin:0">${d}</p></div>`).join('')}</div></div></section>`;

  /* ---------- pages ---------- */
  const P = {};
  P.home = () => page('Mascot Institute of Information & Technology Society | Skill Development & IT Training', S().heroSub,
    sec.hero() + sec.spotlight() + sec.about() + sec.vm() + sec.sectors() + sec.it() + sec.featured() +
    maybe(D().govProjects, sec.gov(false)) + maybe(D().partners, sec.partners(null, 'Corporate & CSR Partners', 'Working with leading organisations to create skilling and employment opportunities. Partner names and logos are displayed only where authorised.', 'csr')) +
    sec.infra() + sec.centersPreview() + sec.placement(false) + maybe(D().stories, sec.stories()) + maybe(D().testimonials, sec.testimonials()) +
    sec.activities(6) + maybe(D().gallery, sec.gallery(8, false)) + maybe(D().news, sec.news(3)) + sec.ctaBand() + sec.contactHome());

  P.about = () => page('About Us | ' + ORG, 'Established on 29 April 2011, Mascot Institute provides vocational training, IT/ITeS skills and placement-focused skill development.',
    hero('About Mascot Institute', 'Established on 29 April 2011 to deliver quality education, digital skills and employment-oriented skill development.', 'About Us') + sec.about() + sec.founder() + sec.vm() + sec.timeline() +
    `<section class="section"><div class="container">${head('Impact', 'Our Achievements', 'Only verified figures are shown.')}${sec.stats('achievements') || ''}</div></section>` + sec.ctaBand());

  P.programs = () => page('Our Programs | ' + ORG, 'Skill development, vocational and IT/ITeS programs with certification and placement assistance.',
    hero('Our Programs', 'Industry-oriented, employment-focused programs across multiple skill sectors.') + sec.spotlight() + processSteps() + sec.featured() + sec.sectors() + sec.ctaBand());

  P.skill = () => page('Skill Development Sectors | ' + ORG, 'Skill development training across IT/ITeS, agriculture, apparel, beauty, BFSI, retail, healthcare, electronics, green jobs, tourism and food processing.',
    hero('Skill Development', 'Training that connects learners with real opportunities in India\'s fastest-growing sectors.') + sec.sectors() + sec.it() + sec.featured() + sec.ctaBand());

  P.gov = () => {
    const list = D().govProjects, total = list.reduce((n, g) => n + (Number(g.candidates) || 0), 0);
    return page('Government Skill Development Projects | ' + ORG, 'Government skill development projects and schemes delivered by Mascot Institute.',
      hero('Government Skill Development Projects', 'Delivering skill development programs in association with government departments and schemes.', 'Government Projects') +
      sec.gov(true) + (list.length ? `<section class="section"><div class="container">${head('Outcomes', 'Project Outcomes')}${sec.stats('placement') ? '' : ''}<div class="stats"><div class="stat"><div class="num">${list.length}</div><div class="lbl">Verified projects</div></div>${total ? `<div class="stat"><div class="num"><span class="count" data-to="${total}">0</span>+</div><div class="lbl">Candidates trained across projects</div></div>` : ''}</div></div></section>` : '') + sec.ctaBand());
  };
  P.csr = () => page('Corporate & CSR Partnerships | ' + ORG, 'Partner with Mascot Institute for CSR skill development and corporate training.',
    hero('Corporate & CSR Partnerships', 'Create measurable social impact through skilling programs for youth, women and rural communities.', 'Corporate / CSR') +
    `<section class="section"><div class="container">${head('Why Partner', 'Skilling With Accountability')}<div class="grid g3">${[['Industry-aligned curriculum', 'Training mapped to employer requirements.', 'cap'], ['Transparent reporting', 'Enrolment, assessment, certification and placement tracking.', 'shield'], ['Inclusive outreach', 'Focus on youth, women and rural / semi-urban communities.', 'users']].map(([t, d, i], n) => `<div class="card hover reveal d${n + 1}"><div class="ico-box">${ic(i)}</div><h3>${t}</h3><p style="margin:0;color:var(--muted)">${d}</p></div>`).join('')}</div></div></section>` +
    sec.partners(null, 'Our Corporate & CSR Partners', 'Displayed only where officially authorised.', 'csr') + sec.ctaBand());

  P.centers = () => {
    const list = D().centers, q = M.q();
    const states = M.uniq(list.map(c => c.state));
    const html = hero('Training Centers', 'Find a Mascot Institute training center near you.', 'Training Centers') +
      `<section class="section"><div class="container">
        <div class="filters"><div><label for="cf-q">Search</label><input id="cf-q" type="search" placeholder="Center, city or district"></div><div><label for="cf-s">State</label><select id="cf-s"><option value="">All states</option>${states.map(x => `<option>${esc(x)}</option>`).join('')}</select></div></div>
        ${list.length ? `<div class="centers"><div class="center-list" id="center-list"></div><div class="map-box" id="center-map"></div></div>` : M.empty('Centers', 'Training center details will be published here.')}</div></section>` + sec.ctaBand();
    return page('Training Centers | ' + ORG, 'Find a Mascot Institute training center near you.', html, () => {
      if (!list.length) return;
      let cur = list.find(c => c.id === q.get('id')) || list[0];
      const draw = () => {
        const term = ($('#cf-q').value || '').toLowerCase(), st = $('#cf-s').value;
        const vis = list.filter(c => (!st || c.state === st) && (!term || [c.name, c.city, c.district, c.state, c.address].join(' ').toLowerCase().includes(term)));
        $('#center-list').innerHTML = vis.length ? vis.map(c => sec.centerCard(c, c.id === cur.id)).join('') : '<div class="empty">No center matches your search.</div>';
        $('#center-map').innerHTML = `<iframe title="Map of ${esc(cur.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${esc(M.mapSrc(cur.mapQuery || cur.address))}"></iframe>${sec.centerDetail(cur)}`;
      };
      $('#cf-q').addEventListener('input', draw); $('#cf-s').addEventListener('change', draw);
      $('#center-list').addEventListener('click', e => { const b = e.target.closest('[data-center]'); if (b) { cur = list.find(c => c.id === b.dataset.center); draw(); } });
      draw();
    });
  };

  P.courses = () => {
    const all = D().courses, q = M.q();
    const html = hero('Courses', 'Job-oriented courses with certification and placement assistance. Filter by sector, location, course and duration.') + sec.spotlight() +
      `<section class="section"><div class="container"><div class="filters">
        <div><label for="f-sector">Sector</label><select id="f-sector"><option value="">All sectors</option>${M.uniq(all.map(c => c.sector)).map(x => `<option${x === q.get('sector') ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
        <div><label for="f-loc">Location</label><select id="f-loc"><option value="">All locations</option>${M.uniq(all.map(c => c.location)).map(x => `<option>${esc(x)}</option>`).join('')}</select></div>
        <div><label for="f-q">Course</label><input id="f-q" type="search" placeholder="Search course name" value="${esc(q.get('q') || '')}"></div>
        <div><label for="f-dur">Duration</label><select id="f-dur"><option value="">Any duration</option>${M.uniq(all.map(c => c.duration)).map(x => `<option>${esc(x)}</option>`).join('')}</select></div></div>
        <div class="result-count" id="c-count"></div><div class="grid g3" id="c-grid"></div></div></section>` + sec.ctaBand();
    return page('Courses | Job Oriented & Computer Training – ' + ORG, 'Job oriented courses and computer training with certification and placement assistance.', html, () => {
      const draw = () => {
        const s = $('#f-sector').value, l = $('#f-loc').value, d = $('#f-dur').value, t = $('#f-q').value.trim().toLowerCase();
        const vis = all.filter(c => (!s || c.sector === s) && (!l || c.location === l) && (!d || c.duration === d) && (!t || (c.name + ' ' + c.sector).toLowerCase().includes(t)));
        $('#c-count').textContent = `${vis.length} course${vis.length === 1 ? '' : 's'} found`;
        $('#c-grid').innerHTML = vis.length ? vis.map(sec.courseCard).join('') : `<div class="empty" style="grid-column:1/-1"><h3>No courses match</h3><p>Try clearing a filter, or <a href="/enquiry">ask our counselor</a>.</p></div>`;
        M.observe($('#c-grid'));
      };
      ['f-sector', 'f-loc', 'f-dur'].forEach(i => $('#' + i).addEventListener('change', draw)); $('#f-q').addEventListener('input', draw); draw();
    });
  };
  P.course = slug => {
    const c = D().courses.find(x => x.slug === slug); if (!c) return null;
    const rel = D().courses.filter(x => x.sector === c.sector && x.id !== c.id).slice(0, 3);
    return page(`${c.name} Course | ${ORG}`, c.summary || c.name,
      hero(c.name, c.summary, 'Courses › ' + c.name) + `<section class="section"><div class="container split" style="align-items:start"><div>${M.sampleTag(c)}<span class="chip">${esc(c.sector)}</span><h2 style="margin-top:10px">About this course</h2><p class="lead">${esc(c.summary)}</p>${(c.outcomes || []).length ? `<h3>What you will learn</h3><ul class="ticks" style="grid-template-columns:1fr">${c.outcomes.map(o => `<li>${ic('check')}<span>${esc(o)}</span></li>`).join('')}</ul>` : ''}</div>
      <div class="card"><h3>Course details</h3><dl class="facts" style="grid-template-columns:1fr 1fr"><div><dt>Duration</dt><dd>${esc(c.duration || '—')}</dd></div><div><dt>Eligibility</dt><dd>${esc(c.eligibility || '—')}</dd></div><div><dt>Training mode</dt><dd>${esc(c.mode || '—')}</dd></div><div><dt>Location</dt><dd>${esc(c.location || '—')}</dd></div><div><dt>Certification</dt><dd>${esc(c.certification || '—')}</dd></div><div><dt>Placement</dt><dd>${esc(c.placement || '—')}</dd></div></dl>
      <div style="display:grid;gap:10px;margin-top:16px">${btn('/register?course=' + encodeURIComponent(c.name), 'Apply Now', 'btn-primary btn-lg', 'apply_click')}${btn('/enquiry?course=' + encodeURIComponent(c.name), 'Get Career Counseling', 'btn-ghost')}</div></div></div></section>` +
      (rel.length ? `<section class="section alt"><div class="container">${head('', 'Related courses')}<div class="grid g3">${rel.map(sec.courseCard).join('')}</div></div></section>` : ''));
  };
  P.sector = slug => {
    const s = D().sectors.find(x => x.slug === slug); if (!s) return null;
    const rel = D().courses.filter(c => c.sector === s.name);
    return page(`${s.name} Skill Training | ${ORG}`, s.summary,
      hero(s.name, s.summary, 'Sectors › ' + s.name) + `<section class="section"><div class="container split" style="align-items:start"><div class="reveal">${M.pic(s.image, s.name, 'r-4x3', s.name + ' skill development training')}</div><div class="reveal d1"><div class="ico-box">${ic(s.icon || 'briefcase')}</div><h2>${esc(s.name)}</h2>${M.paras(s.details)}${(s.highlights || []).length ? `<ul class="ticks">${s.highlights.map(h => `<li>${ic('check')}<span>${esc(h)}</span></li>`).join('')}</ul>` : ''}<div style="display:flex;gap:12px;flex-wrap:wrap">${btn('/enquiry?sector=' + encodeURIComponent(s.name), 'Enquire Now', 'btn-primary')}${btn('/training-centers', 'Find Training Center', 'btn-ghost')}</div></div></div></section>` +
      `<section class="section alt"><div class="container">${head('', `${s.name} Programs`)}${rel.length ? `<div class="grid g3">${rel.map(sec.courseCard).join('')}</div>` : M.empty('Programs coming soon', 'Courses for this sector will be listed here shortly.', btn('/enquiry', 'Ask a Counselor', 'btn-blue btn-sm'))}</div></section>` + sec.sectors().replace('id="sectors"', 'id="more"'));
  };

  P.placement = () => page('Placement | Training to Employment – ' + ORG, 'Placement-focused training with job fairs, employer interviews and career support.',
    hero('Training to Employment', 'Placement-focused training, job fairs and employer connections.', 'Placement') + sec.placement(true) +
    sec.partners(['Placement Partner'], 'Our Placement Partners', 'Verified employers who hire Mascot-trained candidates.', 'placement-partners') + maybe(D().stories, sec.stories()) + maybe(D().testimonials, sec.testimonials()) + sec.ctaBand());
  P.achievements = () => page('Achievements | ' + ORG, 'Verified achievements and impact of Mascot Institute.',
    hero('Achievements', 'Verified numbers that reflect our journey and impact.') + `<section class="section"><div class="container">${sec.stats('achievements') || M.empty('Achievements', 'Verified achievement figures will be published here.')}</div></section>` + sec.timeline() + sec.certificates() + sec.ctaBand());
  P.activities = () => {
    const all = D().activities, cats = M.uniq(all.map(a => a.category));
    return page('Student Life & Activities | ' + ORG, 'Workshops, seminars, job fairs and community activities at Mascot Institute.',
      hero('Student Life & Activities', 'Workshops, counselling, job fairs, industry visits and community programs.', 'Activities') + `<section class="section"><div class="container"><div class="pills"><button class="pill-btn on" data-acat="">All</button>${cats.map(c => `<button class="pill-btn" data-acat="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="grid g3" id="act-grid">${all.map(sec.activityCard).join('') || M.empty('Activities', 'Updates will appear here.')}</div></div></section>`);
  };
  P.gallery = () => page('Photo & Video Gallery | ' + ORG, 'Photographs and videos of training, placements, events and projects.',
    hero('Gallery', 'Photographs and videos from our training, events, placements and projects.') + sec.gallery(0, true) + sec.videos());
  P.news = () => {
    const all = D().news.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')), cats = M.uniq(all.map(n => n.category));
    return page('News & Events | ' + ORG, 'Latest news, events, placement drives and job fairs.',
      hero('News & Events', 'Organization news, placement drives, job fairs, workshops and more.', 'News & Events') + `<section class="section"><div class="container"><div class="pills"><button class="pill-btn on" data-ncat="">All</button>${cats.map(c => `<button class="pill-btn" data-ncat="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="grid g3" id="news-grid">${all.map(sec.newsCard).join('') || M.empty('News', 'News and events will be published here.')}</div></div></section>`);
  };
  P.article = slug => {
    const n = D().news.find(x => x.slug === slug); if (!n) return null;
    const url = location.origin + '/news/' + n.slug, u = encodeURIComponent(url), t = encodeURIComponent(n.title);
    const sh = (i, l, h) => `<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" href="${h}" aria-label="Share on ${l}">${ic(i)} ${l}</a>`;
    return page(`${n.title} | ${ORG}`, n.summary || n.title,
      hero(n.title, '', 'News › ' + n.title).replace('<p></p>', '') + `<section class="section"><div class="container article">${M.sampleTag(n)}${M.pic(n.image, 'Featured image', 'r-16x9', n.title, { zoom: false })}<div class="meta" style="margin:18px 0"><span class="chip ${n.kind === 'Event' ? 'o' : ''}">${esc(n.category)}</span><span>${ic('calendar')}${esc(M.fmtDate(n.date))}</span>${n.location ? `<span>${ic('pin')}${esc(n.location)}</span>` : ''}${n.eventDate ? `<span>Event date: ${esc(M.fmtDate(n.eventDate))}</span>` : ''}</div>
      <p class="lead">${esc(n.summary)}</p><div class="body">${M.paras(n.body)}</div>
      ${(n.gallery || []).length ? `<div class="grid g3" style="margin-top:26px">${n.gallery.map(g => `<a class="ph r-4x3 zoom" href="${esc(g)}" data-img="${esc(g)}"><img src="${esc(g)}" alt="${esc(n.title)} – photo" loading="lazy"></a>`).join('')}</div>` : ''}
      <div class="share"><b>Share:</b>${sh('facebook', 'Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + u)}${sh('twitter', 'X', `https://twitter.com/intent/tweet?url=${u}&text=${t}`)}${sh('linkedin', 'LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + u)}${sh('whatsapp', 'WhatsApp', `https://wa.me/?text=${t}%20${u}`)}<button class="btn btn-ghost btn-sm" data-copy="${esc(url)}">${ic('link')} Copy link</button></div>
      ${btn('/news', '← All News & Events', 'btn-blue btn-sm')}</div></section>`);
  };
  P.certificates = () => page('Certificates & Accreditations | ' + ORG, 'Registration, accreditation and partnership certificates.', hero('Certificates & Accreditations', 'Documents are published only after review. Sensitive information is never displayed.', 'Certificates') + sec.certificates());

  P.careers = () => {
    const jobs = D().jobs, q = M.q();
    const html = hero('Build Your Career With Mascot Institute', 'Join a mission-driven team working to skill India\'s youth.', 'Careers') +
      `<section class="section"><div class="container">${head('Open Positions', 'Current Vacancies')}<div class="grid" style="gap:14px">${jobs.map(j => `<article class="card hover job reveal"><div><h3>${esc(j.title)}</h3><div class="meta">${j.location ? `<span>${ic('pin')}${esc(j.location)}</span>` : ''}<span>${ic('briefcase')}${esc(j.type || '')}</span>${j.experience ? `<span>Experience: ${esc(j.experience)}</span>` : ''}${j.lastDate ? `<span>Apply by ${esc(M.fmtDate(j.lastDate))}</span>` : ''}</div>${j.summary ? `<p style="margin:8px 0 0;color:var(--muted)">${esc(j.summary)}</p>` : ''}</div><button class="btn btn-primary btn-sm" data-apply="${esc(j.title)}">Apply Now</button></article>`).join('') || M.empty('No openings right now', 'You can still send your profile using the form below.')}</div></div></section>
      <section class="section alt" id="apply"><div class="container" style="max-width:860px">${head('Apply Online', 'Application Form')}<div class="form-card">${M.form('apply-form', '/api/apply', [
        { k: 'name', label: 'Name', req: 1, max: 100 }, { k: 'mobile', label: 'Mobile', type: 'tel', req: 1, max: 15 }, { k: 'email', label: 'Email', type: 'email', req: 1 },
        { k: 'qualification', label: 'Qualification', req: 1, max: 150 }, { k: 'experience', label: 'Experience', ph: 'e.g. 3 years', max: 100 }, { k: 'location', label: 'Preferred Location', max: 120 },
        { k: 'position', label: 'Position Applied', type: jobs.length ? 'select' : 'text', opts: jobs.map(j => j.title), req: 1, full: 1, value: q.get('position') || '' },
        { k: 'resume', label: 'Resume Upload (PDF / DOC / DOCX, max 3 MB)', type: 'file', accept: '.pdf,.doc,.docx', req: 1, full: 1, help: 'Your resume is stored privately and visible only to our HR team.' }
      ], { multipart: true, event: 'application_submit', button: 'Submit Application', ok: 'Thank you. Your application has been received. Our team will contact you if your profile matches.' })}</div></div></section>`;
    return page('Careers | Jobs at ' + ORG, 'Build your career with Mascot Institute – trainer, mobilizer, center manager and more.', html);
  };

  P.partner = () => {
    const q = M.q(), pre = q.get('interest') === 'employer' ? 'Hire Our Candidates' : '';
    const OPTS = ['Become a Training Partner', 'CSR Partnership', 'Hire Our Candidates', 'Institutional Partnership'];
    const aud = ['Government Agencies', 'CSR Foundations', 'Corporates', 'Employers', 'Educational Institutions', 'Training Organizations', 'Universities', 'Industry Associations', 'Funding Organizations'];
    const html = hero('Partner With Mascot Institute', 'Together we can build a skilled, employable workforce.', 'Partner With Us') +
      `<section class="section"><div class="container">${head('Who We Work With', 'Partnerships That Create Impact')}<div class="grid g3">${aud.map((a, i) => `<div class="card hover reveal d${i % 3 + 1}"><div class="ico-box">${ic(['shield', 'heart', 'briefcase', 'users', 'cap', 'monitor', 'cap', 'award', 'target'][i])}</div><h3 style="margin:0">${a}</h3></div>`).join('')}</div>
      <div class="grid g4" style="margin-top:36px">${OPTS.map(o => `<button class="btn btn-${o.startsWith('Hire') ? 'primary' : 'blue'} btn-lg partner-opt" data-partner="${esc(o)}">${esc(o)}</button>`).join('')}</div></div></section>
      <section class="section alt" id="partner-form"><div class="container" style="max-width:860px">${head('Get In Touch', 'Tell Us About Your Interest')}<div class="form-card">${M.form('partner-form-el', pre ? '/api/forms/employer' : '/api/forms/partner', [
        { k: 'name', label: 'Contact Person', req: 1, max: 100 }, { k: 'org', label: 'Organisation', req: 1, max: 150 },
        { k: 'subject', label: 'I am interested in', type: 'select', opts: OPTS, req: 1, value: pre, full: 1 },
        { k: 'mobile', label: 'Mobile', type: 'tel', max: 15 }, { k: 'email', label: 'Email', type: 'email', req: 1 },
        { k: 'message', label: 'Message', type: 'textarea', full: 1, max: 2000 }], { event: 'contact_submit', button: 'Send Partnership Enquiry', ok: 'Thank you. Our partnerships team will get in touch with you shortly.' })}</div></div></section>`;
    return page('Partner With Us | ' + ORG, 'Become a training, CSR, institutional or employer partner of Mascot Institute.', html, () => {
      const f = $('#partner-form-el'), sel = f.elements.subject;
      const sync = () => { f.dataset.endpoint = sel.value === 'Hire Our Candidates' ? '/api/forms/employer' : '/api/forms/partner'; };
      sel.addEventListener('change', sync); sync();
    });
  };
  P.contact = () => {
    const s = S();
    return page('Contact Us | ' + ORG + ', Varanasi', 'Contact Mascot Institute of Information & Technology Society, Saket Nagar, Varanasi.',
      hero('Contact Us', 'We would love to hear from you.') + `<section class="section"><div class="container contact-grid"><div class="reveal"><h2>${esc(s.siteName)}</h2>${sec.contactInfo()}</div>
      <div class="form-card reveal d1"><h3>Send us a message</h3>${M.form('contact-form', '/api/forms/contact', [
        { k: 'name', label: 'Name', req: 1, max: 100 }, { k: 'mobile', label: 'Mobile', type: 'tel', max: 15 }, { k: 'email', label: 'Email', type: 'email', req: 1 }, { k: 'subject', label: 'Subject', max: 150 },
        { k: 'message', label: 'Message', type: 'textarea', req: 1, full: 1, max: 2000 }], { event: 'contact_submit', button: 'Send Message', ok: 'Thank you. We have received your message and will reply shortly.' })}</div></div>
      <div class="container" style="margin-top:36px"><div class="map-box" style="position:static"><iframe title="Map of Mascot Institute" loading="lazy" src="${esc(M.mapSrc(s.mapQuery || s.address))}"></iframe></div></div></section>`);
  };
  P.enquiry = () => page('Enquire Now | ' + ORG, 'Send an enquiry about skill development courses.', hero('Enquire Now', 'Share a few details and a career counselor will call you.', 'Enquire Now') + `<section class="section"><div class="container" style="max-width:860px"><div class="form-card">${sec.enquiryForm('enq-page')}</div></div></section>`);
  P.register = () => page('Join a Course – Student Registration | ' + ORG, 'Register online for job oriented and skill development courses.', hero('Join a Course', 'Student registration. Your information is kept private and is never displayed publicly.', 'Student Registration') + `<section class="section"><div class="container" style="max-width:860px"><div class="form-card">${sec.registerForm()}</div><p class="meta" style="margin-top:14px">${ic('shield')} Personal details are encrypted at rest and visible only to authorised counselors.</p></div></section>`);

  /* ---------- policies (template text – should be reviewed by a legal adviser) ---------- */
  const POL = {
    'privacy-policy': ['Privacy Policy', [['Information we collect', 'We collect the details you submit through enquiry, registration, career and contact forms – such as name, mobile number, email, address, qualification and course interest – and basic, anonymous website usage statistics.'], ['How we use it', 'To respond to enquiries, process admissions, deliver training, provide placement support, send relevant updates and improve our services.'], ['Sharing', 'We do not sell personal data. Information may be shared with government departments, assessment bodies or employers only where needed for a programme you have joined, or where required by law.'], ['Security', 'Registration data is encrypted at rest, access is restricted to authorised staff and forms are protected against spam. Student information is never published on this website.'], ['Retention & your rights', 'We keep data only as long as needed for the purpose or as required by law. You may ask to access, correct or delete your data by contacting us.'], ['Cookies & analytics', 'We may use analytics tools such as Google Analytics and Meta Pixel to understand visits and measure enquiries.']]],
    terms: ['Terms & Conditions', [['Use of this website', 'By using this website you agree to these terms. Content is provided for general information about our programmes.'], ['Courses and admissions', 'Course details, fees, durations and eligibility may change. Submitting an enquiry or registration does not guarantee admission.'], ['Intellectual property', 'Text, logos and images on this site belong to Mascot Institute or the respective owners and may not be copied without permission.'], ['Limitation', 'We make reasonable efforts to keep the information accurate but do not warrant that it is complete or error-free.'], ['Governing law', 'These terms are governed by the laws of India. Disputes are subject to the jurisdiction of the competent courts.']]],
    disclaimer: ['Disclaimer', [['General', 'Information on this website is for general guidance only.'], ['Placement', 'Placement assistance means we support learners with training, interview preparation and employer connections. It is not a guarantee of employment.'], ['Third-party names & logos', 'Names, logos and marks of government departments, foundations and corporates belong to their owners and are shown only where authorised. Their display does not imply endorsement unless stated.'], ['External links', 'We are not responsible for the content of external websites.']]],
    'refund-policy': ['Refund Policy', [['Fees', 'Course fees, instalments and applicable taxes are communicated before admission and recorded on the fee receipt.'], ['Refund eligibility', 'Refund eligibility, timelines and any deductions depend on the specific course or government / CSR programme and are stated at the time of admission. Many government-funded programmes are free for eligible candidates.'], ['How to request', 'Write to us with your registration number and reason. We will review and respond promptly.']]],
    'grievance-policy': ['Grievance Redressal Policy', [['How to raise a grievance', 'Contact us using the details on the Contact page, mentioning your name, registration number (if any) and a clear description of the issue.'], ['Acknowledgement & resolution', 'We acknowledge every grievance and work to resolve it fairly and promptly. Unresolved matters are escalated to senior management.'], ['Confidentiality', 'Grievances are handled confidentially and without retaliation.']]],
    'data-protection': ['Data Protection Policy', [['Principles', 'We process personal data lawfully, for specified purposes, with consent where required, in line with applicable Indian data-protection law including the Digital Personal Data Protection Act, 2023.'], ['Safeguards', 'Role-based access, encrypted storage of sensitive fields, private storage of resumes, regular backups and rate-limited, CAPTCHA-protected forms.'], ['Your rights', 'You may request access, correction or erasure of your personal data and may withdraw consent at any time.'], ['Incidents', 'In the event of a data breach we will act promptly to contain it and notify affected persons and authorities as required.']]]
  };
  P.policy = key => {
    const p = POL[key]; if (!p) return null; const s = S();
    return page(`${p[0]} | ${ORG}`, p[0] + ' of Mascot Institute.', hero(p[0], '', p[0]).replace('<p></p>', '') + `<section class="section"><div class="container policy">${M.demo() ? '<p class="placeholder-note">Template text – have your legal adviser review and adapt this policy before launch.</p>' : ''}${p[1].map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join('')}<h2>Contact</h2><p>${esc(s.siteName)}, ${esc(s.address)}${s.email ? ' · ' + esc(s.email) : ''}${M.phoneOk(s.phone) ? ' · ' + esc(s.phone) : ''}</p></div></section>`);
  };
  P.notFound = () => page('Page not found | ' + ORG, 'Page not found', hero('Page not found', 'The page you are looking for does not exist or has moved.') + `<section class="section"><div class="container" style="text-align:center">${btn('/', 'Back to Home', 'btn-primary btn-lg')}</div></section>`);

  /* ---------- router ---------- */
  const STATIC = { '/': P.home, '/about': P.about, '/programs': P.programs, '/skill-development': P.skill, '/government-projects': P.gov, '/corporate-csr': P.csr, '/training-centers': P.centers, '/courses': P.courses, '/placement': P.placement, '/achievements': P.achievements, '/activities': P.activities, '/gallery': P.gallery, '/videos': P.gallery, '/news': P.news, '/careers': P.careers, '/contact': P.contact, '/partner': P.partner, '/enquiry': P.enquiry, '/register': P.register, '/certificates': P.certificates };
  function resolve(path) {
    if (STATIC[path]) return STATIC[path]();
    let m;
    if ((m = path.match(/^\/sectors\/([\w-]+)$/))) return P.sector(m[1]);
    if ((m = path.match(/^\/courses\/([\w-]+)$/))) return P.course(m[1]);
    if ((m = path.match(/^\/news\/([\w-]+)$/))) return P.article(m[1]);
    if ((m = path.match(/^\/([\w-]+)$/)) && POL[m[1]]) return P.policy(m[1]);
    return null;
  }
  function setMeta(p, path) {
    document.title = p.title;
    const set = (sel, attr, val) => { const el = $(sel); if (el) el.setAttribute(attr, val); };
    set('meta[name=description]', 'content', p.desc || ''); set('meta[property="og:title"]', 'content', p.title); set('meta[property="og:description"]', 'content', p.desc || '');
    set('link[rel=canonical]', 'href', location.origin + (path === '/' ? '/' : path)); set('meta[property="og:url"]', 'content', location.origin + path);
  }
  let first = true;
  function render(scroll) {
    const path = cleanPath();
    const p = resolve(path) || P.notFound();
    $('#main').innerHTML = p.html; setMeta(p, path);
    $$('.nav a, .drawer .m, .dd-menu a').forEach(a => a.classList.toggle('active', isActive(a.getAttribute('href'))));
    M.bindForms($('#main'));
    if (p.after) p.after();
    M.observe($('#main'));
    closeOverlays();
    if (scroll !== false) { const h = location.hash && $(location.hash); h ? h.scrollIntoView() : window.scrollTo(0, 0); }
    if (!first) $('#main').focus({ preventScroll: true });
    first = false;
    M.track('pageview');
  }
  function go(href) {
    const u = new URL(href, location.origin);
    if (u.pathname === location.pathname && u.search === location.search && u.hash) { history.pushState({}, '', u.pathname + u.search + u.hash); const h = $(u.hash); if (h) h.scrollIntoView({ behavior: 'smooth' }); return; }
    history.pushState({}, '', u.pathname + u.search + u.hash); render();
  }
  M.go = go;

  /* ---------- scroll reveal & counters ---------- */
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = n => Number(n).toLocaleString('en-IN');
  function runCount(el) {
    const to = Number(el.dataset.to) || 0; if (reduce || to === 0) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1700;
    const tick = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(to * e)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  let io = null;
  M.observe = root => {
    const items = $$('.reveal:not(.in), .count:not([data-done])', root);
    if (!('IntersectionObserver' in window)) { items.forEach(el => { if (el.classList.contains('count')) { el.dataset.done = 1; el.textContent = fmt(el.dataset.to); } else el.classList.add('in'); }); return; }
    io = io || new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; const el = e.target; io.unobserve(el);
      if (el.classList.contains('count')) { el.dataset.done = 1; runCount(el); } else el.classList.add('in');
    }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  };

  /* ---------- overlays & global events ---------- */
  function closeOverlays() { $('#drawer').classList.remove('open'); $('#search').classList.remove('open'); $$('.dd').forEach(d => d.classList.remove('open')); document.body.style.overflow = ''; }
  function searchIndex() {
    const d = D(), idx = [];
    d.courses.forEach(c => idx.push([c.name, 'Course', '/courses/' + c.slug])); d.sectors.forEach(s => idx.push([s.name, 'Sector', '/sectors/' + s.slug]));
    d.news.forEach(n => idx.push([n.title, 'News', '/news/' + n.slug])); d.centers.forEach(c => idx.push([c.name, 'Center', '/training-centers?id=' + c.id]));
    NAV.concat(MORE).forEach(([l, h]) => idx.push([l, 'Page', h])); return idx;
  }
  let curGallery = [];
  function drawGallery(cat) {
    curGallery = D().gallery.filter(g => !cat || g.category === cat);
    $('#gal-grid').innerHTML = sec.galleryItems(curGallery); M.observe($('#gal-grid'));
  }
  function bindGlobal() {
    document.addEventListener('click', e => {
      const t = e.target;
      const a = t.closest('a[href]');
      if (a) {
        if (a.dataset.track) M.track(a.dataset.track);
        const h = a.getAttribute('href');
        if (h && h.startsWith('/') && !h.startsWith('//') && !a.target && !a.hasAttribute('download') && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0 && !/\.(pdf|png|jpe?g|webp|gif|mp4|webm)$/i.test(h) && !h.startsWith('/uploads/') && !h.startsWith('/admin')) { e.preventDefault(); go(h); return; }
        if (a.dataset.img) { e.preventDefault(); M.lightbox.open([{ src: a.dataset.img, cap: '' }], 0); return; }
      }
      const b = t.closest('[data-toggle]');
      if (b) { const k = b.dataset.toggle, el = $('#' + k); el.classList.toggle('open'); document.body.style.overflow = el.classList.contains('open') ? 'hidden' : ''; if (k === 'search' && el.classList.contains('open')) $('#search-in').focus(); return; }
      const dd = t.closest('.dd-btn'); if (dd) { const w = dd.parentElement; w.classList.toggle('open'); dd.setAttribute('aria-expanded', w.classList.contains('open')); return; }
      if (!t.closest('.dd')) $$('.dd').forEach(d => d.classList.remove('open'));
      const lb = t.closest('[data-lb]');
      if (lb) {
        const v = lb.dataset.lb;
        if (/^\d+$/.test(v)) M.lightbox.open(M.lbItems(curGallery.length ? curGallery : D().gallery), Number(v));
        else if (v === 'close') M.lightbox.close(); else if (v === 'prev') M.lightbox.step(-1); else if (v === 'next') M.lightbox.step(1); else if (v === 'zoom') M.lightbox.zoom();
        else if (v === 'full') { const el = $('#lightbox'); document.fullscreenElement ? document.exitFullscreen() : (el.requestFullscreen && el.requestFullscreen()); }
        return;
      }
      if (t.closest('.lb-stage img')) { M.lightbox.zoom(); return; }
      const doc = t.closest('[data-doc]');
      if (doc) { if (doc.dataset.doc === 'close') { $('#docview').classList.remove('open'); $('#docview-body').innerHTML = ''; document.body.style.overflow = ''; } else M.viewDoc(doc.dataset.doc, doc.dataset.title); return; }
      const tl = t.closest('[data-tl]');
      if (tl) { $$('.tl-item').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); }); tl.classList.add('on'); tl.setAttribute('aria-selected', 'true'); const p = $('#tl-panel'); p.innerHTML = sec.timelinePanel(Number(tl.dataset.tl)); return; }
      const gc = t.closest('[data-gcat]'); if (gc) { $$('[data-gcat]').forEach(x => x.classList.toggle('on', x === gc)); drawGallery(gc.dataset.gcat); return; }
      const vc = t.closest('[data-vcat]'); if (vc) { $$('[data-vcat]').forEach(x => x.classList.toggle('on', x === vc)); $('#vid-grid').innerHTML = D().videos.filter(v => !vc.dataset.vcat || v.category === vc.dataset.vcat).map(sec.videoCard).join(''); M.observe($('#vid-grid')); return; }
      const nc = t.closest('[data-ncat]'); if (nc) { $$('[data-ncat]').forEach(x => x.classList.toggle('on', x === nc)); $('#news-grid').innerHTML = D().news.filter(n => !nc.dataset.ncat || n.category === nc.dataset.ncat).map(sec.newsCard).join('') || M.empty('No news in this category', ''); M.observe($('#news-grid')); return; }
      const ac = t.closest('[data-acat]'); if (ac) { $$('[data-acat]').forEach(x => x.classList.toggle('on', x === ac)); $('#act-grid').innerHTML = D().activities.filter(n => !ac.dataset.acat || n.category === ac.dataset.acat).map(sec.activityCard).join(''); M.observe($('#act-grid')); return; }
      const yt = t.closest('[data-yt]'); if (yt) { yt.closest('.frame').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(yt.dataset.yt)}?autoplay=1&rel=0" title="Video player" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; return; }
      const ap = t.closest('[data-apply]'); if (ap) { const f = $('#apply-form'); if (f && f.elements.position) { f.elements.position.value = ap.dataset.apply; } $('#apply').scrollIntoView({ behavior: 'smooth' }); return; }
      const po = t.closest('[data-partner]'); if (po) { const f = $('#partner-form-el'); f.elements.subject.value = po.dataset.partner; f.elements.subject.dispatchEvent(new Event('change')); $('#partner-form').scrollIntoView({ behavior: 'smooth' }); return; }
      const cp = t.closest('[data-copy]'); if (cp) { (navigator.clipboard ? navigator.clipboard.writeText(cp.dataset.copy) : Promise.reject()).then(() => M.toast('Link copied'), () => M.toast('Copy the address from your browser')); return; }
      if (t.closest('[data-top]')) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      if (t.id === 'lightbox' || t.classList.contains('lb-stage')) M.lightbox.close();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeOverlays(); });
    $('#search-in').addEventListener('input', e => {
      const t = e.target.value.trim().toLowerCase(), out = $('#search-res');
      if (t.length < 2) { out.innerHTML = ''; return; }
      const r = searchIndex().filter(x => x[0].toLowerCase().includes(t)).slice(0, 12);
      out.innerHTML = r.length ? r.map(x => `<a href="${esc(x[2])}"><span>${esc(x[0])}</span><span class="chip">${x[1]}</span></a>`).join('') : '<p style="padding:10px">No results found.</p>';
    });
    window.addEventListener('popstate', () => render());
    const hd = $('#header'), tt = $('.to-top');
    const onScroll = () => { hd.classList.toggle('scrolled', scrollY > 30); tt.classList.toggle('show', scrollY > 700); };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- boot ---------- */
  async function init() {
    try {
      const boot = document.getElementById('boot');
      M.D = boot && boot.textContent.trim() ? JSON.parse(boot.textContent) : await (await fetch('/api/public')).json();
    } catch (e) { document.getElementById('app').innerHTML = '<p style="padding:40px;font-family:sans-serif">The website could not be loaded. Please refresh.</p>'; return; }
    document.getElementById('app').innerHTML = layout();
    bindGlobal(); render(false);
    if (location.hash) { const h = $(location.hash); if (h) setTimeout(() => h.scrollIntoView(), 50); }
  }
  init();
})(window.MI);
