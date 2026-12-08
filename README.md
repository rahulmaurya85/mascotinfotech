# Mascot Institute of Information & Technology Society – Website & Admin Portal

Database-driven website with CMS/admin panel. Node.js 18+ (no external database needed).

## Run it
```
npm install
npm start                 # http://localhost:3000   admin: http://localhost:3000/admin
```
First start prints a one-time admin login. To choose your own:
`ADMIN_EMAIL=you@domain.in ADMIN_PASSWORD='Strong#Pass123' npm start`
Forgot it? `npm run reset-admin`

## Before going live (checklist)
1. Sign in at /admin and change the password (My Account).
2. **Site Settings**: phone, email, website, WhatsApp number (e.g. 919876543210), social links,
   founder message, Google Analytics / Search Console / Meta Pixel IDs, and the public site URL.
3. **Image Library**: upload the real logo/founder/classroom/lab/etc. photographs (auto-optimised).
4. Add real courses, centers, news, gallery, videos. Sample items are tagged "Sample" and vanish when edited/saved.
5. Government projects, partners, certificates: upload the official document, then tick *Verified*.
   Unverified items are never sent to the public site. Partner logos also need written permission.
6. Testimonials / success stories: tick *consent* only with the candidate's written consent.
7. Turn OFF "Setup / Preview mode" (Site Settings > General) – this hides placeholders & sample content.
8. Have a legal adviser review the policy pages (template text in public/js/pages.js, POL).

## Production deployment
```
NODE_ENV=production PORT=3000 TRUST_PROXY=1 SITE_URL=https://www.yourdomain.in node server.js
```
Run behind Nginx/Caddy/Cloudflare with HTTPS (use a process manager such as pm2/systemd).
Back up regularly: `data/` (database + keys – keep `.secrets.json` safe: it decrypts student data),
`uploads/`, `private/resumes/`. Daily automatic copies of the database are kept in `data/backups`.
Uploads/CDN: `/uploads` has 30-day immutable caching, so a CDN can sit in front directly.
Moving to PostgreSQL/MongoDB later only requires replacing `lib/db.js`.

## Roles
superadmin (all) · editor (website content & uploads) · counselor (enquiries, registrations, applications) · viewer (read-only)

## Security built in
bcrypt passwords, signed httpOnly session cookies, lockout + rate limiting, CSRF header check, strict CSP/Helmet,
server-verified single-use CAPTCHA + honeypot + rate limits, schema validation of every field,
file type checked by content (not extension), random upload names, resumes stored privately,
student personal fields encrypted at rest (AES-256-GCM), CSV export protected against formula injection.

## SEO
Per-page titles/meta/canonical/Open Graph, Organization + LocalBusiness + Course JSON-LD, /sitemap.xml, /robots.txt,
clean URLs, alt text on every image, server-rendered content bootstrap.
