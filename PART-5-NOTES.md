# Part 5: Services, client results, and finishing touches

What this part adds:

| Screen | URL | What you can do |
| --- | --- | --- |
| Services & prices | `/admin/services` | Change the call's name, description and **price** · edit, hide, reorder, add or delete plans (empty price = "Price shared after your call") |
| Client results | `/admin/results` | Add a client's before/after photos, first name, months and a quote · edit · hide · delete |
| More (phones) | `/admin/more` | Payments, Services, Results, View website, Sign out |

The home page, `/book` and `/policies` now read the call's name, price and length, your plans and your client results **from the database**. One price, everywhere: what the site shows is what checkout charges.

---

## Setup steps (Claude guides you one at a time)

1. Commit, extract into `D:\Projects` → Replace, delete the old placeholder files.
2. Supabase: create a public bucket called `results`; put `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env.local`.
3. `pnpm db:generate` → `pnpm db:migrate` (adds the `testimonials` table) → `pnpm db:seed` (locks it from the public API).
4. `pnpm dev` → try Services & prices and Client results.
5. `pnpm lint`, `pnpm typecheck`, `pnpm build`, commit, push. Add the 2 Supabase variables to Vercel; redeploy.

---

## How a photo gets from your phone to the home page

```
Pick a photo (3–8 MB from a phone camera)
   │  photo-input.tsx: drawn onto a canvas at max 1600 px → WebP (~200–400 KB)
   ▼
POST /api/admin/uploads ── not you? 401
   │  checks type and size, gives it a random name (uuid.webp)
   ▼
Supabase Storage, bucket "results" ── returns the path
   │
Save result (server action) ── zod checks + "agreed in writing" box
   ▼
testimonials table ── revalidatePath("/") rebuilds the home page
   ▼
Home page: <Image> from https://<project>.supabase.co/storage/v1/object/public/results/<path>
```

- **Why shrink in the browser:** phone photos are huge. Shrinking first makes uploads fast on mobile data and keeps them under Vercel's 4.5 MB request limit.
- **Why random names:** nobody can guess file names, and a new photo never overwrites one a cached page still shows.
- **Replaced or deleted photos** are removed from storage too, so you don't pay for files nobody sees.
- **The secret key never reaches the browser.** Only the upload route and the actions (both behind your login) use it.

## How prices stay in sync

```
Admin → Services → Save
   ├─ services table updated
   └─ revalidatePath("/", "layout") → home, /book, /policies rebuilt with the new price
New booking → createHold() saves the price on the booking → PayMongo charges that amount
```

Already-booked calls keep the price they were booked at. The call **length** comes from Hours → Booking rules (that's what the calendar actually uses).

The home page is still **static** (built once, served instantly). It's only rebuilt when you save something in the admin. `getPublicCatalog()` uses React's `cache()`, so the layout, hero and price card share one database query.

## SEO added

- **Structured data** (JSON-LD) on the home page: a `ProfessionalService` with your Assessment Call as an `Offer` (price in PHP), and your FAQ as an `FAQPage`. Google can show these as rich results.
- `/book` added to the sitemap.

## Cleaned up

The empty placeholder files from Part 1 were removed: the unused admin REST API (the admin uses Server Actions), the reminders cron and emails (Google Calendar already reminds clients), rate-limit, and the "not built yet" stubs.

A **GitHub Actions** workflow (`.github/workflows/ci.yml`) now runs lint, type-check and tests on every push. A green tick on GitHub is good to show on a resume.

## Files in this part

| File | What it does |
| --- | --- |
| `src/db/schema/testimonials.ts` | The results table: first name, months, quote, two photo paths, shown/hidden, order, `consent_at`. |
| `src/lib/storage.ts` | Supabase Storage with plain fetch: upload, delete, public URL. |
| `src/app/api/admin/uploads/route.ts` | Receives one photo (admin only), checks it, stores it. |
| `src/components/admin/photo-input.tsx` | Photo picker: shrink → upload → preview. |
| `src/components/admin/result-form.tsx` | Add/edit a result. Keeps what you typed if something needs fixing. |
| `src/app/admin/(dashboard)/results/*` | List, new, edit (with delete). |
| `src/app/admin/(dashboard)/services/page.tsx` | The call and plans, each its own form. |
| `src/app/admin/(dashboard)/more/page.tsx` | Phone menu. |
| `src/server/services/catalog.service.ts` | `getPublicCatalog()` for the site; list, update, add, delete for the admin. |
| `src/server/services/testimonial.service.ts` | Results for the site and the admin. |
| `src/server/validation/admin.ts` | New checks: `serviceSchema`, `testimonialSchema`. |
| `src/app/admin/(dashboard)/actions.ts` | New actions: save service, add/delete plan, save/delete result. |
| `src/lib/require-admin.ts` | New `getAdminUser()` for API routes (answers 401 instead of redirecting). |
| `src/components/admin/confirm-button.tsx` | Can now run a different action (Delete inside an edit form). |
| `src/components/admin/nav-items.ts`, `mobile-nav.tsx` | 7 sections on desktop; 4 + More on phones. |
| `src/components/site/*` | Hero, how-it-works, call-details, services, client-results, mobile-book-bar take the data as props. |
| `src/app/(site)/page.tsx`, `layout.tsx`, `policies`, `src/app/book/page.tsx` | Read from the database. |
| `src/app/api/bookings/route.ts`, `booking.service.ts` | Checkout charges the booking's saved price. |
| `src/config/site.ts` | Prices, plans and results removed (now in the admin). Story, FAQ and contact text stay here. |
| `next.config.ts` | Allows images from `*.supabase.co`; serves AVIF/WebP. |
| `scripts/seed.ts` | Locks the new table from Supabase's public API. |
| `.github/workflows/ci.yml` | CI on every push. |

**Note:** the FAQ text in `src/config/site.ts` still says "60 minutes" and "₱500". If you change the price or length, update the FAQ words too.

---

## Launch checklist (after Part 5)

1. Your own photos: add `public/images/before.jpg` and `after.jpg`, set them in `site.ts` (`transformation.photos`). Rewrite the story milestones. Fill in your Facebook and TikTok links.
2. Set your real hours in Admin → Hours; remove the sample ones.
3. PayMongo, when sign-ups reopen: `PAYMONGO_SECRET_KEY`, webhook to `/api/webhooks/paymongo`, `PAYMONGO_WEBHOOK_SECRET`.
4. Buy a domain → verify it in Resend → `EMAIL_FROM=Fit with Simar <hello@yourdomain>`.
5. Move to hosting that allows commercial use; set `NEXT_PUBLIC_SITE_URL` and `BETTER_AUTH_URL` to the domain.
6. Google Cloud: add the domain to the OAuth branding page.
7. Test the whole flow on your phone: book → pay → email → Meet link.
