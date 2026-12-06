# Part 3: Google Meet, emails and payments

What this part adds: when a booking is confirmed, the site puts the call on your Google Calendar with a Meet link (Google emails the client the invite), emails you a "new booking" alert, and emails the client a confirmation with a calendar file. The PayMongo checkout and webhook are fully written and **switch on by themselves** once `PAYMONGO_SECRET_KEY` is set. Until then, a held booking asks the client to message you, and you confirm it with one command.

---

## Setup steps (Claude guides you one at a time)

1. Commit, extract the zip into `D:\Projects` → Replace.
2. `pnpm db:generate` then `pnpm db:migrate`: adds the `payments` and `webhook_events` tables and 3 new booking columns.
3. `pnpm google:connect`: sign in with your Gmail, allow calendar access, paste the printed `GOOGLE_REFRESH_TOKEN` into `.env.local`.
4. `pnpm dev`, book a test slot with **your own Gmail** as the client email.
5. `pnpm booking:confirm <booking-id>`: confirms it like a payment would. Check: the event with a Meet link is in your Google Calendar, you got the "New booking" email, and the booking page shows "You're booked" with a Join button.
6. `pnpm build`, commit, push.
7. Add the new variables to Vercel (Settings → Environment Variables), then redeploy.

### New commands

| Command | What it does |
| --- | --- |
| `pnpm google:connect` | One-time: connects your Google Calendar, prints the refresh token |
| `pnpm booking:confirm <id>` | Confirms a booking by hand (testing, or a client who paid you directly) |

---

## What happens when a booking is confirmed

```
payment webhook (PayMongo) ─┐
                            ├─▶ confirmBooking()  →  status = confirmed
pnpm booking:confirm ───────┘           │
                                        ▼
                         onBookingConfirmed()   (each step independent)
                           1. Google Calendar event + Meet link → Google invites the client
                           2. "New booking" email → you
                           3. Confirmation email + .ics → client (needs your own domain in Resend)
```

If one step fails (Google down, email refused), the others still run and the booking stays confirmed. Check the terminal (or Vercel → Logs) for `[confirm]` messages.

## Files in this part

### Integrations: `src/lib/`

| File | What it does |
| --- | --- |
| `google-calendar.ts` | Trades your refresh token for a 1-hour access token, creates the event with `conferenceData.createRequest` (that's what makes Google add a Meet link) and `sendUpdates=all` (that's what makes Google email the client). Plain `fetch`, no Google library. |
| `email.ts` | Sends through Resend's REST API with `fetch`. Skips quietly if not configured. |
| `ics.ts` | Builds a `.ics` calendar file for the confirmation email. |
| `paymongo.ts` | `createCheckoutSession()` (amount in centavos, GCash/Maya/card/QR Ph, your booking id in `metadata`) and `verifyWebhookSignature()`. `paymentsEnabled()` = is the secret key set. |
| `utils.ts` | Adds `escapeHtml()`, so a client typing `<script>` in their name can't break your emails. |

### Emails: `src/emails/`

| File | What it does |
| --- | --- |
| `layout.ts` (new) | Shared email look: inline styles only, because Gmail and Outlook ignore stylesheets. |
| `booking-confirmed.tsx` | To the client: when, Meet link, what to prepare, reschedule rule. |
| `new-booking-alert.tsx` | To you: client details, topic, Meet link. Also the "paid for a taken slot" alert. |

### Logic: `src/server/services/`

| File | What it does |
| --- | --- |
| `booking.service.ts` | Adds `confirmBooking()`, `attachCheckout()`, `releaseHold()`. A payment that arrives just after the hold expired still confirms if the slot is free; if someone took it, you get an alert to rebook or refund. |
| `notification.service.ts` (new) | Runs the three after-confirmation steps. |
| `payment.service.ts` | Handles a verified PayMongo event: logs it in `webhook_events` (so a repeated webhook is ignored), saves the payment, confirms the booking. |

### Database

| Change | Why |
| --- | --- |
| `payments` table | One row per payment, amounts in **centavos** (₱500 = 50000) so there's never a rounding error. `provider_ref` is unique: the same payment can't be saved twice. |
| `webhook_events` table | Every webhook by id; `processed_at` set only after success, so a failed one is retried. |
| `bookings` + `checkout_id`, `checkout_url`, `confirmed_at` | Lets a client return to the payment page, and records when it was confirmed. |

### Routes and pages

| File | What it does |
| --- | --- |
| `api/bookings` | After holding the slot, creates the PayMongo checkout (if payments are on) and returns its URL. If PayMongo fails, the hold is released so the slot isn't stuck. |
| `api/webhooks/paymongo` | Reads the **raw** body (the signature is over the exact text), verifies, handles. Answers 500 on failure so PayMongo retries. |
| `book/page.tsx` | The button reads "Continue to payment · ₱500" when payments are on. |
| `booking/[id]/page.tsx` + `booking-status.tsx` | Held: "Continue to payment" (or "Message me to pay"). Back from PayMongo (`?paid=1`): "Confirming your payment…". |
| `components/booking/payment-poller.tsx` (new) | Checks the status every 3 s after payment, refreshes when confirmed. |
| `scripts/get-google-refresh-token.ts` | The one-time Google connection (a tiny local server catches Google's reply). |
| `scripts/confirm-booking.ts` | Manual confirmation. |

---

## Concepts to understand in this part

- **OAuth refresh vs access tokens.** The refresh token is long-lived and secret; it's only ever sent to Google to get short-lived access tokens, which are what actually call the Calendar API.
- **Webhooks are the source of truth.** The redirect back from PayMongo can be faked or skipped (closed tab, lost signal). Only the signed server-to-server webhook confirms a booking.
- **HMAC signatures.** PayMongo hashes the body with a secret only you and they know. If even one character changes, the signature no longer matches.
- **Idempotency.** Providers retry webhooks; your code must give the same result if it sees the same event twice (the `webhook_events` and unique `provider_ref` checks).
- **Feature switches by environment variable.** Payments, Google and email each turn on when their keys exist, so the site works at every stage of setup.

## Launch checklist (from earlier decisions)

- [ ] PayMongo account (sign-ups paused, waiting): add `PAYMONGO_SECRET_KEY`, create a webhook for `checkout_session.payment.paid` → `https://<site>/api/webhooks/paymongo`, add `PAYMONGO_WEBHOOK_SECRET`.
- [ ] Buy your domain, verify it in Resend, change `EMAIL_FROM` to e.g. `Fit with Simar <bookings@yourdomain.com>` so clients get confirmation emails.
- [ ] Choose hosting for commercial use (Vercel Pro, or a free host that allows it).
- [ ] Add the domain to Google Cloud → Branding (home page, privacy policy, authorized domain).
