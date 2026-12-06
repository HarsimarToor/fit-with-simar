# Fit with Simar: book a call

Public coaching page with paid one-on-one call booking: pick a slot, pay ₱500 (GCash, Maya or card via PayMongo), get a Google Meet link. Includes an admin dashboard for bookings, clients, payments, availability and client results.

**Status:** Parts 1–2 done (public site, database, booking with holds). Next: Part 3 (payments, Google Meet, emails).

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # what Vercel runs
pnpm lint       # check code
pnpm test       # unit tests
pnpm db:migrate # apply database changes
pnpm db:seed    # starting data
```

- Plan: Coaching Booking Website project plan doc
- Folder map: [STRUCTURE.md](STRUCTURE.md)
- Secrets needed: [.env.example](.env.example)

Separate from TRACK IT: own repository, own database, own deploy.

## Stack

Next.js 16 · TypeScript · Tailwind CSS 4 · Drizzle ORM · Zod · Vitest · Supabase Postgres + Drizzle · Supabase Storage · Better Auth · PayMongo · Google Calendar API (Meet) · Resend · Vercel Cron
