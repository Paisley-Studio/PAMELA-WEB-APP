# Pamela Robinson · Fusion Force LLC: website, client portal & admin

**https://pamela-fusionforce.com** · Built and maintained by **Keypole Technologies** (`/keypole`)

Public website, booking requests, newsletter (with the free eBook), a **client portal** and a full
**admin** for Pamela Robinson, The Executive Identity Architect (Fusion Force LLC, Schnecksville, PA).

Stack: HTML + CSS + vanilla JavaScript (no build step) · **Firebase** Auth + Firestore + Analytics
(project `pamela-1b553`) · **Cloudflare Pages** + Worker API (`/api/*`) · **Cloudflare R2** for files.
Design: the Topview design system (Quicksand, pills, portrait hero, reveals, dark mode, workspace shell)
in Pamela's colours: royal blue `#053E91`, deep blue `#042C6B`, navy `#181D38`, champagne gold `#C9A86A`.

## Folders

| Folder | What it is |
|---|---|
| `public/` | The website (deployed). `src/site` public pages · `src/portal` client portal · `src/admin` admin · `styles/` · `assets/` (images, PDFs) |
| `functions/` | Cloudflare Pages Functions: SEO middleware, `/sitemap.xml`, `/rss.xml`, and `/api/*` → `worker/` |
| `worker/` | The API: booking requests, newsletter, client portal & messages, uploads, team accounts, setup |
| `media-originals/` | Every image and PDF from the old site, kept as originals (not deployed). The 15–23 MB Expressions camera files are git-ignored: back them up elsewhere |
| `tools/` | `check.mjs` (static checks) · `preview.mjs` (static preview server) |

## Pages

| Public | Client portal | Admin |
|---|---|---|
| `/` · `/about` · `/speaking` · `/speaking/:slug` · `/events` · `/events/:slug` · `/expressions` · `/media` · `/videos` · `/books` · `/insights` · `/insights/:id` · `/newsletter` · `/testimonials` · `/contact` · `/privacy` · `/terms` | `/signin` · `/register` · `/portal` · `/portal/requests` · `/portal/messages` · `/portal/resources` · `/portal/profile` | `/admin/signin` · `/admin` · `/admin/analytics` · `/admin/requests` · `/admin/messages` · `/admin/clients` · `/admin/subscribers` · `/admin/content` (incl. SEO & FAQs) · `/admin/speaking` · `/admin/events` · `/admin/expressions` · `/admin/partners` · `/admin/books` · `/admin/newsletters` · `/admin/testimonials` · `/admin/press` · `/admin/videos` · `/admin/gallery` · `/admin/insights` · `/admin/media` · `/admin/team` · `/admin/activity` · `/admin/account` |

Everything on the public site can be added, edited, hidden or deleted from the admin. Every change is
recorded in the activity log.

**Videos:** in **Admin → Videos** paste a YouTube link. The newest (or pinned) video plays muted in the site's own
player on the home page and `/media`; visitors tap the mic for sound.

## Roles

- **admin**: everything (content, SEO, speaking topics, books, FAQs, team, activity log).
- **staff**: requests, client messages, clients, subscribers, events, partners, newsletters, testimonials, press, gallery, insights, media.
- **client**: their own portal only: their requests, conversations with the team, shared resources, profile.

Requests, subscribers, client profiles, conversations, team and media records are written only by the Worker
(validated and rate-limited); `firestore.rules` enforces the rest.

## Client portal

Clients create a portal at `/register` (linked from every booking confirmation) with their email and a
password, or in one click with **Continue with Google**, and sign in at `/signin` either way. Google is for
clients only: team accounts always sign in at `/admin/signin` with email and password, and a Google session
never gets team access, even for a team member's own address. Requests they send while
signed in appear straight away; earlier requests sent with the same email are linked once the email is
confirmed. They can message the team (live, both ways) and download resources the team shares from
**Admin → Clients → Share a resource**. Admins can deactivate a portal at any time.

## Visitors & analytics

**Admin → Visitors & analytics** shows visitors, page views, most visited pages, countries (from Cloudflare),
where visitors come from (referring sites), devices and conversions to requests, subscribers and eBook
downloads, for 7 / 30 / 90 days, with CSV export. Anonymous: no cookies and no IP addresses. The team's own
visits are not counted. Google Analytics (Firebase, `G-ZC2NDCJPBW`) adds deeper reports.

## Site security

**Admin → Site security** (administrators only):
- **Setup page (/setup):** disable it so nobody can use it to try to create an administrator. It disables
  itself automatically as soon as the first administrator is created. When disabled, `/setup` returns
  "not found" at the edge and the API refuses every setup attempt before even checking the secret.
- **Client portal registration (/register):** open or close the creation of new client portals.
- Overview of who can sign in, plus recent security activity (team changes, password resets, switches).

Team members sign in only with the email and password an administrator gives them: the team sign-in has no
"forgot password". Administrators reset a team member's password in **Admin → Team accounts → Reset password**
(this also signs them out everywhere).

## Website assistant ("Ask Fusion Force")

A floating chat on the bottom-left of every public page (hidden in the admin, portal and sign-in pages).
Visitors can close the panel, or hide the launcher for their visit with the small × on it; "Chat with us" in
the footer brings it back. Answers come from **Claude Opus 5.5** (`worker/src/routes/assistant.js`), given the
site's live content (services, events, FAQs, books, Expressions, press, contact details) as its knowledge, at
low effort for quick replies, with prompt caching and Anthropic's server-side fallback for declined requests.
Set the `ANTHROPIC_API_KEY` secret to turn it on. Without the key, or if the API is unreachable, the built-in
answer engine (`public/src/site/assistant-brain.js`) still answers bookings, fees, events, Expressions, books,
the eBook, contact details and more. Rate-limited to 40 questions per visitor per 10 minutes.

## SEO

- One canonical address: `https://pamela-fusionforce.com`. `www.` and `http://` redirect there (301);
  trailing slashes are removed; `*.pages.dev` previews are `noindex`.
- Every page gets its own title, description, canonical link, Open Graph / X card and share image at the edge
  (crawlers never need JavaScript). Titles and descriptions can be edited in **Admin → Content → SEO**.
- Structured data: Person, ProfessionalService (with offer catalogue), WebSite, BreadcrumbList on every inner
  page, FAQPage, Book, Service, Event, EventSeries (Expressions) and BlogPosting for articles.
- Live `/sitemap.xml` (with images; includes new events and articles automatically) and `/rss.xml`.
- Unknown addresses return a real 404. Portal and admin pages are `noindex` and disallowed in `robots.txt`.
- Add the Google Search Console and Bing verification codes in **Admin → Content → SEO**, then submit
  `https://pamela-fusionforce.com/sitemap.xml` in both.

## Go live

1. **Firebase console → `pamela-1b553`:** Firestore Database → **Create database** (production) ·
   Authentication → Sign-in method → **Email/Password: Enable** and **Google: Enable** (choose a support email) · Project settings → Service accounts → **Generate new private key**
   (save it in `secrets/`, never commit it). Until Firestore exists the site shows built-in content and the
   admin / portal cannot work.
2. `npm i -g firebase-tools wrangler`, then `firebase login` and `wrangler login`.
3. `git config deploy.googleAccount <project owner>` once, then `npm run deploy:rules` (security rules; no login switching).
   Indexes: `npm run deploy:indexes`.
4. `wrangler r2 bucket create fusionforce-media`
5. `wrangler pages project create fusionforce`, then:
   ```
   wrangler pages secret put FIREBASE_SERVICE_ACCOUNT --project-name fusionforce   (paste the JSON)
   wrangler pages secret put BOOTSTRAP_SECRET --project-name fusionforce          (any long random string)
   wrangler pages secret put ANTHROPIC_API_KEY --project-name fusionforce         (Claude key for the assistant)
   ```
   Optional: `NOTIFY_WEBHOOK_URL` (Zapier/Make webhook to email Pamela on each booking request).
6. `npm install` (once, for the assistant's Anthropic SDK), then `npm run deploy`, open `/setup`, enter the bootstrap secret and create the first administrator
   (this also loads all content into Firestore).
7. Cloudflare Pages → Custom domains: add **pamela-fusionforce.com** and **www.pamela-fusionforce.com**.
8. Firebase → Authentication → Settings → Authorised domains: add both domains (Google sign-in and password-reset
   emails need them; `localhost` is there already for testing).
9. `/keypole` enquiries are emailed through Resend: set the `KEYPOLE_EMAIL` (inbox, never shown to visitors) and `RESEND_API_KEY` secrets. The WhatsApp number is in `public/src/config/keypole.js`.

## Run locally

```
npm run check            # syntax, imports, routes and icon names
node tools/preview.mjs   # static preview at http://127.0.0.1:8793 (no API, built-in content)
copy .dev.vars.example .dev.vars   # fill in, then:
npm run dev              # full site + Worker API at http://127.0.0.1:8792
```

## Content to confirm

- Partners & sponsors were taken from the newsletters and the Expressions photos (Joyful Giving appears as the
  venue partner; photos are by McKinney Media). Upload logos and adjust in **Admin → Partners & sponsors**.
- Own The Room (October 1, 2026) is now a past event: add the next date in **Admin → Events**.
- The booking FAQs and the privacy policy / terms are written from the site's content; review them.
