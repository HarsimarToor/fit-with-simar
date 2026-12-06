# Part 4: The admin page

What this part adds: your own login at `/admin`, and the screens to run the business day to day. The most important one is **Overview → Awaiting payment**: when a client pays you by GCash, tap **Paid: confirm** and the calendar event, Meet link and emails all happen. No more terminal command.

| Screen | URL | What you can do |
| --- | --- | --- |
| Sign in | `/admin/sign-in` | Email + password (only your ADMIN_EMAIL can ever have an account) |
| Overview | `/admin` | Next call with a Join button · calls this week · earned this month · clients (new this month) · **Awaiting payment** with one-tap confirm · coming up |
| Bookings | `/admin/bookings` | Tabs: Upcoming · Awaiting payment · Past · Cancelled |
| Booking | `/admin/bookings/[id]` | Confirm · Cancel (Google tells the client) · Call happened / No-show · Reschedule to any open time (Google emails the new time) |
| Clients | `/admin/clients` | Everyone who booked, calls taken, total paid |
| Client | `/admin/clients/[id]` | Contact details, **private notes**, booking history |
| Hours & time off | `/admin/availability` | Weekly hours per day · time off (whole days or part of a day) · booking rules (call length, break, notice, how far ahead, time to pay) |
| Payments | `/admin/payments` | Online payments (fills up once PayMongo is on) |

On phones: a bottom tab bar. On tablets and desktops: a sidebar.

Services/prices and client results editing come in Part 5.

---

## Setup steps (Claude guides you one at a time)

1. Commit, extract into `D:\Projects` → Replace.
2. `pnpm add better-auth@1` (the login library).
3. In `.env.local`, fill `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=http://localhost:3000`, `ADMIN_EMAIL=itsharsimartoor@gmail.com`.
4. `pnpm db:generate` → `pnpm db:migrate` (adds 4 login tables).
5. `pnpm admin:create` → type a password (10+ characters).
6. `pnpm dev` → http://localhost:3000/admin → sign in.
7. `pnpm build`, commit, push. In Vercel add `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=https://fit-with-simar.vercel.app`, `ADMIN_EMAIL`; redeploy.

---

## How the login works

```
Sign-in form ──POST /api/auth/sign-in/email──▶ Better Auth
                                                ├─ checks the password against the HASH in `account`
                                                ├─ creates a row in `session`
                                                └─ sets an HttpOnly cookie in your browser
Every admin page/action ──▶ requireAdmin()
                                ├─ reads the cookie, looks up the session
                                └─ not you? → redirect to /admin/sign-in
```

- **Passwords are never stored**, only a hash (a one-way scramble). Even with the database, nobody can read your password.
- **HttpOnly cookie:** JavaScript on the page can't read it, so a malicious script can't steal your login.
- **Sign-ups are closed by a database hook:** a new account is allowed only if it's ADMIN_EMAIL *and* no account exists yet. Someone calling the sign-up URL directly gets "Sign-ups are closed."
- **Sessions last 30 days**, renewed each day you use the admin.

## Files in this part

### Login

| File | What it does |
| --- | --- |
| `src/db/schema/auth.ts` | Better Auth's 4 tables: `user`, `session`, `account` (holds the password hash), `verification`. |
| `src/lib/auth.ts` | Better Auth setup: Drizzle adapter, email + password (min 10), 30-day sessions, the "only you" hook, `nextCookies()` plugin. Created lazily like the database. |
| `src/lib/auth-client.ts` | Browser helpers: `authClient.signIn.email()`, `authClient.signOut()`. |
| `src/lib/require-admin.ts` | The guard every admin page and action calls first. |
| `src/app/api/auth/[...all]/route.ts` | Hands every `/api/auth/*` request to Better Auth. |
| `scripts/create-admin.ts` | Asks for your password and creates the one admin account. |
| `src/app/admin/(auth)/sign-in/page.tsx`, `components/admin/sign-in-form.tsx` | The sign-in screen. |

### Admin logic

| File | What it does |
| --- | --- |
| `src/app/admin/(dashboard)/actions.ts` | **Server Actions**: confirm, cancel, mark outcome, reschedule, save notes, add/remove hours and time off, save rules. Each one starts with `requireAdmin()`, validates input with Zod, then refreshes the pages. |
| `server/services/admin-stats.service.ts` | The overview numbers in one go (week and month in Philippine time). |
| `server/services/booking.service.ts` | Adds `cancelBooking`, `markCallOutcome`, `rescheduleBooking`, `listBookings`, `getBookingDetail`. |
| `server/services/client.service.ts` | Clients list with totals (one SQL query with `filter`), detail, notes. |
| `server/services/availability.service.ts` | Adds editing for hours, time off and rules. |
| `server/services/payment.service.ts` | Adds `listPayments`. |
| `server/validation/admin.ts` | Zod rules for the admin forms (e.g. end time after start time). |
| `lib/google-calendar.ts` | Adds `moveCallEvent` (for reschedules). |
| `lib/dates.ts` | Adds week/month ranges in Manila time and a short date format. |

### Admin screens

| File | What it does |
| --- | --- |
| `app/admin/(dashboard)/layout.tsx` | Login check for every admin page; sidebar + phone tab bar; never indexed by Google. |
| `page.tsx`, `bookings/…`, `clients/…`, `availability/page.tsx`, `payments/page.tsx` | The screens above. Server Components: they read the database directly, no API calls. |
| `components/admin/confirm-button.tsx` | Submit button that asks "are you sure?" for risky actions and shows "Working…". |
| `components/admin/page-header.tsx` | Page title, plus the one-line message after an action (`?notice=…`). |
| `components/admin/status-badge.tsx` | Coloured status labels. |

---

## Concepts to understand in this part

- **Server Actions.** A function marked `"use server"` can be put straight into `<form action={…}>`. The browser posts the form, Next.js runs the function on the server, and the page refreshes. No `fetch`, no API route. But anyone can post to it, so **each action checks `requireAdmin()` itself**; the page being hidden is not protection.
- **Authentication vs authorization.** Authentication = "who are you?" (the login). Authorization = "are you allowed?" (`email === ADMIN_EMAIL`). Both are checked on every request.
- **`revalidatePath`.** After a change, it tells Next.js to rebuild the affected pages with fresh data.
- **Forms that work without JavaScript.** Admin forms are plain HTML forms with server actions, so they work even on a slow phone connection; JavaScript only adds the "are you sure?" and "Working…".
- **Manual payments, properly recorded.** Confirming by hand sets `confirmed_at` and status, so revenue and history stay correct even before PayMongo.
