# Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 2026-12-05 | Booking site is separate from TRACK IT | Some clients only want calls; separate repo, database and deploy |
| 2026-12-05 | Pay first, Zoom link after | Nobody joins a call they haven't paid for |
| 2026-12-05 | PayMongo Checkout + signed webhook | GCash, Maya and cards; webhook is the only proof of payment |
| 2026-12-05 | Clients book without accounts | Less friction; only the coach logs in (admin) |
| 2026-12-05 | 15-minute slot holds + unique active start time | No double bookings |
| 2026-12-05 | Build booking site before TRACK IT | It's where income starts |
| 2026-12-05 | Google Meet instead of Zoom | Zoom's free plan cuts calls at 40 min; Meet links come with a Google Calendar event |
| 2026-12-05 | Reschedule and refund cutoff: 12 hours before the call | Coach's policy |
| 2026-12-05 | Name: Fit with Simar | Clear, personal, says what the coaching is |
| 2026-12-06 | Call = 60-min Assessment Call, back to back allowed, no forced buffer | Assessment and Q&A only; no plans given in the call |
| 2026-12-06 | Diet and workout plans sold separately, offered after the call | Call is the entry point |
| 2026-12-06 | Weekly hours set later in admin | Coach decides once the site is live |
| 2026-12-06 | Drizzle ORM + postgres.js on Supabase (transaction pooler for the app, session pooler for migrations) | Type-safe SQL, migrations in Git, works on serverless |
| 2026-12-06 | Double booking blocked by a partial unique index on active bookings | The database enforces it, even under simultaneous requests |
| 2026-12-06 | Holds count as busy only until hold_expires_at | No background job needed for slots to free up; daily cron only tidies |
| 2026-12-06 | Philippine time as a fixed UTC+8 | Asia/Manila has no daylight saving |
| 2026-12-06 | PayMongo sign-ups paused: payments built but off until a key is set; manual confirm meanwhile | Keep building; switch on without code changes |
| 2026-12-06 | Google, Resend and PayMongo via plain fetch, no SDKs | Fewer dependencies; easier to see what each request does |
| 2026-12-06 | Clients notified by Google Calendar invite until a domain is verified in Resend | Resend's test sender can only email the account owner |
| 2026-12-06 | Vercel Hobby for testing only; choose commercial hosting before launch | Hobby plan is non-commercial |
| 2026-12-06 | Admin login with Better Auth; only ADMIN_EMAIL, only one account, created by script | No public sign-up to attack |
| 2026-12-06 | Admin changes use Server Actions, each starting with requireAdmin() | Less code than API routes; the check runs on the server |
| 2026-12-06 | Services/prices and client results editing moved to Part 5 | Keep Part 4 a reviewable size |
| 2026-12-06 | Prices, plans and client results live in the database, edited in the admin | One source of truth: the site shows and checkout charges the same price |
| 2026-12-06 | Public pages stay static; admin saves rebuild them (revalidatePath) | Fast pages without a database query per visitor |
| 2026-12-06 | Result photos shrunk in the browser (1600 px WebP) and stored in a public Supabase Storage bucket via REST | Fast uploads on mobile data, under Vercel's 4.5 MB limit; no extra SDK |
| 2026-12-06 | Saving a client result requires ticking "agreed in writing" (stored as consent_at) | Privacy: no photos online without permission |
| 2026-12-06 | Removed unused placeholder routes (admin REST API, reminders cron) | Admin uses Server Actions; Google Calendar already sends reminders |
