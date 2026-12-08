'use strict';
// Single source of truth for every editable collection. The admin panel builds its
// forms from this file and the server validates every write against it.

const text = (k, label, o = {}) => ({ k, t: 'text', label, ...o });
const area = (k, label, o = {}) => ({ k, t: 'area', label, ...o });
const num = (k, label, o = {}) => ({ k, t: 'number', label, ...o });
const sel = (k, label, opts, o = {}) => ({ k, t: 'select', label, opts, ...o });
const bool = (k, label, o = {}) => ({ k, t: 'bool', label, ...o });
const img = (k, label, o = {}) => ({ k, t: 'image', label, ...o });
const file = (k, label, o = {}) => ({ k, t: 'file', label, ...o });
const date = (k, label, o = {}) => ({ k, t: 'date', label, ...o });
const url = (k, label, o = {}) => ({ k, t: 'url', label, ...o });
const mail = (k, label, o = {}) => ({ k, t: 'email', label, ...o });
const list = (k, label, o = {}) => ({ k, t: 'list', label, help: 'One item per line', ...o });
const imgs = (k, label, o = {}) => ({ k, t: 'images', label, help: 'One image URL per line (use the upload button to add)', ...o });

const LISTS = {
  icons: ['monitor', 'leaf', 'shirt', 'sparkle', 'bank', 'cart', 'heart', 'chip', 'sun', 'plane', 'factory', 'users', 'briefcase', 'cap', 'award', 'shield'],
  galleryCategories: ['Training', 'Students', 'Placement', 'Events', 'Workshops', 'Job Fairs', 'Infrastructure', 'Government Projects', 'CSR Activities'],
  videoCategories: ['Training Videos', 'Student Testimonials', 'Placement Stories', 'Events', 'Workshops', 'Founder Messages', 'Organization Introduction', 'Government Project Activities'],
  newsCategories: ['Organization News', 'Skill Development', 'Government Programs', 'Training Events', 'Placement Drives', 'Job Fairs', 'Workshops', 'Student Achievements', 'CSR Activities'],
  activityCategories: ['Classroom Training', 'Practical Training', 'Workshops', 'Seminars', 'Career Counseling', 'Guest Lectures', 'Job Fairs', 'Placement Drives', 'Awareness Programs', 'Women Empowerment Activities', 'Community Activities', 'Industry Visits', 'Certification Programs', 'Cultural Activities', 'National Days Celebrations'],
  certificateCategories: ['Registration Certificate', 'Accreditation Certificate', 'Partnership Certificate', 'Training Certificate', 'Award', 'Recognition Letter', 'Government Approval', 'CSR Partnership Certificate', 'Annual Report', 'Brochure'],
  ministries: ['Ministry of Skill Development & Entrepreneurship', 'Ministry of Rural Development', 'Ministry of Textiles', 'Ministry of Tourism', 'Ministry of Minority Affairs', 'Ministry of Food Processing Industries', 'State Government Skill Development Programs', 'Other Government Skill Development Schemes'],
  partnerTypes: ['Corporate Partner', 'CSR Partner', 'Placement Partner', 'Training Partner', 'Technology Partner', 'Institutional Partner'],
  jobTypes: ['Full-time', 'Part-time', 'Contract', 'Project-based'],
  modes: ['Offline (Classroom)', 'Online', 'Blended'],
  statGroups: ['home', 'placement', 'achievements'],
  enquiryTypes: ['enquiry', 'contact', 'partner', 'employer'],
  statuses: ['New', 'Contacted', 'In Progress', 'Enrolled', 'Closed']
};

/* Media slots: every photograph the brief asks for, with a placeholder until uploaded. */
const MEDIA_SLOTS = [
  { group: 'Brand & Leadership', items: [
    ['logo', 'Organization Logo'], ['founder', 'Founder Photo – Mr. Madan Mohan Verma'], ['leadership', 'Chairman / Leadership Photos'], ['logo-nsdc', 'Affiliation logo – NSDC (official, authorised use only)'], ['logo-skill-india', 'Affiliation logo – Skill India (official, authorised use only)'], ['logo-bosch', 'Affiliation logo – BOSCH (official, authorised use only)']] },
  { group: 'Homepage Hero', items: [
    ['hero-1', 'Hero – Indian youth learning computers'], ['hero-2', 'Hero – Trainer teaching students'], ['hero-3', 'Hero – Women skill development / rural youth']] },
  { group: 'Training', items: [
    ['classroom', 'Training Classroom'], ['computerlab', 'Computer Lab'], ['students', 'Students'], ['trainers', 'Trainers'], ['practical', 'Practical Training'],
    ['food-production', 'Food Production course photo'], ['workshops', 'Workshops'], ['seminars', 'Seminars'], ['industry-visits', 'Industry Visits'], ['women-empowerment', 'Women Empowerment Programs'], ['rural-training', 'Rural Training']] },
  { group: 'Placement & Projects', items: [
    ['placement-drive', 'Placement Drives'], ['job-fair', 'Job Fairs'], ['gov-activity', 'Government Project Activities'], ['csr-activity', 'Corporate / CSR Activities'], ['success-stories', 'Student Success Stories']] },
  { group: 'Recognition', items: [
    ['certificates', 'Certificates'], ['awards', 'Awards']] },
  { group: 'Infrastructure', items: [
    ['center-building', 'Training Center Building'], ['reception', 'Reception'], ['infrastructure', 'Infrastructure (general)'],
    ['infra-computer-lab', 'Infra – Computer Lab'], ['infra-smart-classroom', 'Infra – Smart Classroom'], ['infra-training-room', 'Infra – Training Room'],
    ['infra-practical-lab', 'Infra – Practical Lab'], ['infra-reception', 'Infra – Reception'], ['infra-counseling', 'Infra – Counseling Area'],
    ['infra-placement-cell', 'Infra – Placement Cell'], ['infra-library', 'Infra – Library'], ['infra-workshop', 'Infra – Workshop'], ['infra-student-activities', 'Infra – Student Activities']] },
  { group: 'Events', items: [
    ['events', 'Events'], ['national-days', 'National Day Celebrations'], ['about', 'About section photo'], ['timeline-2011', 'Timeline – 2011'], ['timeline-2015', 'Timeline – 2015+'],
    ['timeline-2020', 'Timeline – 2020'], ['timeline-2021', 'Timeline – 2021–2024'], ['timeline-2024', 'Timeline – 2024–2026']] }
];

const COLLECTIONS = {
  sectors: { label: 'Skill Sectors', kind: 'content', title: 'name', cols: ['name', 'icon', 'published'], fields: [
    text('name', 'Sector name', { req: 1, max: 100 }), text('slug', 'URL slug (auto)', { max: 80 }),
    sel('icon', 'Icon', LISTS.icons), area('summary', 'Short summary', { max: 400 }), area('details', 'Detailed description', { max: 6000 }),
    list('highlights', 'Key highlights'), img('image', 'Sector photo')] },

  courses: { label: 'Courses', kind: 'content', title: 'name', cols: ['name', 'sector', 'duration', 'location', 'published'], fields: [
    text('name', 'Course name', { req: 1, max: 150 }), text('slug', 'URL slug (auto)', { max: 80 }), sel('sector', 'Sector', 'ref:sectors'),
    text('duration', 'Duration (e.g. 3 Months)', { max: 60 }), text('eligibility', 'Eligibility', { max: 200 }), sel('mode', 'Training mode', LISTS.modes),
    text('certification', 'Certification', { max: 200 }), text('placement', 'Placement assistance', { max: 120 }), text('location', 'Location', { max: 150 }),
    area('summary', 'Summary', { max: 1500 }), list('outcomes', 'Learning outcomes'), bool('featured', 'Show in Featured Programs'), bool('spotlight', 'Highlight in the homepage banner (first highlighted course is shown)')] },

  centers: { label: 'Training Centers', kind: 'content', title: 'name', cols: ['name', 'city', 'district', 'state', 'published'], fields: [
    text('name', 'Center name', { req: 1, max: 150 }), area('address', 'Address', { req: 1, max: 400 }), text('city', 'City', { max: 80 }),
    text('district', 'District', { max: 80 }), text('state', 'State', { max: 80 }), text('pincode', 'PIN code', { max: 10 }),
    list('courses', 'Courses offered'), list('facilities', 'Facilities'), text('phone', 'Contact number', { max: 30 }), mail('email', 'Email'),
    text('mapQuery', 'Google Maps search text (defaults to address)', { max: 300 }), imgs('photos', 'Photos'), bool('headquarters', 'Head office')] },

  govProjects: { label: 'Government Projects', kind: 'content', title: 'title', cols: ['title', 'ministry', 'verified', 'published'],
    requires: { verified: 'document' }, fields: [
    text('title', 'Project / scheme title', { req: 1, max: 200 }), sel('ministry', 'Department / Ministry', LISTS.ministries), text('scheme', 'Scheme name', { max: 200 }),
    text('year', 'Year / period', { max: 40 }), text('state', 'State / location', { max: 100 }), num('candidates', 'Candidates trained (verified)'),
    area('summary', 'Project summary', { max: 2000 }), list('outcomes', 'Outcomes'), img('photo', 'Project photograph'),
    file('document', 'Official document (sworn proof: sanction letter / completion certificate)'),
    bool('verified', 'VERIFIED – supported by the uploaded official document (required to appear on the public site)')] },

  partners: { label: 'Partners', kind: 'content', title: 'name', cols: ['name', 'type', 'verified', 'published'],
    requires: { verified: 'document' }, fields: [
    text('name', 'Partner name', { req: 1, max: 150 }), sel('type', 'Partner type', LISTS.partnerTypes), img('logo', 'Logo'), url('website', 'Website'),
    area('description', 'Description of the partnership', { max: 800 }), file('document', 'Permission / authorisation letter'),
    bool('verified', 'VERIFIED – partnership is documented (required to appear publicly)'), bool('logoPermission', 'Written permission to display logo received')] },

  gallery: { label: 'Photo Gallery', kind: 'content', title: 'caption', cols: ['caption', 'category', 'date', 'published'], fields: [
    text('caption', 'Caption', { req: 1, max: 200 }), sel('category', 'Category', LISTS.galleryCategories), img('image', 'Photograph'),
    text('alt', 'SEO alt text', { max: 200 }), date('date', 'Date'), text('location', 'Location', { max: 150 })] },

  videos: { label: 'Video Gallery', kind: 'content', title: 'title', cols: ['title', 'category', 'date', 'published'], fields: [
    text('title', 'Title', { req: 1, max: 200 }), sel('category', 'Category', LISTS.videoCategories), url('url', 'YouTube / Vimeo URL'),
    file('file', 'Or upload a video file (MP4/WebM)'), img('thumbnail', 'Thumbnail'), date('date', 'Date'), area('description', 'Description', { max: 600 })] },

  news: { label: 'News & Events', kind: 'content', title: 'title', cols: ['title', 'category', 'date', 'published'], fields: [
    text('title', 'Title', { req: 1, max: 200 }), text('slug', 'URL slug (auto)', { max: 80 }), sel('category', 'Category', LISTS.newsCategories),
    sel('kind', 'Type', ['News', 'Event']), date('date', 'Publish date'), date('eventDate', 'Event date (events only)'), text('location', 'Location', { max: 150 }),
    img('image', 'Featured image'), area('summary', 'Summary', { max: 500 }), area('body', 'Full article (blank line = new paragraph)', { max: 20000 }),
    imgs('gallery', 'Article gallery')] },

  activities: { label: 'Student Life & Activities', kind: 'content', title: 'title', cols: ['title', 'category', 'date', 'published'], fields: [
    text('title', 'Title', { req: 1, max: 200 }), sel('category', 'Category', LISTS.activityCategories), date('date', 'Date'), text('location', 'Location', { max: 150 }),
    img('image', 'Photograph'), area('summary', 'Summary', { max: 500 })] },

  testimonials: { label: 'Testimonials', kind: 'content', title: 'name', cols: ['name', 'course', 'company', 'consent', 'published'],
    requires: { consent: null }, fields: [
    text('name', 'Student name', { req: 1, max: 100 }), img('photo', 'Student photo'), text('course', 'Course', { max: 150 }), text('center', 'Training center', { max: 150 }),
    text('company', 'Job / company', { max: 150 }), area('quote', 'Testimonial', { req: 1, max: 800 }), url('videoUrl', 'Video testimonial URL'),
    bool('consent', 'Written consent obtained from the candidate (required to publish)')] },

  stories: { label: 'Success Stories', kind: 'content', title: 'name', cols: ['name', 'course', 'consent', 'published'], fields: [
    text('name', 'Name', { req: 1, max: 100 }), img('photo', 'Photograph'), text('course', 'Course', { max: 150 }), text('center', 'Center', { max: 150 }),
    area('before', 'Before training', { max: 500 }), area('journey', 'Training journey', { max: 500 }), area('certification', 'Certification', { max: 300 }),
    area('placement', 'Placement', { max: 300 }), area('growth', 'Career growth', { max: 500 }),
    bool('consent', 'Written consent obtained from the candidate (required to publish)')] },

  certificates: { label: 'Certificates & Documents', kind: 'content', title: 'title', cols: ['title', 'category', 'verified', 'published'], fields: [
    text('title', 'Title', { req: 1, max: 200 }), sel('category', 'Category', LISTS.certificateCategories), text('issuer', 'Issued by', { max: 200 }), date('date', 'Date'),
    file('file', 'Document (PDF or image) – remove bank details / personal IDs first', { req: 1 }), img('preview', 'Preview image'), area('note', 'Note', { max: 400 }),
    bool('verified', 'Reviewed – safe to publish (no confidential data)')] },

  jobs: { label: 'Career Vacancies', kind: 'content', title: 'title', cols: ['title', 'location', 'type', 'published'], fields: [
    text('title', 'Position', { req: 1, max: 150 }), text('location', 'Location', { max: 150 }), sel('type', 'Type', LISTS.jobTypes), text('experience', 'Experience', { max: 100 }),
    text('qualification', 'Qualification', { max: 200 }), area('summary', 'Role summary', { max: 1200 }), num('openings', 'Openings'), date('lastDate', 'Last date to apply')] },

  timeline: { label: 'Journey Timeline', kind: 'content', title: 'year', cols: ['year', 'title', 'published'], fields: [
    text('year', 'Year / period', { req: 1, max: 40 }), text('title', 'Heading', { max: 150 }), area('text', 'Description', { max: 800 }), img('image', 'Photograph')] },

  stats: { label: 'Statistics & Counters', kind: 'content', title: 'label', cols: ['label', 'group', 'value', 'verified', 'published'], fields: [
    text('label', 'Label', { req: 1, max: 120 }), sel('group', 'Shown in', LISTS.statGroups), num('value', 'Number'), text('suffix', 'Suffix (e.g. +)', { max: 6 }),
    text('text', 'Text instead of a counter (e.g. Multiple)', { max: 60 }), sel('icon', 'Icon', LISTS.icons), bool('verified', 'VERIFIED – I can prove this number (required to appear)')] },

  enquiries: { label: 'Enquiries & Contact Messages', kind: 'submission', title: 'name', pii: ['mobile', 'email'], cols: ['createdAt', 'type', 'name', 'mobile', 'course', 'status'],
    fields: [text('type', 'Type'), text('name', 'Name'), text('mobile', 'Mobile'), text('email', 'Email'), text('city', 'City'), text('state', 'State'), text('org', 'Organisation'),
      text('course', 'Course'), text('sector', 'Sector'), text('qualification', 'Qualification'), text('center', 'Preferred center'), text('subject', 'Subject'), area('message', 'Message'),
      sel('status', 'Status', LISTS.statuses), area('notes', 'Internal notes')], editable: ['status', 'notes'] },

  registrations: { label: 'Student Registrations', kind: 'submission', title: 'fullName', pii: ['dob', 'mobile', 'email', 'address'],
    cols: ['createdAt', 'fullName', 'mobile', 'course', 'center', 'status'],
    fields: [text('fullName', 'Full name'), text('dob', 'Date of birth'), text('gender', 'Gender'), text('mobile', 'Mobile'), text('email', 'Email'), area('address', 'Address'),
      text('state', 'State'), text('district', 'District'), text('qualification', 'Qualification'), text('course', 'Course'), text('center', 'Center'),
      text('preferredLocation', 'Preferred location'), sel('status', 'Status', LISTS.statuses), area('notes', 'Internal notes')], editable: ['status', 'notes'] },

  applications: { label: 'Job Applications', kind: 'submission', title: 'name', pii: ['mobile', 'email'], cols: ['createdAt', 'name', 'position', 'location', 'mobile', 'status'],
    fields: [text('name', 'Name'), text('mobile', 'Mobile'), text('email', 'Email'), text('qualification', 'Qualification'), text('experience', 'Experience'),
      text('location', 'Preferred location'), text('position', 'Position applied'), text('resume', 'Resume file'), sel('status', 'Status', LISTS.statuses), area('notes', 'Internal notes')],
    editable: ['status', 'notes'] }
};

const SETTINGS = [
  { group: 'General', fields: [text('siteName', 'Organization name', { max: 150 }), text('tagline', 'Brand tagline', { max: 150 }), text('supportLine', 'Supporting line', { max: 200 }),
    url('siteUrl', 'Public website address (for SEO / sitemap)'), bool('demoMode', 'Setup / Preview mode – shows sample content and bracketed placeholders. TURN OFF before launch.')] },
  { group: 'Affiliations', fields: [text('affiliationLabel', 'Heading (e.g. Affiliated Training Partner)', { max: 80 }), list('affiliations', 'Organisations (one per line). Upload each official logo in Image Library, only where you are authorised to use it.')] },
  { group: 'Homepage', fields: [text('heroHeadline', 'Hero headline', { max: 200 }), area('heroSub', 'Hero sub-headline', { max: 400 })] },
  { group: 'About', fields: [area('aboutIntro', 'About – opening paragraph', { max: 2000 }), area('aboutBody', 'About – second paragraph', { max: 2000 }), list('aboutPoints', 'About – key strengths')] },
  { group: 'Founder', fields: [text('founderName', 'Founder name', { max: 100 }), text('founderDesignation', 'Designation', { max: 100 }), area('founderQuote', 'Founder quotation', { max: 500 }),
    area('founderMessage', 'Founder message (supplied/approved by the founder)', { max: 3000 }), area('founderExperience', 'Experience', { max: 2000 }),
    area('founderJourney', 'Skill development journey', { max: 2000 }), area('founderCommitment', 'Commitment to youth employment, education & entrepreneurship', { max: 2000 })] },
  { group: 'Vision & Mission', fields: [area('vision', 'Vision', { max: 800 }), area('mission', 'Mission', { max: 800 })] },
  { group: 'Contact', fields: [area('address', 'Registered office address', { max: 400 }), text('phone', 'Official phone', { max: 30 }), mail('email', 'Official email'),
    text('website', 'Official website', { max: 200 }), text('whatsapp', 'WhatsApp number (digits with country code, e.g. 919876543210)', { max: 20 }),
    text('whatsappMessage', 'WhatsApp default message', { max: 300 }), text('mapQuery', 'Google Maps search text', { max: 300 })] },
  { group: 'Social Media', fields: [url('facebook', 'Facebook'), url('instagram', 'Instagram'), url('linkedin', 'LinkedIn'), url('youtube', 'YouTube'), url('twitter', 'X / Twitter')] },
  { group: 'Analytics & Tracking', fields: [text('gaId', 'Google Analytics 4 ID (G-XXXXXXXXXX)', { max: 30 }), text('gscVerification', 'Google Search Console verification code', { max: 120 }),
    text('metaPixelId', 'Meta Pixel ID', { max: 30 })] }
];

module.exports = { LISTS, COLLECTIONS, SETTINGS, MEDIA_SLOTS };
