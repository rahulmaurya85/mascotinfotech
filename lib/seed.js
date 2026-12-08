'use strict';
// Initial content. Anything marked sample:true is shown only in Setup/Preview mode
// (with a visible "Sample" tag) and is hidden automatically once the admin turns that mode off
// or edits and saves the item. Nothing unverified (projects, partners, testimonials,
// statistics) is ever published without verification/consent flags.
const crypto = require('crypto');
const id = () => crypto.randomBytes(6).toString('hex');
const now = new Date().toISOString();
const mk = (rows, extra = {}) => rows.map((r, i) => ({ id: id(), order: i + 1, published: true, createdAt: now, updatedAt: now, ...extra, ...r }));
const slug = s => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

module.exports = function seed() {
  const sectorRows = [
    ['IT / ITES', 'monitor', 'Digital literacy, computer applications, web, support and business process skills for the digital economy.',
      ['Computer Fundamentals', 'Data Entry', 'Digital Literacy', 'Web Development', 'Digital Marketing', 'IT Support']],
    ['Agriculture', 'leaf', 'Practical training for modern farming practices, allied activities and agri-enterprise.', ['Field practice', 'Modern techniques', 'Agri-entrepreneurship']],
    ['Apparel', 'shirt', 'Tailoring, garment making and apparel manufacturing skills with a focus on employability and self-employment.', ['Machine operation', 'Pattern making', 'Quality checking']],
    ['Beauty & Wellness', 'sparkle', 'Salon, beauty and wellness skills that open doors to employment and entrepreneurship, especially for women.', ['Hair & skin care', 'Makeup', 'Customer service']],
    ['BFSI', 'bank', 'Banking, financial services and insurance skills that prepare candidates for front-office and support roles.', ['Banking basics', 'Insurance', 'Financial literacy']],
    ['Retail', 'cart', 'Store operations, sales, customer handling and inventory skills for the fast-growing retail industry.', ['Sales associate', 'Inventory', 'Customer handling']],
    ['Healthcare', 'heart', 'Entry-level healthcare support and patient-care skills aligned to industry standards.', ['Patient care', 'Hygiene & safety', 'Clinical support']],
    ['Electronics', 'chip', 'Hands-on electronics, repair and servicing skills for manufacturing and service roles.', ['Mobile & device repair', 'Circuits', 'Servicing']],
    ['Green Jobs', 'sun', 'Skills for the green economy including renewable energy, sustainability and environment-friendly livelihoods.', ['Solar basics', 'Sustainability', 'Green livelihoods']],
    ['Tourism', 'plane', 'Hospitality, travel and tourism skills for guest-facing careers.', ['Front office', 'Guest service', 'Travel basics']],
    ['Food Processing', 'factory', 'Food processing, safety and quality skills for the growing food industry and micro-enterprises.', ['Food safety', 'Processing', 'Packaging']]
  ].map(([name, icon, summary, highlights]) => ({
    name, slug: slug(name), icon, summary, highlights,
    details: summary + '\n\nTraining is delivered through a blend of classroom learning and practical sessions, with counselling, certification support and placement assistance. Detailed curriculum, duration and eligibility for each course are listed on the Courses page and are updated by our team.'
  }));

  const courseRows = [
    ['Computer Fundamentals', 'IT / ITES', '3 Months', '8th Pass', 'Varanasi'], ['Data Entry Operator', 'IT / ITES', '3 Months', '10th Pass', 'Varanasi'],
    ['Digital Literacy', 'IT / ITES', '1 Month', '8th Pass', 'Varanasi'], ['Web Development', 'IT / ITES', '6 Months', '12th Pass', 'Varanasi'],
    ['Digital Marketing', 'IT / ITES', '4 Months', '12th Pass', 'Varanasi'], ['IT Support Technician', 'IT / ITES', '6 Months', '10th Pass', 'Varanasi'],
    ['Office Automation', 'IT / ITES', '3 Months', '10th Pass', 'Varanasi'], ['Customer Relationship Management', 'IT / ITES', '3 Months', '12th Pass', 'Varanasi'],
    ['Business Process Services (BPO)', 'IT / ITES', '3 Months', '12th Pass', 'Varanasi'], ['Emerging Digital Skills', 'IT / ITES', '3 Months', '12th Pass', 'Varanasi'],
    ['Assistant Beauty Therapist', 'Beauty & Wellness', '3 Months', '10th Pass', 'Varanasi'], ['Sewing Machine Operator', 'Apparel', '3 Months', '8th Pass', 'Varanasi'],
    ['Retail Sales Associate', 'Retail', '2 Months', '10th Pass', 'Varanasi'], ['Banking & Financial Services Basics', 'BFSI', '3 Months', '12th Pass', 'Varanasi']
  ].map(([name, sector, duration, eligibility, location], i) => ({
    name, slug: slug(name), sector, duration, eligibility, location, mode: 'Offline (Classroom)', certification: 'Certificate of completion', placement: 'Placement assistance',
    featured: i < 6, summary: `${name} is a job-oriented programme with practical training, assessment and placement support.`,
    outcomes: ['Industry-relevant practical skills', 'Soft-skills & career counselling', 'Certification and placement support']
  }));

  const data = {
    settings: {
      siteName: 'Mascot Institute of Information & Technology Society',
      tagline: 'Empowering Skills. Enabling Careers. Transforming Lives.',
      supportLine: "Building employable skills and creating opportunities for India's youth.",
      siteUrl: '', demoMode: true,
      heroHeadline: 'Empowering Youth Through Skills, Education & Opportunities',
      heroSub: "Building employable skills, creating career opportunities and contributing to India's skilled workforce since 2011.",
      aboutIntro: 'Mascot Institute of Information & Technology Society was established on 29 April 2011 with the objective of providing quality education, digital skills, vocational training and employment-oriented skill development.',
      aboutBody: 'For 16+ years the Society has worked in the skill development and education ecosystem and has trained more than 18,000 candidates till date across different sectors, with a particular specialisation in IT / ITeS. Our programmes are industry-aligned, placement-focused and designed to reach youth and women in rural and semi-urban communities.',
      aboutPoints: ['16+ years of experience', 'Skill development expertise', 'IT / ITeS specialization', 'Government project experience', 'Corporate / CSR partnerships',
        'Placement-oriented training', 'Industry-aligned courses', 'Youth and women empowerment', 'Rural and semi-urban outreach'],
      affiliationLabel: 'Affiliated Training Partner', affiliations: ['NSDC', 'Skill India', 'BOSCH'],
      founderName: 'Mr. Madan Mohan Verma', founderDesignation: 'Founder',
      founderQuote: 'Our mission is not only to train candidates, but to build confidence, competence and sustainable career opportunities.',
      founderMessage: '', founderExperience: '', founderJourney: '', founderCommitment: '',
      vision: 'To become a trusted organization for skill development, vocational education and employability by empowering youth with relevant knowledge, practical skills and career opportunities.',
      mission: 'To provide accessible, industry-oriented and employment-focused training while creating strong connections between learners, employers, government programs and industry partners.',
      address: 'B-32/111-K-G, Nariya, Saket Nagar, Varanasi - 221005 (Uttar Pradesh)',
      phone: '+91 9936333076', email: 'mascotinfotech@yahoo.com', website: '', whatsapp: '919936333076', whatsappMessage: 'Hello Mascot Institute, I would like to know about your skill development programs.',
      mapQuery: 'B-32/111-K-G, Nariya, Saket Nagar, Varanasi 221005, Uttar Pradesh',
      facebook: '', instagram: '', linkedin: '', youtube: '', twitter: '', gaId: '', gscVerification: '', metaPixelId: ''
    },

    sectors: mk(sectorRows),
    courses: mk(courseRows, { sample: true }).concat(mk([{
      name: 'Food Production', slug: 'food-production', sector: 'Tourism', duration: '240 Hours', eligibility: '', mode: 'Offline (Classroom)', certification: 'NSDC Certified Course',
      placement: 'Placement assistance', location: 'Varanasi', featured: true, spotlight: true,
      summary: 'Food Production is a 240-hour practical programme covering kitchen skills, food preparation and cooking techniques for careers in hospitality and food service.',
      outcomes: ['Hands-on kitchen and food preparation practice', 'Hygiene, safety and kitchen discipline', 'Career counselling and placement assistance']
    }]).map(c => ({ ...c, order: 0.5 }))),

    centers: mk([{
      name: 'Mascot Institute – Head Office, Varanasi', address: 'B-32/111-K-G, Nariya, Saket Nagar', city: 'Varanasi', district: 'Varanasi', state: 'Uttar Pradesh', pincode: '221005',
      courses: [], facilities: [], phone: '+91 9936333076', email: 'mascotinfotech@yahoo.com', mapQuery: 'B-32/111-K-G, Nariya, Saket Nagar, Varanasi 221005, Uttar Pradesh', photos: [], headquarters: true
    }]),

    govProjects: mk(['Ministry of Skill Development & Entrepreneurship', 'Ministry of Rural Development', 'Ministry of Textiles', 'Ministry of Tourism', 'Ministry of Minority Affairs',
      'Ministry of Food Processing Industries', 'State Government Skill Development Programs', 'Other Government Skill Development Schemes'].map(m => ({
      title: '[Project placeholder] ' + m, ministry: m, scheme: '', year: '', state: '', candidates: 0, summary: '', outcomes: [], photo: '', document: '', verified: false }))),

    partners: mk([['NIIT Foundation', 'CSR Partner'], ['Wadhwani Foundation', 'CSR Partner'], ['Bosch India Foundation / Bosch', 'CSR Partner'], ['IBM', 'Corporate Partner'],
      ['Other corporate and CSR partners', 'Corporate Partner']].map(([name, type]) => ({ name, type, logo: '', website: '', description: '', document: '', verified: false, logoPermission: false }))),

    gallery: mk([
      { caption: "Skill training classroom session", category: "Training", image: '/uploads/gallery-01.webp', alt: "Trainees attending a skill development training session in a classroom", date: '', location: '', published: true },
      { caption: "Trainees and trainers outside a skill training center", category: "Students", image: '/uploads/gallery-02.webp', alt: "Group of trainees and trainers outside a skill training center", date: '', location: '', published: true },
      { caption: "BRIDGE programme event", category: "CSR Activities", image: '/uploads/gallery-03.webp', alt: "Officials and trainers at a BRIDGE skill programme event supported by Bosch", date: '', location: '', published: true },
      { caption: "Trainees and trainers at a community skill training programme", category: "Students", image: '/uploads/gallery-04.webp', alt: "Women, men and persons with disabilities attending a community skill training programme", date: '', location: '', published: true },
      { caption: "Team members on a field visit", category: "Events", image: '/uploads/gallery-05.webp', alt: "Mascot Institute team members during a field visit", date: '', location: '', published: true },
      { caption: "Food production practical training", category: "Training", image: '/uploads/gallery-06.webp', alt: "Trainees in chef uniforms learning food production in a training kitchen", date: '', location: '', published: true },
      { caption: "Certificate and award distribution to trainees", category: "Events", image: '/uploads/gallery-07.webp', alt: "Trainees receiving certificates and mementos at a skill training award ceremony", date: '', location: '', published: true },
      { caption: "Industry visit by trainees to a printing plant", category: "Government Projects", image: '/uploads/gallery-08.webp', alt: "Skill trainees on an industry visit to a printing plant", date: '', location: '', published: true },
      { caption: "Training session in a large classroom", category: "Government Projects", image: '/uploads/gallery-09.webp', alt: "Large batch of skill trainees attending a classroom session", date: '', location: '', published: true },
      { caption: "Tablet distribution to trainees", category: "Government Projects", image: '/uploads/gallery-10.webp', alt: "Trainees holding tablets distributed during a skill training programme", date: '', location: '', published: true },
      { caption: "Trainees with BRIDGE programme kits", category: "CSR Activities", image: '/uploads/gallery-11.webp', alt: "Trainees in uniform holding BRIDGE programme training kits", date: '', location: '', published: true },
      { caption: "Trainees with their certificates", category: "Students", image: '/uploads/gallery-12.webp', alt: "Trainees including persons with disabilities holding their training certificates", date: '', location: '', published: true },
      { caption: "Certificate of Merit presentation at a skill council event", category: "Events", image: '/uploads/gallery-13.webp', alt: "Certificate of Merit being presented at a sector skill council event", date: '', location: '', published: true },
      { caption: "Trainer addressing students in a seminar", category: "Workshops", image: '/uploads/gallery-14.webp', alt: "Trainer addressing students during a seminar in a classroom", date: '', location: '', published: true },
      { caption: "Group event photograph (hidden \u2013 confirm this is your event)", category: "Events", image: '/uploads/gallery-15.webp', alt: "Group of participants holding an event banner", date: '', location: '', published: false }
    ]),

    videos: mk(['Organization Introduction', 'Training Highlights', 'Student Testimonial', 'Placement Story'].map((t, i) => ({
      title: 'Sample video – ' + t, category: ['Organization Introduction', 'Training Videos', 'Student Testimonials', 'Placement Stories'][i], url: '', file: '', thumbnail: '', date: '', description: 'Add a YouTube link in the admin panel.' })), { sample: true }),

    news: mk([['Sample article – Placement drive announcement', 'Placement Drives', 'Event'], ['Sample article – New batch admissions open', 'Training Events', 'News'],
      ['Sample article – Skill development workshop', 'Workshops', 'Event']].map(([title, category, kind]) => ({
      title, slug: slug(title), category, kind, date: new Date().toISOString().slice(0, 10), eventDate: '', location: '', image: '',
      summary: 'This is a sample news item. Replace it with your own announcement from the admin panel.',
      body: 'This is a sample article.\n\nUse the News & Events section of the admin panel to publish real news, events, job fairs and placement drives with photographs and a gallery.', gallery: [] })), { sample: true }),

    activities: mk([['Classroom Training', 'Classroom Training'], ['Practical Training', 'Practical Training'], ['Workshops', 'Workshops'], ['Seminars', 'Seminars'], ['Career Counseling', 'Career Counseling'],
      ['Guest Lectures', 'Guest Lectures'], ['Job Fairs', 'Job Fairs'], ['Placement Drives', 'Placement Drives'], ['Awareness Programs', 'Awareness Programs'],
      ['Women Empowerment Activities', 'Women Empowerment Activities'], ['Community Activities', 'Community Activities'], ['Industry Visits', 'Industry Visits'],
      ['Certification Programs', 'Certification Programs'], ['Cultural Activities', 'Cultural Activities'], ['National Days Celebrations', 'National Days Celebrations']].map(([title, category]) => ({
      title, category, date: '', location: '', image: '', summary: '' })), { sample: true }),

    testimonials: mk([{ name: 'Sample Student', course: 'Computer Fundamentals', center: 'Varanasi', company: 'Sample Company', consent: false,
      quote: 'Mascot Institute helped me develop the confidence and skills required to start my career.', photo: '', videoUrl: '' }], { sample: true }),

    stories: mk([{ name: 'Sample Story', course: 'Computer Fundamentals', center: 'Varanasi', before: 'Unemployed after school, unsure of next steps.',
      journey: 'Joined a job-oriented IT course with practical lab sessions.', certification: 'Completed assessment and certification.',
      placement: 'Placed with an employer after a placement drive.', growth: 'Growing into a supervisory role.', photo: '', consent: false }], { sample: true }),

    certificates: mk(['Registration Certificate', 'Accreditation Certificate', 'Partnership Certificate', 'Training Certificate', 'Award', 'Recognition Letter', 'Government Approval', 'CSR Partnership Certificate'].map(c => ({
      title: '[Placeholder] ' + c, category: c, issuer: '', date: '', file: '', preview: '', note: '', verified: false }))),

    jobs: mk(['Trainer', 'Mobilizer', 'Center Manager', 'MIS Executive', 'Placement Officer', 'Counselor', 'Project Manager', 'IT Trainer', 'Faculty', 'Administrative Staff'].map(title => ({
      title, location: 'Uttar Pradesh', type: 'Full-time', experience: '', qualification: '', summary: 'Join our skill development team. Share your profile through the application form.', openings: 0, lastDate: '' }))),

    timeline: mk([
      ['2011', 'Mascot Institute established', 'Mascot Institute of Information & Technology Society was established on 29 April 2011.'],
      ['2015+', 'Expansion of vocational and IT training', 'Expansion of vocational and IT training initiatives.'],
      ['2020', 'Strengthening partnerships', 'Strengthening of skill development partnerships and NSDC ecosystem engagement.'],
      ['2021–2024', 'Multi-sector expansion', 'Expansion across multiple sectors and government/corporate skill development initiatives.'],
      ['2024–2026', 'Digital skills & scale', 'Focus on digital skills, employability, industry partnerships and scalable skill development models.']
    ].map(([year, title, text]) => ({ year, title, text, image: '' }))),

    stats: mk([
      { label: 'Students Trained Till Date', group: 'home', value: 18000, suffix: '+', icon: 'cap', verified: true },
      { label: 'Candidates Trained Every Year', group: 'home', value: 3500, suffix: '+', icon: 'users', verified: true },
      { label: 'Years of Experience', group: 'home', value: 16, suffix: '+', icon: 'award', verified: true },
      { label: 'Skill Sectors', group: 'home', value: 0, text: 'Multiple', icon: 'briefcase', verified: true },
      { label: 'Projects', group: 'home', value: 0, text: 'Government & Corporate', icon: 'shield', verified: true },
      { label: 'Training', group: 'home', value: 0, text: 'Placement-Focused', icon: 'cap', verified: true },
      { label: 'Students Trained Till Date', group: 'placement', value: 18000, suffix: '+', icon: 'cap', verified: true },
      { label: 'Candidates Trained Every Year', group: 'placement', value: 3500, suffix: '+', icon: 'users', verified: true },
      { label: 'Candidates Assessed', group: 'placement', value: 0, suffix: '+', icon: 'shield', verified: false },
      { label: 'Candidates Certified', group: 'placement', value: 0, suffix: '+', icon: 'award', verified: false },
      { label: 'Candidates Placed', group: 'placement', value: 0, suffix: '+', icon: 'briefcase', verified: false },
      { label: 'Placement Partners', group: 'placement', value: 0, suffix: '+', icon: 'users', verified: false },
      { label: 'Job Fairs', group: 'placement', value: 0, suffix: '+', icon: 'briefcase', verified: false },
      { label: 'Employer Interviews', group: 'placement', value: 0, suffix: '+', icon: 'users', verified: false },
      { label: 'Years of Experience', group: 'achievements', value: 16, suffix: '+', icon: 'award', verified: true },
      { label: 'Students Trained Till Date', group: 'achievements', value: 18000, suffix: '+', icon: 'cap', verified: true },
      { label: 'Candidates Trained Every Year', group: 'achievements', value: 3500, suffix: '+', icon: 'users', verified: true },
      { label: 'Skill Sectors', group: 'achievements', value: 11, suffix: '', icon: 'briefcase', verified: true },
      { label: 'Training Centers', group: 'achievements', value: 0, suffix: '+', icon: 'cap', verified: false },
      { label: 'Government Projects', group: 'achievements', value: 0, suffix: '+', icon: 'shield', verified: false },
      { label: 'Corporate Partnerships', group: 'achievements', value: 0, suffix: '+', icon: 'users', verified: false },
      { label: 'Placement Achievements', group: 'achievements', value: 0, suffix: '+', icon: 'briefcase', verified: false },
      { label: 'Certifications', group: 'achievements', value: 0, suffix: '+', icon: 'award', verified: false }
    ]),

    enquiries: [], registrations: [], applications: [], users: [], media: { founder: '/uploads/founder.webp', 'food-production': '/uploads/food-production.webp', 'hero-1': '/uploads/hero-1.webp', 'hero-2': '/uploads/hero-2.webp', 'hero-3': '/uploads/hero-3.webp', computerlab: '/uploads/hero-2.webp' },
    analytics: { views: {}, pages: {}, events: {} }
  };
  return data;
};
