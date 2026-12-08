/* Reusable page sections. Each returns an HTML string; all dynamic values are escaped. */
(function (M) {
  'use strict';
  const { esc, ic } = M;
  const sec = (M.sec = {});
  const D = () => M.D, S = () => M.D.settings || {};

  const head = (eyebrow, title, lead, o) => { o = o || {}; return `<div class="sec-head ${o.left ? 'left' : ''} reveal">${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ''}<h2>${esc(title)}</h2>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}</div>`; };
  const btn = (href, label, cls, tr) => `<a class="btn ${cls || 'btn-primary'}" href="${href}" data-track="${tr || 'cta_click'}">${label}</a>`;
  const arrow = ic('arrow');
  M.head = head; M.btn = btn;
  const empty = (title, text, action) => `<div class="empty reveal"><h3>${esc(title)}</h3><p>${esc(text)}</p>${action || ''}</div>`;
  M.empty = empty;
  const dot = (tag) => M.sampleTag(tag);

  /* ---------- statistics ---------- */
  function stat(s) {
    const val = s.text ? `<div class="num txt">${esc(s.text)}</div>` : `<div class="num"><span class="count" data-to="${Number(s.value) || 0}">0</span><b>${esc(s.suffix || '')}</b></div>`;
    return `<div class="stat reveal">${s.icon ? `<div class="ico">${ic(s.icon)}</div>` : ''}${val}<div class="lbl">${esc(s.label)}</div></div>`;
  }
  sec.stats = (group, o) => {
    o = o || {};
    const items = D().stats.filter(s => s.group === group);
    if (!items.length) return '';
    return `<div class="stats ${o.dark ? 'on-dark' : ''}">${items.map(stat).join('')}</div>`;
  };

  /* ---------- hero ---------- */
  sec.hero = () => {
    const s = S();
    const h = esc(s.heroHeadline || '').replace('Skills', '<em>Skills</em>');
    return `<section class="hero" aria-label="Introduction"><div class="container">
      <div class="reveal in">
        <span class="pill"><i></i> Skill Development · IT / ITeS · Placement · Since 2011</span>
        <h1>${h}</h1>
        <p class="sub">${esc(s.heroSub)}</p>
        <div class="hero-actions">${btn('/programs', 'Explore Our Programs ' + arrow, 'btn-primary btn-lg')}${btn('/register', 'Join Our Skill Development Mission', 'btn-ghost btn-lg')}</div>
      </div>
      <div class="hero-media" aria-hidden="false">
        <div class="ph hm1">${M.pic(M.media('hero-1'), 'Indian youth learning computers', 'r-4x3', 'Students working on laptops in a skill training lab', { eager: true, zoom: false }).replace(/^<div[^>]*>|<\/div>$/g, '')}</div>
        <div class="ph hm2">${M.pic(M.media('hero-2'), 'Trainer teaching students', 'r-4x3', 'Learners at work in a bright computer training room', { zoom: false }).replace(/^<div[^>]*>|<\/div>$/g, '')}</div>
        <div class="ph hm3">${M.pic(M.media('hero-3'), 'Women skill development', 'r-4x3', 'Participants painting a Skill banner together during a group activity', { zoom: false }).replace(/^<div[^>]*>|<\/div>$/g, '')}</div>
        <div class="badge-float bf1"><span class="ico">${ic('users')}</span><span>18,000+<small>students trained till date</small></span></div>
        <div class="badge-float bf2"><span class="ico">${ic('award')}</span><span>16+ years<small>of impact since 2011</small></span></div>
      </div></div></section>
      <div class="container stats-wrap">${sec.stats('home')}</div>`;
  };

  /* ---------- about / founder / vision & mission / timeline ---------- */
  sec.about = () => {
    const s = S();
    return `<section class="section" id="about"><div class="container split">
      <div class="about-media reveal">${M.slot('founder', 'Founder – Mr. Madan Mohan Verma', 'r-3x4', 'Mr. Madan Mohan Verma, Founder of Mascot Institute of Information & Technology Society')}<div class="tag">2011<small>Established 29 April 2011</small></div></div>
      <div class="reveal d1"><span class="eyebrow">About Us</span><h2>About Mascot Institute of Information &amp; Technology Society</h2>
        <p class="lead">${esc(s.aboutIntro)}</p><p>${esc(s.aboutBody)}</p>
        <ul class="ticks">${(s.aboutPoints || []).map(p => `<li>${ic('check')}<span>${esc(p)}</span></li>`).join('')}</ul>
        ${btn('/about', 'Read Our Complete Story ' + arrow, 'btn-blue')}</div></div></section>`;
  };
  sec.founder = () => {
    const s = S();
    const block = (title, text, ph) => (text ? `<div class="mini"><h4>${esc(title)}</h4><p>${esc(text)}</p></div>` : (M.demo() ? `<div class="mini"><h4>${esc(title)}</h4><p>${M.ph(ph)}</p></div>` : ''));
    return `<section class="section alt" id="founder"><div class="container founder">
      <div class="reveal">${M.slot('founder', 'Founder portrait', 'r-3x4', s.founderName + ', ' + s.founderDesignation + ' of Mascot Institute')}</div>
      <div class="reveal d1"><span class="eyebrow">Leadership</span><h2>Leadership Behind the Mission</h2>
        <h3 style="margin:0">${esc(s.founderName)}</h3><p class="chip" style="margin-top:6px">${esc(s.founderDesignation)}</p>
        <blockquote class="quote">“${esc(s.founderQuote)}”</blockquote>
        ${s.founderMessage ? M.paras(s.founderMessage) : (M.demo() ? `<p>${M.ph("[Founder's message – to be supplied and approved by the founder]")}</p>` : '')}
        <div class="mini-grid">
          ${block('Vision', s.vision, '')}${block('Mission', s.mission, '')}
          ${block('Experience', s.founderExperience, "[Add founder's verified experience]")}
          ${block('Skill Development Journey', s.founderJourney, '[Add skill development journey]')}
          ${block('Commitment to Youth Employment, Education & Entrepreneurship', s.founderCommitment, '[Add commitment & initiatives]')}
        </div></div></div></section>`;
  };
  sec.vm = () => `<section class="section" id="vision"><div class="container">${head('Our Purpose', 'Vision & Mission')}
    <div class="grid g2"><div class="vm v reveal"><span class="big">${ic('eyeV')}</span><h3>Vision</h3><p>${esc(S().vision)}</p></div>
    <div class="vm m reveal d1"><span class="big">${ic('target')}</span><h3>Mission</h3><p>${esc(S().mission)}</p></div></div></div></section>`;

  const TL_SLOTS = ['timeline-2011', 'timeline-2015', 'timeline-2020', 'timeline-2021', 'timeline-2024'];
  sec.timelinePanel = i => {
    const t = D().timeline[i]; if (!t) return '';
    return `<div><span class="chip o">${esc(t.year)}</span><h3 style="margin-top:12px">${esc(t.title)}</h3><p>${esc(t.text)}</p></div>${M.pic(t.image || M.media(TL_SLOTS[i]), 'Photo – ' + t.year, 'r-16x9', 'Mascot Institute milestone ' + t.year)}`;
  };
  sec.timeline = () => {
    const t = D().timeline; if (!t.length) return '';
    return `<section class="section dark" id="journey"><div class="container">${head('Our Journey', 'Over 16 Years of Building Skills', 'Select a milestone to see how Mascot Institute has grown.')}
      <div class="tl-scroll reveal" role="tablist" aria-label="Timeline">${t.map((x, i) => `<button class="tl-item ${i === 0 ? 'on' : ''}" role="tab" data-tl="${i}" aria-selected="${i === 0}"><div class="tl-dot">${i + 1}</div><div class="tl-year">${esc(x.year)}</div><small>${esc(x.title)}</small></button>`).join('')}</div>
      <div class="tl-panel" id="tl-panel">${sec.timelinePanel(0)}</div></div></section>`;
  };

  /* ---------- sectors & IT/ITeS ---------- */
  sec.sectors = o => {
    o = o || {};
    const list = D().sectors; if (!list.length) return '';
    return `<section class="section alt" id="sectors"><div class="container">${head('Skill Sectors', 'Our Skill Development Sectors', 'Industry-aligned training across high-growth sectors. Select a sector to explore programs, highlights and related courses.')}
      <div class="grid g4">${list.map((s, i) => `<a class="card hover sector reveal d${i % 4 + 1} ${s.slug === 'it-ites' ? 'hl' : ''}" href="/sectors/${esc(s.slug)}">${M.sampleTag(s)}<div class="ico-box">${ic(s.icon || 'briefcase')}</div><h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p><span class="go">Explore ${arrow}</span></a>`).join('')}</div></div></section>`;
  };
  const IT_COURSES = ['Computer Fundamentals', 'Data Entry', 'Digital Literacy', 'Web Development', 'Digital Marketing', 'IT Support', 'Software Skills', 'Office Automation', 'Customer Relationship Management', 'Business Process Services', 'Emerging Digital Skills'];
  sec.it = () => `<section class="section dark" id="it-ites"><div class="container it-feature">
    <div class="reveal"><span class="eyebrow">Core Specialisation</span><h2>IT / ITeS – Our Flagship Sector</h2>
      <p class="lead">Digital skills open the widest doors for today's youth. Mascot Institute specialises in IT and ITeS training that takes learners from computer basics to job-ready, industry-relevant skills.</p>
      <div class="it-courses">${IT_COURSES.map(c => `<a href="/courses?q=${encodeURIComponent(c.split(' ')[0] + (c.split(' ')[1] ? ' ' + c.split(' ')[1] : ''))}">${ic('chip')}${esc(c)}</a>`).join('')}</div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">${btn('/sectors/it-ites', 'Explore IT / ITeS ' + arrow)}${btn('/courses?sector=' + encodeURIComponent('IT / ITES'), 'View IT Courses', 'btn-ghost')}</div></div>
    <div class="reveal d1">${M.slot('computerlab', 'Computer Lab', 'r-4x3', 'Students learning in the Mascot Institute computer lab')}
      <div class="code-card" aria-hidden="true"><div class="d"><i></i><i></i><i></i></div>&gt; <b>learn</b>(“digital skills”)<br>&gt; <b>practice</b>(“hands-on lab”)<br>&gt; <b>certify</b>(“industry aligned”)<br>&gt; <b>get_placed</b>() <span style="color:#6ee7a8">✔ career started</span></div></div></div></section>`;

  /* ---------- affiliated training partner strip ---------- */
  sec.affiliations = () => {
    const s = S(), names = s.affiliations || []; if (!names.length) return '';
    const slug = n => 'logo-' + String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return `<section class="aff"><div class="container"><div class="aff-box reveal"><h3>${esc(s.affiliationLabel || 'Affiliated Training Partner')}</h3>
      <div class="aff-list">${names.map(n => { const logo = M.media(slug(n)); return `<div class="aff-tile">${logo ? `<img src="${esc(logo)}" alt="${esc(n)} logo" loading="lazy">` : `<span>${esc(n)}</span>`}</div>`; }).join('')}</div>
      ${M.demo() ? `<p class="aff-note">${M.ph('[Upload the official NSDC, Skill India and BOSCH logos in Admin › Image Library]')}</p>` : ''}</div></div></section>`;
  };

  /* ---------- highlighted course banner ---------- */
  sec.spotlight = () => {
    const c = D().courses.find(x => x.spotlight); if (!c) return '';
    const fact = (l, v) => v ? `<div><small>${esc(l)}</small><b>${esc(v)}</b></div>` : '';
    const img = M.media('food-production') || M.media('practical') || '';
    return `<section class="spot" id="highlighted-course"><div class="container"><div class="spot-card reveal">
      <div class="spot-text"><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="chip o">Highlighted Course</span>${c.certification ? `<span class="chip g">${ic('shield')} ${esc(c.certification)}</span>` : ''}</div><h2>${esc(c.name)}</h2>
        <div class="spot-hours"><b>${esc(c.duration)}</b><span>${esc(c.sector || '')} programme</span></div>
        <p>${esc(c.summary)}</p>
        <div class="spot-facts">${fact('Certification', c.certification)}${fact('Mode', c.mode)}${fact('Location', c.location)}${fact('Eligibility', c.eligibility)}${fact('Placement', c.placement)}</div>
        <div class="spot-actions">${btn('/register?course=' + encodeURIComponent(c.name), 'Apply Now ' + arrow, 'btn-primary btn-lg', 'apply_click')}${btn('/enquiry?course=' + encodeURIComponent(c.name), 'Get Career Counseling', 'btn-white btn-lg')}${btn('/courses/' + esc(c.slug), 'Read More', 'btn-ghost btn-lg')}</div></div>
      <div class="spot-media">${M.pic(img, 'Food Production training', 'r-4x3', c.name + ' practical training at Mascot Institute', { zoom: false })}</div></div></div></section>${sec.affiliations()}`;
  };

  /* ---------- courses ---------- */
  sec.courseCard = c => `<article class="card hover course reveal">${M.sampleTag(c)}<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><span class="chip">${esc(c.sector || 'Course')}</span>${c.spotlight ? '<span class="chip o">Highlighted</span>' : (c.featured ? '<span class="chip o">Featured</span>' : '')}${/NSDC/i.test(c.certification || '') ? '<span class="chip g">NSDC Certified</span>' : ''}</div>
    <h3><a href="/courses/${esc(c.slug)}" style="color:inherit">${esc(c.name)}</a></h3>
    <dl class="facts"><div><dt>Duration</dt><dd>${esc(c.duration || '—')}</dd></div><div><dt>Eligibility</dt><dd>${esc(c.eligibility || '—')}</dd></div><div><dt>Training mode</dt><dd>${esc(c.mode || '—')}</dd></div><div><dt>Location</dt><dd>${esc(c.location || '—')}</dd></div><div><dt>Certification</dt><dd>${esc(c.certification || '—')}</dd></div><div><dt>Placement</dt><dd>${esc(c.placement || '—')}</dd></div></dl>
    <div class="actions">${btn('/register?course=' + encodeURIComponent(c.name), 'Apply Now', 'btn-primary btn-sm', 'apply_click')}${btn('/courses/' + esc(c.slug), 'Read More', 'btn-ghost btn-sm')}</div></article>`;
  sec.featured = () => {
    const all = D().courses; const f = all.filter(c => c.featured); const list = (f.length ? f : all).slice(0, 6);
    return `<section class="section" id="programs"><div class="container">${head('Featured Programs', 'Job-Oriented Programs Built for Employability', 'Practical, certified and placement-focused courses designed with industry needs in mind.')}
      ${list.length ? `<div class="grid g3">${list.map(sec.courseCard).join('')}</div>` : empty('Programs coming soon', 'Course details will be published here shortly.')}
      <div style="text-align:center;margin-top:36px">${btn('/courses', 'View All Courses ' + arrow, 'btn-blue')}</div></div></section>`;
  };

  /* ---------- government projects & partners ---------- */
  sec.govCard = g => `<article class="card hover reveal" style="padding:0;overflow:hidden">${M.pic(g.photo, 'Project photograph', 'r-16x9', g.title + ' – project activity photograph')}<div style="padding:22px"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><span class="chip">${esc(g.ministry || 'Government')}</span><span class="chip g">${ic('shield')} Verified</span></div><h3>${esc(g.title)}</h3>
    <div class="meta">${g.year ? `<span>${ic('calendar')}${esc(g.year)}</span>` : ''}${g.state ? `<span>${ic('pin')}${esc(g.state)}</span>` : ''}${g.candidates ? `<span>${ic('users')}${Number(g.candidates).toLocaleString('en-IN')} candidates</span>` : ''}</div>
    <p style="margin-top:10px">${esc(g.summary)}</p>${(g.outcomes || []).length ? `<ul class="ticks" style="grid-template-columns:1fr;margin:8px 0 0">${g.outcomes.map(o => `<li>${ic('check')}<span>${esc(o)}</span></li>`).join('')}</ul>` : ''}</div></article>`;
  sec.gov = full => {
    const list = D().govProjects, areas = (D().meta || {}).ministries || [];
    const shown = full ? list : list.slice(0, 3);
    const placeholders = M.demo() && !list.length ? `<div class="grid g4" style="margin-top:20px">${areas.map(a => `<div class="placeholder-note"><b>${esc(a)}</b><br><small>Placeholder – add a verified project with its official document in Admin › Government Projects. It will not appear publicly until verified.</small></div>`).join('')}</div>` : '';
    return `<section class="section alt" id="government"><div class="container">${head('Government Projects', 'Our Government Project Experience', 'Skill development projects delivered with government departments and schemes. Only projects supported by official documentation are displayed.')}
      ${shown.length ? `<div class="grid g3">${shown.map(sec.govCard).join('')}</div>` : (placeholders || empty('Project details are being compiled', 'Verified government project details, photographs and outcomes will be published here once official documentation is added.'))}
      ${full ? '' : `<div style="text-align:center;margin-top:34px">${btn('/government-projects', 'View Government Projects ' + arrow, 'btn-blue')}</div>`}</div></section>`;
  };
  sec.partners = (types, title, lead, id) => {
    const list = D().partners.filter(p => !types || types.includes(p.type));
    const names = ['NIIT Foundation', 'Wadhwani Foundation', 'Bosch India Foundation / Bosch', 'IBM', 'Other corporate and CSR partners'];
    return `<section class="section" id="${id || 'partners'}"><div class="container">${head('Partners', title, lead)}
      ${list.length ? `<div class="logos">${list.map(p => `<div class="logo-tile reveal">${p.logo ? `<img src="${esc(p.logo)}" alt="${esc(p.name)} logo" loading="lazy">` : esc(p.name)}</div>`).join('')}</div>`
        : (M.demo() ? `<div class="logos">${names.map(n => `<div class="logo-tile placeholder-note" style="border-style:dashed"><div>${esc(n)}<br><small style="font-weight:500;color:var(--muted)">Placeholder – hidden until verified</small></div></div>`).join('')}</div>` : empty('Partnerships', 'Our verified corporate and CSR partners will be showcased here.'))}
      <div style="text-align:center;margin-top:34px">${btn('/partner', 'Partner With Us ' + arrow, 'btn-primary btn-lg', 'cta_click')}</div></div></section>`;
  };

  /* ---------- infrastructure ---------- */
  const INFRA = [['infra-computer-lab', 'Computer Lab'], ['infra-smart-classroom', 'Smart Classroom'], ['infra-training-room', 'Training Room'], ['infra-practical-lab', 'Practical Lab'], ['infra-reception', 'Reception'],
    ['infra-counseling', 'Counseling Area'], ['infra-placement-cell', 'Placement Cell'], ['infra-library', 'Library'], ['infra-workshop', 'Workshop'], ['infra-student-activities', 'Student Activities']];
  sec.infra = () => `<section class="section alt" id="infrastructure"><div class="container">${head('Infrastructure', 'Training Infrastructure', 'Modern labs, classrooms and support spaces that give learners a real, practical learning environment.')}
    <div class="grid g4">${INFRA.map(([k, l], i) => `<figure class="tile reveal d${i % 4 + 1}" style="margin:0"><img src="${esc(M.media(k) || M.phSvg(l))}" alt="${esc(l)} at Mascot Institute training center" loading="lazy" width="800" height="600"><figcaption class="cap">${esc(l)}</figcaption></figure>`).join('')}</div></div></section>`;

  /* ---------- centers ---------- */
  M.mapSrc = q => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;
  sec.centerCard = (c, on) => `<button type="button" class="center ${on ? 'on' : ''}" data-center="${esc(c.id)}"><h3>${ic('pin')} ${esc(c.name)}</h3><p>${esc(c.address)}</p><p>${[c.city, c.district, c.state].filter(Boolean).map(esc).join(', ')}${c.pincode ? ' – ' + esc(c.pincode) : ''}</p></button>`;
  sec.centerDetail = c => {
    const phone = M.phoneOk(c.phone) ? `<a href="tel:${esc(M.tel(c.phone))}" data-track="call_click">${esc(c.phone)}</a>` : M.ph('[INSERT CENTER CONTACT NUMBER]');
    const mail = c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : M.ph('[INSERT CENTER EMAIL]');
    const row = (i, l, v) => v ? `<div>${ic(i)}<span><b>${l}:</b> ${v}</span></div>` : '';
    return `<div class="map-info"><h3>${esc(c.name)}</h3>
      <div class="kv">${row('pin', 'Address', esc(c.address) + ', ' + [c.city, c.district, c.state].filter(Boolean).map(esc).join(', ') + (c.pincode ? ' – ' + esc(c.pincode) : ''))}${row('phone', 'Phone', phone)}${row('mail', 'Email', mail)}</div>
      <p style="margin:14px 0 4px"><b>Courses offered</b></p><div class="tags">${(c.courses || []).length ? c.courses.map(x => `<span class="chip">${esc(x)}</span>`).join('') : (M.ph('[ADD COURSES OFFERED]') || '<span class="chip">Contact us for course availability</span>')}</div>
      <p style="margin:10px 0 4px"><b>Facilities</b></p><div class="tags">${(c.facilities || []).length ? c.facilities.map(x => `<span class="chip g">${esc(x)}</span>`).join('') : (M.ph('[ADD FACILITIES]') || '')}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">${btn('/register?center=' + encodeURIComponent(c.name), 'Apply Now', 'btn-primary btn-sm', 'apply_click')}<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapQuery || c.address)}">Open in Google Maps</a></div></div>`;
  };
  sec.centersPreview = () => {
    const list = D().centers;
    return `<section class="section" id="centers"><div class="container">${head('Training Centers', 'Find a Training Center Near You', 'Visit a Mascot Institute center to meet our counselors and see the training environment.')}
      ${list.length ? `<div class="grid g3">${list.slice(0, 3).map(c => `<div class="card hover reveal">${M.pic((c.photos || [])[0], 'Training center photo', 'r-16x9', c.name + ' building')}<h3 style="margin-top:16px">${esc(c.name)}</h3><p class="meta">${ic('pin')} ${esc([c.address, c.city, c.state].filter(Boolean).join(', '))}</p>${btn('/training-centers', 'Find Training Center', 'btn-ghost btn-sm')}</div>`).join('')}</div>` : empty('Centers', 'Training center details will be published here.')}
      <div style="text-align:center;margin-top:34px">${btn('/training-centers', 'Find Training Center ' + arrow, 'btn-blue')}</div></div></section>`;
  };

  /* ---------- placement, stories, testimonials ---------- */
  sec.placement = full => `<section class="section dark" id="placement"><div class="container">${head('Placement & Careers', 'Training to Employment', 'Every programme is designed around employability – from counselling and practical training to assessment, certification and placement support.')}
    ${sec.stats('placement', { dark: true })}
    <div class="proc" style="color:#dbe5ff">${['Counselling', 'Skill Training', 'Assessment', 'Certification', 'Placement Support'].map(x => `<div style="color:#dbe5ff">${x}</div>`).join('')}</div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:20px">${btn('/partner?interest=employer', 'For Employers – Hire Skilled Candidates', 'btn-primary btn-lg', 'cta_click')}${full ? '' : btn('/placement', 'Placement Details', 'btn-ghost btn-lg')}</div></div></section>`;
  sec.stories = () => {
    const list = D().stories;
    const steps = ['Before Training', 'Training Journey', 'Certification', 'Placement', 'Career Growth'];
    return `<section class="section alt" id="stories"><div class="container">${head('Success Stories', 'From Training to Career', 'Real journeys of learners who built their careers with Mascot Institute.')}
      ${list.length ? `<div class="grid g2">${list.map(s => `<article class="card story reveal">${M.sampleTag(s)}${M.pic(s.photo, 'Success story', 'r-3x4', s.name + ' – success story')}<div><span class="chip">${esc(s.course || '')}</span><h3 style="margin-top:8px">${esc(s.name)}</h3>
        <ol style="list-style:none;padding:0;margin:12px 0 0;display:grid;gap:10px">${[s.before, s.journey, s.certification, s.placement, s.growth].map((t, i) => t ? `<li style="display:flex;gap:10px"><span class="chip ${i === 3 ? 'g' : ''}" style="align-self:flex-start;white-space:nowrap">${steps[i]}</span><span style="font-size:.92rem">${esc(t)}</span></li>` : '').join('')}</ol></div></article>`).join('')}</div>`
        : empty('Success stories coming soon', 'We publish stories only with the written consent of the candidate.')}</div></section>`;
  };
  sec.testimonials = () => {
    const list = D().testimonials;
    return `<section class="section" id="testimonials"><div class="container">${head('Testimonials', 'What Our Learners Say')}
      ${list.length ? `<div class="grid g3">${list.map(t => {
        const yt = M.ytId(t.videoUrl);
        return `<article class="card t-card reveal">${M.sampleTag(t)}<q>${esc(t.quote)}</q>${yt ? `<a class="link-arrow" target="_blank" rel="noopener noreferrer" href="${esc(t.videoUrl)}">${ic('play')} Watch video testimonial</a>` : ''}
        <div class="who"><div class="avatar">${t.photo ? `<img src="${esc(t.photo)}" alt="${esc(t.name)}" loading="lazy">` : esc((t.name || '?')[0])}</div><div><b>${esc(t.name)}</b><div class="meta" style="display:block">${[t.course, t.center].filter(Boolean).map(esc).join(' · ')}${t.company ? `<br>${esc(t.company)}` : ''}</div></div></div></article>`;
      }).join('')}</div>` : empty('Testimonials', 'Genuine learner testimonials, published with consent, will appear here.')}</div></section>`;
  };

  /* ---------- activities, gallery, videos ---------- */
  sec.activityCard = a => `<article class="card hover act reveal">${M.sampleTag(a)}${M.pic(a.image, a.title, 'r-16x9', a.title + ' at Mascot Institute')}<div class="body"><span class="chip">${esc(a.category || '')}</span><h3 style="margin-top:8px">${esc(a.title)}</h3>
    <div class="meta"><span>${ic('calendar')}${esc(M.fmtDate(a.date) || (M.demo() ? 'Date to be added' : ''))}</span><span>${ic('pin')}${esc(a.location || (M.demo() ? 'Location to be added' : ''))}</span></div>${a.summary ? `<p style="margin:8px 0 0;font-size:.9rem;color:var(--muted)">${esc(a.summary)}</p>` : ''}</div></article>`;
  sec.activities = limit => {
    const list = D().activities.slice(0, limit || 99);
    return `<section class="section" id="activities"><div class="container">${head('Student Life', 'Student Life & Activities', 'Learning at Mascot goes beyond the classroom – workshops, counselling, job fairs, industry visits and community programs.')}
      ${list.length ? `<div class="grid g3">${list.map(sec.activityCard).join('')}</div>` : empty('Activities', 'Photos and updates from our activities will appear here.')}
      ${limit ? `<div style="text-align:center;margin-top:34px">${btn('/activities', 'All Activities ' + arrow, 'btn-blue')}</div>` : ''}</div></section>`;
  };
  const RATIOS = ['r-4x3', 'r-3x4', 'r-1x1', 'r-16x9', 'r-4x3', 'r-3x4'];
  sec.galleryItems = list => list.map((g, i) => `<button type="button" class="m-item reveal" data-lb="${i}" aria-label="View photo: ${esc(g.caption)}">${M.sampleTag(g)}${g.image ? `<img src="${esc(g.image)}" alt="${esc(g.alt || g.caption)}" loading="lazy" decoding="async" style="width:100%;height:auto;display:block">` : `<div class="${RATIOS[i % RATIOS.length]}" style="width:100%"><img src="${esc(M.phSvg(g.caption))}" alt="${esc(g.alt || g.caption)}" loading="lazy" style="width:100%;height:100%;object-fit:cover"></div>`}<span class="cap">${esc(g.caption)}</span></button>`).join('');
  M.lbItems = list => list.map(g => ({ src: g.image || M.phSvg(g.caption), cap: g.caption, date: g.date, loc: g.location, alt: g.alt }));
  sec.gallery = (limit, withFilters) => {
    const all = D().gallery, list = all.slice(0, limit || 999), cats = (D().meta || {}).galleryCategories || [];
    return `<section class="section alt" id="gallery"><div class="container">${head('Gallery', 'Photo Gallery', 'Moments from training, placements, events, workshops and projects.')}
      ${withFilters ? `<div class="pills" role="group" aria-label="Filter photos"><button class="pill-btn on" data-gcat="">All</button>${cats.filter(c => all.some(g => g.category === c)).map(c => `<button class="pill-btn" data-gcat="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : ''}
      ${all.length ? `<div class="masonry" id="gal-grid">${sec.galleryItems(list)}</div>` : empty('Gallery', 'Photographs will be added here soon.')}
      ${limit ? `<div style="text-align:center;margin-top:30px">${btn('/gallery', 'View Gallery ' + arrow, 'btn-blue')}</div>` : ''}</div></section>`;
  };
  sec.videoCard = v => {
    const yt = M.ytId(v.url), vm = M.vimeoId(v.url);
    let frame;
    if (v.file) frame = `<video controls preload="none" ${v.thumbnail ? `poster="${esc(v.thumbnail)}"` : ''}><source src="${esc(v.file)}"></video>`;
    else if (yt) frame = `<img src="https://i.ytimg.com/vi/${yt}/hqdefault.jpg" alt="${esc(v.title)}" loading="lazy" style="width:100%;height:100%;object-fit:cover"><button class="play" data-yt="${yt}" aria-label="Play video: ${esc(v.title)}"><span>${ic('play')}</span></button>`;
    else if (vm) frame = `<iframe src="https://player.vimeo.com/video/${vm}" loading="lazy" title="${esc(v.title)}" allowfullscreen></iframe>`;
    else frame = `<img src="${esc(v.thumbnail || M.phSvg('Video – add a YouTube link'))}" alt="${esc(v.title)}" style="width:100%;height:100%;object-fit:cover" loading="lazy">`;
    return `<article class="card vid reveal">${M.sampleTag(v)}<div class="frame">${frame}</div><div class="body"><span class="chip">${esc(v.category || 'Video')}</span><h3>${esc(v.title)}</h3></div></article>`;
  };
  sec.videos = () => {
    const list = D().videos, cats = (D().meta || {}).videoCategories || [];
    return `<section class="section" id="videos"><div class="container">${head('Video Gallery', 'Watch Mascot in Action', 'Training sessions, student testimonials, placement stories, events and messages from our leadership.')}
      ${list.length ? `<div class="pills"><button class="pill-btn on" data-vcat="">All</button>${cats.filter(c => list.some(v => v.category === c)).map(c => `<button class="pill-btn" data-vcat="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="grid g3" id="vid-grid">${list.map(sec.videoCard).join('')}</div>` : empty('Videos', 'Videos will be added here soon.')}</div></section>`;
  };

  /* ---------- news ---------- */
  sec.newsCard = n => `<a class="card hover news-card reveal" href="/news/${esc(n.slug)}">${M.sampleTag(n)}${M.pic(n.image, 'News photo', 'r-16x9', n.title)}<div class="body"><div class="meta"><span class="chip ${n.kind === 'Event' ? 'o' : ''}">${esc(n.kind === 'Event' ? 'Event' : n.category)}</span><span>${ic('calendar')}${esc(M.fmtDate(n.date))}</span></div><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p><span class="link-arrow" style="margin-top:auto">Read More ${arrow}</span></div></a>`;
  sec.news = limit => {
    const list = D().news.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, limit || 99);
    return `<section class="section" id="news"><div class="container">${head('News & Events', 'Latest News & Events', 'Updates on placement drives, job fairs, workshops, government programs and student achievements.')}
      ${list.length ? `<div class="grid g3">${list.map(sec.newsCard).join('')}</div>` : empty('News', 'News and events will be published here.')}
      ${limit ? `<div style="text-align:center;margin-top:34px">${btn('/news', 'All News & Events ' + arrow, 'btn-blue')}</div>` : ''}</div></section>`;
  };

  /* ---------- certificates ---------- */
  sec.certificates = () => {
    const list = D().certificates;
    return `<section class="section alt" id="certificates"><div class="container">${head('Recognition', 'Certificates & Accreditations', 'Registration, accreditation, partnership and training documents. Sensitive details are never published.')}
      ${list.length ? `<div class="grid g4">${list.map(c => `<article class="card cert reveal">${M.pic(c.preview, c.title, 'r-4x3', c.title)}<span class="chip">${esc(c.category)}</span><h3 style="margin-top:8px;font-size:1rem">${esc(c.title)}</h3><p class="meta" style="margin:0">${esc([c.issuer, M.fmtDate(c.date)].filter(Boolean).join(' · '))}</p>
        <div class="actions"><button class="btn btn-blue btn-sm" data-doc="${esc(c.file)}" data-title="${esc(c.title)}">${ic('eye')} View Certificate</button><a class="btn btn-ghost btn-sm" href="${esc(c.file)}" download>${ic('download')} Download Certificate</a></div></article>`).join('')}</div>`
        : empty('Documents', 'Verified certificates and accreditations will be published here after review.')}</div></section>`;
  };

  /* ---------- partnership CTA, contact ---------- */
  sec.ctaBand = () => `<section class="section" style="padding-block:clamp(40px,6vw,72px)"><div class="container"><div class="cta-band reveal"><div><h2>Partner With Mascot Institute</h2><p>Government agencies, CSR foundations, corporates, employers and institutions – let's build a skilled workforce together.</p></div>
    <div class="row">${btn('/partner', 'Partner With Us', 'btn-primary btn-lg')}${btn('/partner?interest=employer', 'Hire Skilled Candidates', 'btn-white btn-lg')}${btn('/enquiry', 'Get Career Counseling', 'btn-ghost btn-lg')}</div></div></div></section>`;

  sec.contactInfo = () => {
    const s = S();
    const row = (i, l, v) => v ? `<div class="contact-item"><span class="ico-box">${ic(i)}</span><div><b>${l}</b>${v}</div></div>` : '';
    const phone = M.phoneOk(s.phone) ? `<a href="tel:${esc(M.tel(s.phone))}" data-track="call_click">${esc(s.phone)}</a>` : M.ph('[INSERT OFFICIAL CONTACT NUMBER]');
    const mail = s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : M.ph('[INSERT OFFICIAL EMAIL ADDRESS]');
    const web = s.website ? `<a href="${/^https?:/.test(s.website) ? esc(s.website) : 'https://' + esc(s.website)}" target="_blank" rel="noopener noreferrer">${esc(s.website)}</a>` : M.ph('[INSERT OFFICIAL WEBSITE]');
    const others = D().centers.filter(c => !c.headquarters);
    return `<div class="contact-list">
      ${row('pin', 'Registered Office', `<div>${esc(s.siteName)}<br>${esc(s.address)}</div>`)}
      ${row('pin', 'Additional Centers', others.length ? others.map(c => `<div>${esc(c.name)} – ${esc(c.address)}, ${esc(c.city)}</div>`).join('') : M.ph('[INSERT TRAINING CENTER ADDRESSES]'))}
      ${row('phone', 'Phone', phone)}${row('mail', 'Email', mail)}${row('link', 'Website', web)}</div>
      <div class="quick"><a class="btn btn-primary" href="${esc(M.wa())}" ${M.wa().startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''} data-track="whatsapp_click">${ic('whatsapp')} WhatsApp</a>
      <a class="btn btn-blue ${M.phoneOk(s.phone) ? '' : 'disabled'}" href="${M.phoneOk(s.phone) ? 'tel:' + esc(M.tel(s.phone)) : '#'}" data-track="call_click">${ic('phone')} Call</a>
      <a class="btn btn-ghost ${s.email ? '' : 'disabled'}" href="${s.email ? 'mailto:' + esc(s.email) : '#'}">${ic('mail')} Email</a></div>
      <div class="socials" style="color:var(--navy)">${sec.socials(true)}</div>`;
  };
  sec.socials = dark => {
    const s = S(), keys = ['facebook', 'instagram', 'linkedin', 'youtube', 'twitter'];
    const lab = { facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', youtube: 'YouTube', twitter: 'X (Twitter)' };
    return keys.filter(k => s[k] || M.demo()).map(k => `<a href="${s[k] ? esc(s[k]) : '#'}" ${s[k] ? 'target="_blank" rel="noopener noreferrer"' : 'aria-disabled="true"'} aria-label="${lab[k]}" ${dark ? 'style="background:var(--sky);color:var(--blue)"' : ''}>${ic(k)}</a>`).join('')
      + (s.whatsapp || M.demo() ? `<a href="${esc(M.wa())}" aria-label="WhatsApp" ${dark ? 'style="background:var(--sky);color:var(--blue)"' : ''}>${ic('whatsapp')}</a>` : '');
  };
  sec.contactHome = () => `<section class="section alt" id="contact"><div class="container">${head('Contact', 'Get In Touch', 'Talk to a career counselor about courses, centers, partnerships or placements.')}
    <div class="contact-grid"><div class="reveal">${sec.contactInfo()}</div><div class="form-card reveal d1"><h3>Quick Enquiry</h3>${sec.enquiryForm('enq-home')}</div></div></div></section>`;

  /* ---------- forms ---------- */
  const courseNames = () => D().courses.map(c => c.name);
  sec.enquiryForm = id => {
    const q = M.q();
    return M.form(id, '/api/forms/enquiry', [
      { k: 'name', label: 'Name', req: 1, max: 100 }, { k: 'mobile', label: 'Mobile Number', type: 'tel', req: 1, max: 15 },
      { k: 'email', label: 'Email', type: 'email' }, { k: 'city', label: 'City', max: 80 },
      { k: 'state', label: 'State', type: 'select', opts: M.STATES, ph: 'Select state' },
      { k: 'course', label: 'Course Interested', type: courseNames().length ? 'select' : 'text', opts: courseNames(), ph: 'Select course', value: q.get('course') || '' },
      { k: 'sector', label: 'Sector', type: 'select', opts: D().sectors.map(s => s.name), ph: 'Select sector' },
      { k: 'qualification', label: 'Qualification', type: 'select', opts: M.QUALS, ph: 'Select qualification' },
      { k: 'center', label: 'Preferred Training Center', type: D().centers.length ? 'select' : 'text', opts: D().centers.map(c => c.name), ph: 'Select center', value: q.get('center') || '', full: 1 },
      { k: 'message', label: 'Message', type: 'textarea', full: 1 }
    ], { event: 'enquiry_submit', button: 'Submit Enquiry', ok: 'Thank you. Our career counselor will contact you shortly.' });
  };
  sec.registerForm = () => {
    const q = M.q();
    return M.form('reg-form', '/api/register', [
      { k: 'fullName', label: 'Full Name', req: 1, max: 100 }, { k: 'dob', label: 'Date of Birth', type: 'date', req: 1 },
      { k: 'gender', label: 'Gender', type: 'select', opts: ['Male', 'Female', 'Other'], req: 1 }, { k: 'mobile', label: 'Mobile', type: 'tel', req: 1, max: 15 },
      { k: 'email', label: 'Email', type: 'email' }, { k: 'qualification', label: 'Qualification', type: 'select', opts: M.QUALS, req: 1 },
      { k: 'address', label: 'Address', type: 'textarea', req: 1, full: 1, max: 400 },
      { k: 'state', label: 'State', type: 'select', opts: M.STATES, req: 1 }, { k: 'district', label: 'District', req: 1, max: 80 },
      { k: 'course', label: 'Course', type: courseNames().length ? 'select' : 'text', opts: courseNames(), req: 1, value: q.get('course') || '' },
      { k: 'center', label: 'Training Center', type: D().centers.length ? 'select' : 'text', opts: D().centers.map(c => c.name), value: q.get('center') || '' },
      { k: 'preferredLocation', label: 'Preferred Location', full: 1, max: 120 },
      { k: 'consent', type: 'check', req: 1, html: 'I confirm the details are correct and consent to Mascot Institute using them to contact me about training, as described in the <a href="/privacy-policy" target="_blank">Privacy Policy</a>.' }
    ], { event: 'registration_submit', button: 'Submit Registration', ok: 'Thank you for registering. Our team will contact you to confirm your admission.' });
  };
  sec.footer = () => {
    const s = S();
    const ql = [['About Us', '/about'], ['Programs', '/programs'], ['Training Centers', '/training-centers'], ['Placement', '/placement'], ['Gallery', '/gallery'], ['News', '/news'], ['Contact', '/contact']];
    const il = [['Privacy Policy', '/privacy-policy'], ['Terms & Conditions', '/terms'], ['Disclaimer', '/disclaimer'], ['Refund Policy', '/refund-policy'], ['Grievance Policy', '/grievance-policy'], ['Data Protection Policy', '/data-protection']];
    return `<footer class="footer"><div class="container"><div class="foot-grid">
      <div><span class="logo-chip"><img src="${esc(M.media('logo') || '/img/logo.png')}" alt="Mascot logo"></span><h4 style="padding-bottom:0;margin-bottom:10px">About Mascot</h4><p>${esc(s.siteName)} – skill development, vocational education and IT / ITeS training with placement support since 2011.</p><p class="tagline">${esc(s.tagline)}</p><div class="socials dark">${sec.socials()}</div></div>
      <div><h4>Quick Links</h4><ul>${ql.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
      <div><h4>Important Links</h4><ul>${il.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>
      <div><h4>Contact</h4><div class="kv"><div>${ic('pin')}<span>${esc(s.address)}</span></div>${M.phoneOk(s.phone) ? `<div>${ic('phone')}<a href="tel:${esc(M.tel(s.phone))}">${esc(s.phone)}</a></div>` : (M.demo() ? `<div>${ic('phone')}${M.ph('[INSERT OFFICIAL CONTACT NUMBER]')}</div>` : '')}${s.email ? `<div>${ic('mail')}<a href="mailto:${esc(s.email)}">${esc(s.email)}</a></div>` : (M.demo() ? `<div>${ic('mail')}${M.ph('[INSERT OFFICIAL EMAIL ADDRESS]')}</div>` : '')}</div></div>
      </div><div class="foot-bottom"><span>© 2026 ${esc(s.siteName)}. All Rights Reserved.</span><span>${esc(s.supportLine)}</span></div></div></footer>`;
  };
})(window.MI);
