# Fit with Simar: project structure

```
fit-with-simar/
├─ src/                 All app code (details below)
├─ drizzle/             Database migrations, generated from src/db/schema (committed)
├─ public/images/       Your own before/after photos
├─ tests/unit/          Vitest: the slot maths
├─ scripts/             seed, google:connect, booking:confirm, admin:create
├─ docs/DECISIONS.md    What we decided and why
├─ .github/workflows/   CI: lint, type-check and test on every push
└─ .env.example         Names of every secret (no values)
```

## src/app: pages and API (every folder is a URL)

```
src/app/
├─ layout.tsx               Root layout: font, metadata, <html>
├─ robots.ts, sitemap.ts    For search engines (admin and API stay out)
├─ opengraph-image.tsx      Link preview image for Facebook, Messenger, TikTok
│
├─ (site)/                  Public pages (header, footer, phone Book bar)
│  ├─ page.tsx              Home + structured data for Google. Prices, plans and
│  │                        client results come from the database
│  └─ policies/page.tsx     Rescheduling, refunds, privacy, disclaimer
│
├─ book/page.tsx            Booking: pick day → time → details → pay
├─ booking/[id]/page.tsx    Status: waiting for payment, confirmed (Meet link), expired
│
├─ admin/
│  ├─ (auth)/sign-in/       Admin login
│  └─ (dashboard)/          Everything here requires your login
│     ├─ actions.ts         Server Actions for every admin form
│     ├─ page.tsx           Overview: next call, stats, awaiting payment
│     ├─ bookings/          Tabs + one booking (confirm, cancel, reschedule, outcome)
│     ├─ clients/           Everyone who booked + private notes
│     ├─ availability/      Weekly hours, time off, booking rules
│     ├─ payments/          Online payments
│     ├─ services/          The call's price and your plans
│     ├─ results/           Client before/after photos (list, new, [id] edit)
│     └─ more/              Phone menu for the sections not in the bottom bar
│
└─ api/
   ├─ auth/[...all]/        Better Auth (sign in / out)
   ├─ slots/                GET open times
   ├─ bookings/             POST: hold a slot → PayMongo checkout
   ├─ bookings/[id]/        GET: status (the booking page polls it)
   ├─ webhooks/paymongo/    "Paid" → confirm, Meet event, emails
   ├─ cron/expire-holds/    Daily clean-up of unpaid holds
   └─ admin/uploads/        POST: a result photo → Supabase Storage (admin only)
```

## Everything else in src/

```
src/
├─ config/site.ts           Words and links on the public site (story, FAQ, contact…)
├─ components/
│  ├─ ui/                   button-link, section, icons
│  ├─ site/                 hero, my-story, how-it-works, call-details, services,
│  │                        client-results, trackit-promo, faq, contact, header, footer
│  ├─ booking/              booking-flow, week-strip, time-slots, details-form,
│  │                        hold-countdown, booking-status, payment-poller
│  └─ admin/                sidebar, mobile-nav, sign-in-form, confirm-button,
│                           result-form, photo-input (shrinks photos before upload)…
├─ emails/                  booking-confirmed, new-booking-alert (+ shared layout)
├─ lib/
│  ├─ auth.ts, auth-client.ts, require-admin.ts   Login
│  ├─ paymongo.ts           Checkout + webhook signature check
│  ├─ google-calendar.ts    Calendar events with Google Meet links
│  ├─ email.ts, ics.ts      Resend emails + calendar invite file
│  ├─ storage.ts            Supabase Storage (result photos)
│  ├─ slots.ts, dates.ts    Open-slot maths, Philippine time
│  └─ utils.ts
├─ server/
│  ├─ services/             Business logic: booking, payment, availability, catalog,
│  │                        testimonial, client, notification, admin-stats
│  └─ validation/           Zod checks for booking and admin forms
└─ db/
   ├─ index.ts              Database connection (Supabase Postgres via Drizzle)
   └─ schema/               One file per table
```

## How a booking moves through the code

1. `book/page.tsx` asks `api/slots` for open times (`lib/slots.ts` does the maths).
2. Client fills the form → `POST api/bookings` → `booking.service` holds the slot at the price in the database → `lib/paymongo.ts` opens checkout.
3. PayMongo calls `api/webhooks/paymongo` → signature checked → `payment.service` records it → booking confirmed → `lib/google-calendar.ts` creates the Meet event → `notification.service` sends emails.
4. The client's `booking/[id]` page polls `api/bookings/[id]` until it shows the Meet link.
