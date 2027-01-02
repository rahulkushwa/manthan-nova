# Manthan Nova

**Learn. Think. Achieve.**

Website and student portal for Manthan Nova — focused Mathematics, Science
and Computer coaching for Classes VI–X (CBSE, ICSE and WB Board) at East
College Para, near Bal Krishna School, Raniganj, West Bengal.

Live site: https://manthan-nova.vercel.app

## What's inside

- **Public website** — Home, About, Courses, Testimonials, FAQ, Admission
  (free demo class enquiry) and Contact pages.
- **Student portal** — dashboard, notes, homework, announcements, profile
  and fees.
- **Admin portal** — student management, notes/homework uploads,
  announcements and fee management with receipts.

## Tech stack

- React 19 + Vite + React Router
- Tailwind CSS 4, Framer Motion, Lucide icons
- Firebase (Auth, Firestore, Storage) and Cloud Functions
- EmailJS for sending student login credentials
- Deployed on Vercel (`vercel.json` handles SPA routing)

## Getting started

```bash
npm install
cp .env.example .env   # then fill in your EmailJS values
npm run dev
```

Other scripts:

```bash
npm run build     # production build into dist/
npm run preview   # preview the production build
npm run lint      # ESLint
```

## Environment variables

See `.env.example`. The real `.env` file is git-ignored and must never be
committed — set the same variables in Vercel's project settings for
production.

Firebase web configuration lives in `src/firebase/config.js`. Access control
must be enforced with Firestore/Storage security rules, not by hiding these
values.

## Site content

Institute name, tagline, phone, WhatsApp, email, location and Instagram can
be edited from the admin **Settings** page; they are stored in Firestore at
`settings/institute` and the navbar, footer, contact page and calls to
action read them live. Defaults (used until settings are saved, and for
subjects, boards and batch size) live in `src/data/siteConfig.js`.

## Admin collections

Beyond students, notes, homework, announcements and fees, the admin portal
uses these Firestore collections — make sure your Firestore security rules
allow the admin account to read/write them, students to read their own
attendance, and (for the public footer/contact details) anyone to read
`settings/institute`:

- `teachers` — teacher directory (name, subject, classes, contact, status).
- `attendance` — one document per student per day, id
  `YYYY-MM-DD_<studentId>`, with `date`, `studentId`, `status`
  (`present` / `absent` / `late`).
- `settings` — the single `institute` document described above.
