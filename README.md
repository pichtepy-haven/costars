# CoStars Charity Mini Concert: Event Guide

The digital event guide for the **CoStars Charity Mini Concert** on **5 December 2026**.
Guests scan the QR code on their wristband after check-in and land here. One shared
link for everyone, with no log-in. On their phones they can follow the running order,
meet the performers and see where their ticket money goes.

Built with **React 18 + Vite 6 + Tailwind CSS 3** (the original starter kit stack). No
backend or database: the text is read live from a Google Sheet (section 4), with
`src/data.js` as the built-in fallback.

- Live site: **https://costars-guide.vercel.app**
- Code: GitHub `pichtepy-haven/costars` → every commit to `main` redeploys on Vercel.

> **Before launch:** open [`CONTENT-CHECKLIST.md`](CONTENT-CHECKLIST.md). It lists every
> missing item, every fact that needs confirming and where to change it.

---

## 1. Run it on your computer

Requires **Node.js 18 or newer** (https://nodejs.org).

```bash
cd costars-ui-starter
npm install        # first time only
npm run dev        # opens a local preview at http://localhost:5173
```

In this development preview, missing content shows as dashed yellow **“To supply: …”**
labels so you can see what still needs adding. These labels never appear on the live site.

Other commands:

```bash
npm run build      # production build → dist/
npm run preview    # serve the production build at http://localhost:4173
```

Testing the live “Now” badge: add `?now=` to the address, in Cambodia time, e.g.
`http://localhost:5173/?now=2026-12-05T18:20`. The Act II row is then marked **Now**,
opened automatically, and the next item is marked **Up next**. On the real day this
happens automatically from the phone's clock.

---

## 2. What's in the guide

| Screen | What it shows | Design reference |
| --- | --- | --- |
| **Home** `#/` | Welcome + countdown to doors open (a live “Now on stage” card during the show) · **The night, moment by moment** (running order) · **Three acts, one stage** · **Charity impact** · Sponsors (once filled) · **More for your evening** (etiquette, need help, about CoStars) | “Night Stage” mockups (Claude Design canvas) |
| **Act page** `#/act/act-1`, `act-2`, `act-3` | Hero, description, line-up (Act I: the two dances, their moments and the hand gestures), **Meet the artist(s)**, previous/next | Night Stage mockups |
| **Charity page** `#/charity` | L’aang Primary School: 100%, facts, where your ticket goes, photos, the school's needs, donate button | Night Stage mockups |
| **Live** `#/live` | On the event day: what is on stage, the set playing, time left, up next (menu item “Live now”) | Night Stage mockups |

Every page has an **English / ខ្មែរ** switch (top right). The choice is remembered on the phone.

Fonts (Google Fonts, `index.html` + top of `src/styles.css`): English headings and bold text in
**Poppins**, English body text in **Cabin**; Khmer headings and bold text in **Bayon**, Khmer body
text in **Kantumruy Pro**. The musicians silhouette (`public/images/brand/musicians.svg`) is traced
from the high-resolution artwork, so it stays sharp at any size.

On phones, text uses the full width and fills each line. A title that only just misses one line
is made slightly smaller so it fits (`src/lib/fitText.js`, at most 22% for big titles, 14% for
small ones, never below 13px); longer titles keep their size and wrap. Desktop is unchanged.

Not included in the guide on purpose: venue directions, ticket sales and other pre-event
information (see the brief). The guide is meant for use on the night. Ticket sales live on
their own pages (section 6b).

---

## 3. Project structure

```
costars-ui-starter/
├─ index.html              page shell, fonts, social-preview tags
├─ vite.config.js          Vite + React: guide (/) + staff page (/staff), site URL for previews
├─ tailwind.config.js      colour + font tokens
├─ vercel.json             caching, clean URLs, /t/<code> ticket pages, image function
├─ api/ticket-image.js     ticket picture (PNG) for the Telegram bot (section 6b)
├─ api/khqr.js             payment KHQR picture shown on the ticket form (section 6b)
├─ public/                 files served as-is
│  ├─ favicon.svg, apple-touch-icon.png, og-image.jpg
│  ├─ buy.html, ticket.html, admin.html, ticketing/   ticket pages (section 6b)
│  └─ images/              ← put photos here (see public/images/README.md)
├─ staff.html + staff/     staff check-in page /staff (section 6c)
└─ src/
   ├─ data.js              ← ALL BUILT-IN CONTENT, English + Khmer (fallback for the Sheet)
   ├─ i18n.jsx             English / Khmer switch + every label and heading (UI_TEXT)
   ├─ App.jsx              page switching, menu, scroll handling
   ├─ styles.css           all styling (tokens at the top; desktop rules from 960px)
   ├─ lib/                 helpers: router (#/ links), time & “Now”, live set, Sheet loader, icons
   ├─ views/               HomeView, ActView, CharityView, LiveView, NotFoundView
   └─ components/          SiteHeader, SiteFooter, ui.jsx (shared pieces),
                           home/ (Hero, Schedule, ActsShowcase, CharityHighlight, Sponsors, MoreForEvening),
                           act/ (ActHero, Dances, Gestures, Lineup, Artists, ActNav)
```

---

## 4. Updating content (no coding experience needed)

### Easiest: the Google Sheet (live, no redeploy)

Text on the live site comes from the Google Sheet **“CoStars Event Guide - Live Content”**
(https://docs.google.com/spreadsheets/d/1iXSGmXxZdXDcYaavDiHRS2OvC4eK8MMv2i5aM4cxuH8/edit),
in the Google Drive of chensovann@gmail.com. It must stay shared as
**Anyone with the link – Viewer**, otherwise the site can't read it and falls back to the built-in text.
Edit a cell and the guide shows it within about a minute (visitors may need to refresh).
The sheet's first tab, **How to edit**, explains every column.

| Tab | What it controls |
| --- | --- |
| Event | Event name, date, welcome title and message, venue and hall, footer line and links, help text / help desk / phone |
| Schedule | The running order: titles, times, descriptions, notes, host name, act intros, home-page card line, line-up titles |
| Performers | Line-up per act: names, roles, pieces, minutes, setlists (one song per line), “with” chip, biographies, photos |
| Etiquette | The Event Etiquette list: title, text, icon (`phone-off`, `aisle`, `door`, `camera`, `heart`, `info`) |
| Sponsors | Sponsor names, logos and links (section appears once a row is filled) |
| Text | Every label and heading of the design (`key` · `en` · `km`); keep the key column as is |
| Dances · Moments · Gestures | Act I page: the two dances, their three moments, the eight hand gestures |
| Artists | “Meet the artist” cards; `featured` = yes for the large card; quotes and years hidden while empty |
| Charity · Facts · Steps · Needs | Charity texts, school facts (home = yes also shows them on the home page), where the money goes, the school's needs |

**Khmer:** any text column can have a twin ending in `_km` (for example `title_km`, or
`value_km` in the Event and Charity tabs). Leave it empty to show the English text.
Optional tabs and columns can be missing: the site then uses the built-in text in `src/data.js`.

How it stays safe:
- Only people you invite as **Editor** can change it. The link is “Anyone with the link can
  view” so the website can read it, and everything in it is public on the site anyway.
- Text is always shown as plain text, links must be `https://`, and broken rows (e.g. a
  time like `25:99`) are ignored, so a typo can't break the site.
- If Google is unreachable, phones show the last copy they downloaded, or else the
  content in `src/data.js`.
- Undo mistakes with File → Version history in Google Sheets.

The code for this lives in `src/lib/sheetContent.js`; the sheet ID is in `src/lib/config.js`.
Colours, fonts and layout stay in the code.

### In the code: `src/data.js`

The built-in content (and everything the sheet doesn't cover) is in **`src/data.js`**.
Open it in any text editor, or edit it on github.com (pencil icon).

- **Change text:** edit the words between the quotes `'…'`. Keep the quotes and the commas.
  If your text contains an apostrophe, use the curly one: `’`.
- **Change a time:** edit `start` / `end` (24-hour clock, e.g. `'19:25'`). The time
  labels, durations and the “Now” badge all update from these.
- **Reorder the schedule:** move a whole `{ … },` block up or down inside `agenda`.
- **Add a performer biography:** fill in `bio: ''` for that performer.
- **Add a performer's piece:** fill in `piece: ''` (shown with a ♪ icon).
- **Add an Act III setlist:** fill in `setlist: ['Song 1', 'Song 2']`.
- **Add an artist quote or years:** fill in `quote` / `years` in `artists`.
- **Missing information:** leave it as `''` or `[]`. It is hidden on the live site.
- **Rename the host:** `host: { name: '', role: 'Event Host' }` in the welcome item.
- **Add sponsors:** add entries to `sponsors.list`, e.g.
  `{ name: 'Company', logo: '/images/sponsors/company.svg', url: 'https://…' }`.
  The “Our Sponsors” section appears automatically once there is at least one.
- **Add a help contact:** fill in `help.phone`, or the help desk (`help.desk`, `help.deskText`).

Khmer text sits next to the English in a field ending in `_km`. Labels and headings
(buttons, section titles) are in `src/i18n.jsx` → `UI_TEXT`.

> ⚠️ The `id` values (`'act-1'`, `'charity'`, …) appear in links. Don't change them after the
> QR code is printed.

### Replacing images and logos

1. Save the photo in `public/images/…`, e.g. `public/images/acts/khmer-dance.webp`.
   Use lowercase names without spaces, and keep files under ~300 KB (https://squoosh.app helps).
2. Point to it in `src/data.js` with a path starting `/images/`:
   - act photo: `image: '/images/acts/khmer-dance.webp', imageAlt: 'Dancers of the Princess Buppha Devi Dance School'`
   - act gallery: `gallery: [{ src: '/images/acts/khmer-dance-2.webp', alt: '…' }]`
   - performer photos: `photos: [{ src: '/images/performers/song-hui-chan.webp', alt: 'Song Hui Chan at the piano' }]`
   - welcome banner: `welcome.image`
3. Until a photo is added, the guide shows the branded **stage artwork** (curtain, spotlight,
   act icon and the musicians silhouette from the proposal). That way no stock image is
   presented as the real performers.

The logo is drawn as paths, rebuilt from the logo artwork: “Co” over “St★rs” in Poppins Bold,
the second line a little larger, a rounded star, and a thin gap where “Co” overlaps “St”. It is in
`src/components/BrandMark.jsx` (guide and staff page) and `public/ticketing/ui.js` (ticket pages);
`--logo-size` sets its size like a font size. Brand colours and fonts are at the top of
`src/styles.css` and in `tailwind.config.js`.

---

## 5. Deploy to Vercel (GitHub → Vercel)

### a) Put the project on GitHub

Make the **`costars-ui-starter`** folder (the one with `package.json`) the repository root.

```bash
cd costars-ui-starter
git init
git add .
git commit -m "CoStars event guide"
git branch -M main
git remote add origin https://github.com/<your-account>/costars-event-guide.git
git push -u origin main
```

`.gitignore` already excludes `node_modules/`, `dist/` and `.env` files.
(Or use GitHub Desktop: *Add existing repository* → choose the folder → *Publish*.)

### b) Import into Vercel

1. Go to https://vercel.com/new and sign in with GitHub.
2. **Import** the `costars-event-guide` repository.
3. Settings (Vercel normally detects these automatically):
   - Framework preset: **Vite**
   - Root directory: **`./`** (or `costars-ui-starter` if you pushed the parent folder instead)
   - Build command: **`npm run build`**
   - Output directory: **`dist`**
   - Install command: **`npm install`**
4. Click **Deploy**. After about a minute you get a URL like `https://costars-event-guide.vercel.app`.

No routing configuration is needed: the guide uses `#/` links, so refreshing or opening
`…/#/act/act-2` directly always works.

### c) Custom domain (optional)

Vercel → your project → **Settings → Domains** → add e.g. `guide.costars.org`, then follow
the DNS instructions shown there.

### d) Updating after launch

Edit `src/data.js` (or add photos), then commit and push. Vercel redeploys automatically
within a minute or two. You can also edit `src/data.js` directly on github.com
(pencil icon → *Commit changes*).

To check missing content on a deployed **preview** (not production), add the environment
variable `VITE_SHOW_PLACEHOLDERS` = `true` for the *Preview* environment in Vercel.

---

## 6. The wristband QR code

- Use the **production** address (`https://<project>.vercel.app` or your custom domain).
  **Never** use a deployment-specific preview URL (those contain random characters and
  change with each deploy).
- Decide on the final domain **before printing**. Content can change any time
  afterwards without reprinting.
- Generate a **static** QR code that encodes the URL directly. Chrome's built-in
  *Share → Create QR code* does this. Avoid “dynamic” QR codes from freemium sites:
  they redirect through the provider and can stop working when a trial ends. Test-scan
  the printed wristband with both iPhone and Android before printing in bulk.
- Social previews (`og-image.jpg`) pick up the production domain automatically on
  Vercel. On other hosts, build with `SITE_URL=https://your-domain npm run build`.

---

## 6b. Tickets and donations: forms, ticket pages and the door check point

These pages work together with the CoStars Telegram bot (Google Apps Script). They are
plain HTML + JavaScript in `public/`, so Vite copies them as they are, and they do not
change the event guide.

| Address | What it is | Opened from |
| --- | --- | --- |
| `/buy` | Ticket form (Standard with how many tickets, or Group; name, phone). Sending it creates the order; the page then shows the order number, the amount and the KHQR to pay, and the bot sends the KHQR in the chat too | Bot: welcome button, 🎟 Buy tickets key, 🎟 Tickets button next to the message box |
| `/donate` | Donation form: choose an amount (Settings → `donation_amounts` in the bot's Sheet) or type one, name optional. Sending it creates a donation number (DN-0001); the page then shows it with the donation KHQR, and the bot sends the KHQR in the chat too. Opened in a normal browser, it shows the donation KHQR to scan and a button to donate in the bot | Bot: 💝 Make a Donation key, `/donate`, `t.me/CoStarsConcertBot?start=donate` |
| `/t/<code>` | The guest's ticket page: just the designed ticket, no header (its Verified turns into Checked in after the door scan), then Save image and Add to calendar | The QR on every ticket, and 🎫 Open my ticket under each ticket photo |
| `/admin` | Door check point: Telegram QR scanner, live checked-in count, latest check-ins, search and check in by hand, sales for admins | Staff send `/admin` (or `/scan`) to the bot in a private chat |
| `/api/ticket-image?c=<code>` | The designed ticket as a PNG (the bot sends this picture). `?demo=1` shows a sample | The bot, and Save image |
| `/api/khqr` | The ticket KHQR as a picture (`?download=1` saves it as CoStars-KHQR.jpg). `?for=donation` gives the donation KHQR (the ticket one when no donation KHQR is set) | The ticket and donation forms, and Save QR |

How it fits together:

```
Customer ─ Telegram bot ─▶ /buy (form) ─▶ bot creates order ─▶ KHQR on the page and in chat ─▶ receipt photo
Admin group: ✅ Approve + transaction ID ─▶ bot asks /api/ticket-image for each ticket ─▶ framed ticket in chat
Donor ─ Telegram bot ─▶ /donate (or amounts in the chat) ─▶ DN-0001 ─▶ KHQR ─▶ receipt photo
Admin group: the same card with ✅ Approve + transaction ID ─▶ thank-you to the donor (Donations tab, /stats)
Ticket QR = https://costars-guide.vercel.app/t/<code>
  • guest scans it ─▶ ticket page
  • door staff scan it in /admin ─▶ checked in (a second scan says "Already used")
  • staff with an ordinary phone browser ─▶ /staff ─▶ log in ─▶ scan or type the code ─▶ checked in
```

Files:

- `public/ticketing/config.js`: **`API_URL`** = the bot's web app address (Apps Script →
  Deploy → Manage deployments, ends with `/exec`) and the bot's username.
- `public/ticketing/ticket-svg.js`: the ticket drawing (shared by the ticket page and the PNG): the designed
  background with only the live parts on top (holder name, QR, ticket code, Verified / Checked in, Event Date,
  Event Venue, With Sincere Appreciation). Date, time and venue come from the bot's Settings. The background is
  `public/ticketing/ticket-bg.jpg` (the ticket page cuts it to the ticket's outline; the PNG puts it on white).
- `public/ticketing/buy.js`, `donate.js`, `ticket-page.js`, `admin.js`: the pages. `app.css`, `admin.css`: their styles.
- `api/ticket-image.js` + `api/_fonts/`: draws the PNG with resvg (`@resvg/resvg-js`).
- `api/khqr.js`: the KHQR as a picture for the forms (from the bot's `?action=khqr`, the photos set with `/setkhqr ticket` and `/setkhqr donation`). Cached by Vercel for 5 minutes.

Donations work like ticket orders: the donor sends the receipt photo in the chat, the admin
group gets the same card (💝 Donation DN-0001), and ✅ Approve asks for the bank transaction ID
(one transaction can't be used for two things). The donor then gets a thank-you. A donation can
be any amount: if a different amount arrived, approve it and correct the amount in the Donations
tab. /stats, the Summary tab and the sales tiles on `/admin` show the confirmed donations.
The donation form's wording is in the Web texts tab (`donate.…` rows); the bot's in the Texts tab
(`donate_…` rows).

Promo code (Standard tickets only): `/buy` shows a **Promo code** box right under the Standard
ticket. The right code (Settings → `promo_code`, `COSTARS`; capitals or spaces don't matter) takes
`promo_discount` ($2) off each Standard ticket, so the card shows ~~$8~~ $6 and the total follows.
Exactly `promo_limit` (200) promo tickets are sold, never more: paid tickets, receipts being checked
and unpaid promo orders from the last `promo_hold_minutes` (60) all count. When none are left the box
disappears and Standard tickets are $8 again; an unpaid order that runs out of time, a rejected one or
a replaced one gives its promo tickets back (and the box comes back). After ordering, the page and the
chat say until when the promo price is kept. If a receipt comes after that and the promo ran out
meanwhile, the order changes to the normal price: the customer is asked to pay the difference with the
same remark, and the admin card says so. The bot checks the code and the count again when the order is
sent, saves it in the Orders tab's `promo` column, shows it on the admin card, in /stats (paid, being
paid, left) and in the Summary tab (Promo tickets paid), and tells the admin group when it is finished. The page only gets a
fingerprint (SHA-256) of the code, never the code itself. Empty `promo_code` turns the promo off.
The box's wording is in the Web texts tab (`form.promo…` rows).

A second code works the same way with its own discount and its own limit: Settings →
`promo2_code` (`NUM`), `promo2_discount` ($3, so ~~$8~~ $5) and `promo2_limit` (100), counted
separately from the first code; `promo_hold_minutes` is shared. Customers type either code in the
same box. /stats shows one line per code; the Summary tab's Promo tickets paid counts both. Empty
`promo2_code` turns the second code off.

Security: nothing secret is in the website. Orders, donations and check-ins only work from pages
opened inside Telegram (Telegram signs every request and the bot checks the Staff tab).
Ticket codes carry the bot's signature, so ticket pages cannot be guessed.

Connecting the bot: in the bot's Google Sheet run **CoStars Bot → 4. Connect the website**
and paste `https://costars-guide.vercel.app`. Type `OFF` there to go back to buying in the
chat with plain QR codes.

Testing on your computer: `npm run dev`, then open
`http://localhost:5173/buy.html?api=<a test bot /exec address>` (or `donate.html`; the `api` override only
works on localhost).

---

## 6c. Staff check-in page: `/staff`

**https://costars-guide.vercel.app/staff**: check-in for door staff on an ordinary phone browser
(no Telegram needed). It isn't linked from the guide and is kept out of search results. React,
like the guide: `staff.html` + `staff/`. It talks to the CoStars bot (`staff/config.js`, the same
`/exec` address as the ticket pages) and checks tickets in on the same Tickets tab as `/admin`.

Who can log in: the **Staff tab** of the bot's Google Sheet. Rows that are active, with role
`DOOR` or `ADMIN` and a password:

| Column | What it is |
| --- | --- |
| `staff_id` | What staff type as Staff ID (S01, S02, ...). Their Telegram ID works too |
| `password` | Type a password; the bot hides it (🔒) right away. To change it, type a new one. Empty = no website login |

**CoStars Bot → Set up website staff login** adds both columns and gives every staff member
without one a Staff ID and a starting password (readable until its first login).

Flow at the door:

1. **Log in** with Staff ID + password. The scanner only opens after logging in. The login stays
   on that phone for 18 hours or until *Log out*; a new password, `active` set to FALSE or a role
   change ends it at once. Five wrong passwords lock that Staff ID for 10 minutes.
2. **Scan** the ticket QR with the phone camera, or type the code printed under the QR
   (`CS-0001-1`) if it won't scan. A QR must carry the bot's signature; a forged one is "not found".
3. **See the result over the camera view:**
   - ✅ *Checked in*: holder, ticket type, code. Scanning resumes by itself after about 2.5 s.
   - ⚠️ *Already checked in*: the time and the staff member who checked it in.
   - ❌ *Ticket not found*, or *Ticket not valid* (cancelled).
   - *Not sent*, if there's no connection, with a *Try again* button.
4. **Undo** your own check-in for up to 15 minutes, from the result or *Recent scans on this phone*.
5. A live counter shows *Checked in X of Y* across all doors (website and Telegram).

Every login, check-in and undo is written to the Log tab. The bot side is `StaffWeb.gs`; the page
sends these actions as POST with a text/plain JSON body:

| Action | Sends | Gets back |
| --- | --- | --- |
| `staff_login` | `staffId`, `password` | `token`, `staff {id, name}`, `expiresAt`, `stats {total, checkedIn}` |
| `staff_checkin` | `token`, `code` (the scanned text) | `result` (`checked_in` / `already_checked_in` / `not_found` / `not_valid`), `ticket {code, holder, type, order, status, checkedInAt, checkedInBy}`, `stats` |
| `staff_undo` | `token`, `code` | `result: "undone"`, `stats` |
| `staff_stats` | `token` | `staff`, `stats` |

Errors come back as `{ ok: false, error }` with `missing`, `invalid`, `locked` (+ `minutes`),
`unauthorized`, `busy`, `undo_not_allowed` or `server`.

Camera: the phone's built-in QR reader where there is one (Android Chrome). Otherwise, e.g. on
iPhone, the `jsqr` package (Apache-2.0), which is downloaded only on those phones.

---

## 6d. Attendee feedback form: `#/feedback`

**https://costars-guide.vercel.app/#/feedback**: a short bilingual (English / ខ្មែរ) feedback form.
Once the show is over, the home page's “Thank you for joining us” card gets a **Share your feedback**
button and the menu gets a **Share your feedback** item (both hidden before the event).

Questions: 1–5 ratings (overall, each act, organization, venue, check-in, information before the
event, this guide), how likely they are to come again (1–5), what they enjoyed most, what to improve,
and how they heard about CoStars. Questions 1 and 2 are required. No names or contact details are asked.
All wording is in `src/i18n.jsx` (`fb_…` keys) and can be changed from the Sheet's **Text** tab.

Answers are saved as rows in the **Feedback** tab of the content Sheet, by the Apps Script in
`apps-script/Feedback.gs` (instructions at the top of that file). Its Web app URL goes in
`src/lib/config.js` → `FEEDBACK_URL`. Until it is set, the form says it isn't open yet.
Note: the content Sheet is viewable by anyone with its link, so the Feedback tab is too. To keep
answers private, set `RESPONSES_SHEET_ID` in the script to a separate, unshared spreadsheet.

Testing on your computer: `npm run dev`, then open
`http://localhost:5173/?api=<a test /exec address>&now=2026-12-06T10:00#/feedback`.

---

## 7. Quality notes

- **Mobile-first:** checked at 320, 375, 390, 768 and 1280 px wide with no horizontal scrolling.
- **Accessibility:** semantic headings, buttons with `aria-expanded`, keyboard support,
  visible focus rings, skip link, alt text, AA colour contrast, `prefers-reduced-motion` honoured.
- **Performance:** no heavy libraries. Stage artwork is CSS (no image download), photos
  are WebP and lazy-loaded below the fold, built JS/CSS is cached long-term (`vercel.json`).
- **Motion:** accordion height/fade, staged hero entrance, gentle section reveals, hover
  lifts. All are switched off when the device asks for reduced motion.

## Design tokens

| Token | Value | Use |
| --- | --- | --- |
| White | `#ffffff` | — |
| Cream | `#fcf9f2` / `#f5f4ef` | App surface / page background |
| Paper | `#fffefa` | Cards |
| Charcoal | `#342d2d` | Text, primary buttons, open accordion header |
| Dark red | `#810102` | Brand accent, action buttons, icons |
| Amber | `#d69a3c` | Break / intermission dots |
| Headings | Poppins ExtraBold 800 | Page and banner titles, big numbers (the logo itself is drawn as paths, from Poppins Bold) |
| Section titles | Poppins SemiBold 600 | Section headings, card and list item titles |
| Body text | Cabin Regular 400 | Descriptions, times, notes, details |
| Buttons & labels | Cabin Medium 500 | Buttons, chips, quick links, tags, small caps labels |

The four weights are set once at the top of `src/styles.css` (`--fw-heading`, `--fw-title`,
`--fw-body`, `--fw-label`), and only these weights are loaded from Google Fonts (`index.html`).
