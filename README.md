# Fit with Simar: book a call

Public coaching page with paid one-on-one call booking: pick a slot, pay ₱500 (GCash, Maya or card via PayMongo), get a Google Meet link. Includes an admin dashboard for bookings, clients, payments, availability and client results.

**Status:** Parts 1–4 done (public site, booking, Google Meet, emails, PayMongo-ready payments, admin). Next: Part 5 (services & results editing, polish, launch).

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # what Vercel runs
pnpm lint       # check code
pnpm test       # unit tests
pnpm db:migrate # apply database changes
pnpm db:seed    # starting data
pnpm google:connect          # one-time Google Calendar connection
pnpm booking:confirm <id>    # confirm a booking by hand
pnpm admin:create            # one-time: create your admin login
```

Admin: `/admin` (sign in at `/admin/sign-in`).

- Plan: Coaching Booking Website project plan doc
- Folder map: [STRUCTURE.md](STRUCTURE.md)
- Secrets needed: [.env.example](.env.example)

Separate from TRACK IT: own repository, own database, own deploy.

## Stack

Next.js 16 · TypeScript · Tailwind CSS 4 · Drizzle ORM · Zod · Vitest · Google Calendar API · Resend · PayMongo · Better Auth · Supabase Postgres + Drizzle · Supabase Storage · Better Auth · PayMongo · Google Calendar API (Meet) · Resend · Vercel Cron
