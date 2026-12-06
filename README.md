# Fit with Simar

A booking website for online 1-on-1 fitness coaching. Visitors pick a time, pay ₱500 by GCash, Maya or card, and get a Google Meet link by email. The coach runs everything from a mobile-friendly admin: bookings, clients, hours, prices and client results.

**Live (testing):** https://fit-with-simar.vercel.app

## What it does

- **Booking with no double-bookings:** open times are calculated from weekly hours, time off and existing bookings in Philippine time. A slot is held for 15 minutes while the client pays, and a partial unique index in Postgres makes two people booking the same slot impossible.
- **Payments:** PayMongo checkout (GCash, Maya, card, QR Ph) with signed, idempotent webhooks. Switches on automatically when the key is set.
- **After payment:** a Google Calendar event with a Meet link, an email to the client with a calendar invite, and an alert to the coach.
- **Admin:** single-account login (Better Auth). Confirm, cancel or reschedule bookings, client notes, hours and time off, prices, and client before/after photos (shrunk in the browser, stored in Supabase Storage).
- **Fast public site:** the home page is static HTML, rebuilt on demand when the admin changes a price or result. Structured data (schema.org) for search engines.

## Stack

Next.js 16 (App Router, Server Components, Server Actions) · React 19 · TypeScript · Tailwind CSS 4 · Supabase Postgres + Drizzle ORM · Supabase Storage · Better Auth · Zod · PayMongo · Google Calendar API · Resend · Vitest · GitHub Actions · Vercel

## Run it

```bash
pnpm install
cp .env.example .env.local   # then fill it in
pnpm db:migrate && pnpm db:seed
pnpm admin:create            # one time: your admin login
pnpm google:connect          # one time: Google Calendar
pnpm dev                     # http://localhost:3000 (admin at /admin)
```

Checks: `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm build`

- Folder map: [STRUCTURE.md](STRUCTURE.md)
- Decisions: [docs/DECISIONS.md](docs/DECISIONS.md)
