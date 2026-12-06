# Part 2: Database + booking

What this part adds: your Supabase database (6 tables), the maths that turns your weekly hours into bookable times, the `/book` page, 15-minute slot holds, a booking status page, and a guarantee that two people can never book the same time. Every "Book a call" button now goes to `/book`.

Payment is Part 3. Until then, a held booking tells the client to message you on Facebook to pay.

---

## Setup steps (Claude guides you one at a time)

1. Commit your current work.
2. Extract the zip into `D:\Projects` → **Replace**.
3. Install the new packages:
   - `pnpm add drizzle-orm postgres zod`
   - `pnpm add -D drizzle-kit tsx vitest`
4. Create `.env.local` with `DATABASE_URL` and `DIRECT_URL` from Supabase.
5. `pnpm db:generate` → writes the SQL for your tables into `drizzle/`.
6. `pnpm db:migrate` → creates the tables in Supabase.
7. `pnpm db:seed` → adds settings, services and sample hours (every day 2–8 pm).
8. `pnpm test` → runs the slot tests.
9. `pnpm dev` → try a booking at http://localhost:3000/book, then see it in Supabase.
10. `pnpm build`, commit, push.

### New packages

| Package | What it's for |
| --- | --- |
| `drizzle-orm` | Write database queries in TypeScript, with autocomplete and type checking |
| `postgres` | The driver that actually talks to Postgres |
| `zod` (v4) | Checks the booking form's data on the server |
| `drizzle-kit` (dev) | Turns `src/db/schema` into SQL migrations and runs them |
| `tsx` (dev) | Runs TypeScript scripts directly (the seed script) |
| `vitest` (dev) | Runs unit tests |

### New commands

| Command | What it does |
| --- | --- |
| `pnpm db:generate` | Compares `src/db/schema` with the last migration and writes a new SQL file in `drizzle/` |
| `pnpm db:migrate` | Applies any new SQL files to Supabase |
| `pnpm db:seed` | Adds starting data (safe to run again) |
| `pnpm db:studio` | Opens a browser tool to look at and edit your data |
| `pnpm test` | Runs the tests in `tests/unit` |

---

## How it fits together

```
/book (page)  ──GET /api/slots──▶  availability.service ──▶ lib/slots.ts (the maths)
   │                                     └── reads settings, hours, time off, bookings
   └──POST /api/bookings──▶ validation (Zod) ──▶ booking.service.createHold()
                                                   ├─ checks the slot is really open
                                                   ├─ expires old holds
                                                   ├─ saves the client (by email)
                                                   └─ inserts the booking ← database refuses duplicates
   then ──▶ /booking/[id] (status page with the 15-minute countdown)
```

## Files in this part

### Database: `src/db/`

| File | What it does |
| --- | --- |
| `index.ts` | `getDb()` opens the connection the first time it's needed. `prepare: false` is required by Supabase's pooler. Kept on `globalThis` in development so hot reloads don't pile up connections. |
| `schema/settings.ts` | One row of booking rules: slot length (60), buffer (0), notice (12 h), how far ahead (21 days), hold time (15 min). |
| `schema/services.ts` | Assessment Call (bookable, ₱500) and the two plans. |
| `schema/availability-rules.ts` | Your weekly hours: weekday + start + end, in Philippine time. |
| `schema/blocked-times.ts` | Time off. |
| `schema/clients.ts` | One row per email. |
| `schema/bookings.ts` | One row per call, with status. **The unique index on `starts_at` for active bookings is what makes double booking impossible.** |
| `drizzle.config.ts` (root) | Tells Drizzle Kit where the schema is and which database to migrate. |
| `scripts/seed.ts` | Starting data, and turns on Row Level Security so Supabase's public API can't touch your tables. |

### Logic: `src/lib/` and `src/server/`

| File | What it does |
| --- | --- |
| `lib/dates.ts` | Philippine-time helpers. The database stores UTC; Manila is always UTC+8. Dates travel as `"YYYY-MM-DD"` strings so they never shift a day. |
| `lib/slots.ts` | **The core maths.** Weekly hours → open slots, minus bookings, time off, too-soon and too-far times. No database, no clock: everything is passed in, so it's easy to test. |
| `server/services/availability.service.ts` | Loads the data and calls `lib/slots`. |
| `server/services/booking.service.ts` | `createHold()`, `expireStaleHolds()`, `getBookingForClient()` (no email or phone, since the status link can be shared). |
| `server/validation/booking.ts` | What a valid booking looks like, with friendly error messages. Includes a hidden "honeypot" field that only bots fill in. |
| `tests/unit/slots.test.ts` | 5 tests for the slot maths (UTC conversion, notice, overlaps, buffer, closed days). |

### API routes: `src/app/api/`

| Route | What it does |
| --- | --- |
| `GET /api/slots` | Every open time from today to the end of the booking window. |
| `POST /api/bookings` | Holds a slot. 201 = held, 400 = form errors, 409 = just taken. |
| `GET /api/bookings/[id]` | A booking's status (Part 3's payment page polls this). |
| `GET /api/cron/expire-holds` | Daily cleanup of old holds, only callable with `CRON_SECRET`. Scheduled in `vercel.json`. |

### Pages and components

| File | What it does |
| --- | --- |
| `app/book/page.tsx` | Server component: title, facts and policy note. Renders the flow below. |
| `components/booking/booking-flow.tsx` | `"use client"`: loads slots, day → time → details → hold. On "just taken", shows a message and reloads the times. |
| `components/booking/week-strip.tsx` | Swipeable row of days; days with nothing open are greyed out. |
| `components/booking/time-slots.tsx` | Big tappable time buttons, 3 per row on phones. |
| `components/booking/details-form.tsx` | Name, email, mobile, optional note, with server error messages under each field. |
| `app/booking/[id]/page.tsx` | The status page (always fresh from the database, hidden from Google). |
| `components/booking/booking-status.tsx` | What the status page says for held / confirmed / expired / cancelled. |
| `components/booking/hold-countdown.tsx` | The 14:59… countdown; refreshes the page when it hits zero. |

---

## Concepts to understand in this part

- **Server vs client components.** `/book` is a server component (fast, static HTML). Only `BookingFlow` and its children have `"use client"`, because they react to taps. Server components can talk to the database; client components can't (and shouldn't).
- **Never trust the browser.** The form checks nothing that matters; the server re-validates every field with Zod and re-checks that the slot is open before holding it.
- **Two layers against double booking.** 1) `createHold` checks the slot is open. 2) If two requests pass that check at the same instant, the database's unique index accepts only one; the other gets error `23505` and the client sees "That time is no longer available."
- **Holds expire by themselves.** A hold counts as busy only while `hold_expires_at` is in the future, so nothing has to run for a slot to free up. The cron job just tidies the data.
- **Migrations.** You never edit tables by hand. Change `src/db/schema`, run `db:generate` (writes SQL you can read in `drizzle/`), then `db:migrate`. The SQL files are committed, so the database's history is in Git.
- **Two connection strings.** `DATABASE_URL` (transaction pooler, port 6543) is for the website: many short requests. `DIRECT_URL` (session pooler, port 5432) is for migrations.

## Changing your hours (until the admin page in Part 4)

Supabase → **Table Editor** → `availability_rules`. Weekday: 0 = Sunday … 6 = Saturday. Times in Philippine time, e.g. `14:00` to `20:00`. Delete rows for days you don't work. Or run `pnpm db:studio`.

## Note on Vercel cron

The free Hobby plan runs cron jobs at most once a day, so `vercel.json` schedules cleanup daily (2 am Philippine time). That's enough, because holds already expire on their own.
