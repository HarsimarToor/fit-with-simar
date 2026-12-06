# Fit with Simar booking website: project structure

A map of every folder and what will live in it. The files are empty for now; we fill them in phase by phase.

```
fit-with-simar/
├─ src/                 All app code (details below)
├─ drizzle/             Generated database migration files (committed to Git)
├─ public/images/       Your transformation photos, logo, icons
├─ tests/
│  ├─ unit/             Vitest: slot maths, webhook handling
│  └─ e2e/              Playwright: book → pay (test mode) → confirmed
├─ scripts/             seed, get-google-refresh-token (pnpm google:connect), confirm-booking
├─ docs/DECISIONS.md    What we decided and why
├─ .github/workflows/   CI: lint, type-check, test on every pull request
├─ .env.example         Names of every secret we need (no values)
├─ .gitignore
├─ README.md
└─ STRUCTURE.md         This file
```

## src/app: pages and API (every folder is a URL)

```
src/app/
├─ layout.tsx               Root layout: fonts, colours, <html>
├─ globals.css              Tailwind + design tokens
├─ not-found.tsx            404 page
├─ robots.ts, sitemap.ts    For Google
├─ opengraph-image.tsx      The preview image when your link is shared on Facebook/TikTok
│
├─ (site)/                  Public pages (header + footer layout)
│  ├─ page.tsx              Home: hero, your story, client results (hidden until you have some),
│  │                        Assessment Call, services (diet / workout plans), TRACK IT, FAQ, contact
│  └─ policies/page.tsx     Rescheduling, refunds, privacy, disclaimer
│
├─ book/page.tsx            Booking flow: pick day → pick time → details → pay
├─ booking/[id]/page.tsx    After PayMongo: "confirming…", confirmed (Meet link),
│                           or expired / failed
│
├─ admin/                   Only you
│  ├─ (auth)/sign-in/       Admin login page
│  └─ (dashboard)/          Protected: redirects to sign-in if not you
│     ├─ layout.tsx         Checks you're logged in; sidebar (desktop) / bottom nav (phone)
│     ├─ actions.ts         Server Actions: confirm, cancel, reschedule, notes, hours…
│     ├─ page.tsx           Overview: next call, this week, revenue, new vs returning
│     ├─ bookings/          List + calendar; bookings/[id] for one booking
│     ├─ clients/           Everyone who booked; clients/[id] with notes and history
│     ├─ payments/          Every payment with method and fee
│     ├─ availability/      Weekly hours, blocked dates, slot length
│     ├─ services/          Assessment Call, diet plan, workout plan: prices, show/hide
│     └─ results/           Testimonials and before/after photos
│
└─ api/
   ├─ auth/[...all]/        Better Auth (admin login)
   ├─ slots/                GET open slots for a date range
   ├─ bookings/             POST: create a 15-min hold → PayMongo checkout URL
   ├─ bookings/[id]/        GET: booking status (the "confirming…" page polls this)
   ├─ webhooks/paymongo/    PayMongo says "paid" → confirm, create Meet event, send emails
   ├─ cron/
   │  ├─ expire-holds/      Every 5 min: free unpaid slots
   │  └─ send-reminders/    Every 15 min: 24 h and 1 h reminder emails
   └─ admin/                Admin-only data: overview, bookings, clients, payments,
                            availability, blocked-times, settings, services, testimonials, uploads
```

## Everything else in src/

```
src/
├─ config/site.ts          All text, prices and links on the public site (edit here)
├─ components/
│  ├─ not-built-yet.tsx     Placeholder for pages later parts build (shows 404)
│  ├─ ui/                   shadcn/ui primitives (button, sheet, input…)
│  ├─ site/                 header, hero, my-story, client-results, call-details,
│  │                        services, trackit-promo, faq, contact, footer
│  ├─ booking/              booking-flow, week-strip, time-slots, details-form,
│  │                        hold-countdown, booking-status, payment-poller
│  └─ admin/                sidebar, mobile-nav, nav-items, sign-in-form, sign-out-button,
│                           status-badge, confirm-button, stat-card, page-header
├─ emails/                  layout + templates: booking-confirmed, new-booking-alert,
│                           reminder, booking-cancelled
├─ lib/                     Setup and helpers
│  ├─ auth.ts, auth-client.ts   Better Auth server and browser
│  ├─ require-admin.ts      Blocks anyone who isn't you
│  ├─ paymongo.ts           Create checkout, verify webhook signature
│  ├─ google-calendar.ts    Create/delete calendar events with a Google Meet link
│  ├─ email.ts              Send emails through Resend
│  ├─ ics.ts                Calendar invite file attached to emails
│  ├─ slots.ts              Turns weekly hours into open slots (the core maths)
│  ├─ dates.ts              Asia/Manila time helpers
│  ├─ storage.ts            Upload result photos to Supabase Storage
│  ├─ rate-limit.ts         Stops spam bookings
│  ├─ not-implemented.ts    Placeholder answer (501) for API routes later parts build
│  └─ utils.ts
├─ server/
│  ├─ services/             Business logic: booking, payment, client, availability,
│  │                        testimonial, notification, admin-stats,
│  │                        catalog (the service list)
│  └─ validation/           Zod schemas for booking and admin input
├─ db/
│  ├─ index.ts              Database connection (Supabase Postgres via Drizzle)
│  └─ schema/               auth, clients, bookings, payments, webhook-events,
│                           availability-rules, blocked-times, settings, services, testimonials
└─ middleware.ts            Sends logged-out visitors of /admin to sign-in
```

## How a booking moves through the code

1. `book/page.tsx` asks `api/slots` for open times (`lib/slots.ts` does the maths).
2. Client picks a time and fills the form → `POST api/bookings` → `booking.service` creates a hold → `lib/paymongo.ts` creates a checkout → client is sent to PayMongo.
3. PayMongo calls `api/webhooks/paymongo` → signature checked → `payment.service` records it → `booking.service` confirms → `lib/google-calendar.ts` creates the event and Meet link → `notification.service` sends emails.
4. Client lands on `booking/[id]`, which polls `api/bookings/[id]` until it shows "confirmed" with the Meet link.

## Config files (root)

`package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.prettierrc.json`, `.gitattributes`, `.vscode/`. `drizzle.config.ts` (database migrations), `vitest.config.ts` (tests), `vercel.json` (cron schedule).
