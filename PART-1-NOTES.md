# Part 1: Foundation + public site

What this part adds: the project's tooling, the design system, and the full public home page (hero, story, Assessment Call, services, client results, TRACK IT, FAQ, contact), a policies page, SEO files and the link-preview image. Booking buttons open Facebook Messenger until Part 2 adds online booking.

---

## Setup steps (do them in order; Claude will guide you one at a time)

1. **Save your current state:** `git add .` then `git commit -m "Before Part 1"`.
2. **Extract the zip into `D:\Projects`** and choose **Replace the files in the destination**.
3. **Delete `src/middleware.ts`** if it still exists. It's empty, and Next.js 16 uses `proxy.ts` instead (we add that in Part 4).
4. **Install packages:** `pnpm install`
5. **Run it:** `pnpm dev`, then open http://localhost:3000
6. **Fill in your details** in `src/config/site.ts` (every line marked `TODO`).
7. **Check it builds:** `pnpm build` (this is what Vercel runs).
8. **Commit and push:** `git add .`, `git commit -m "Part 1: public site"`, `git push`
9. **Deploy:** import the repository on Vercel.

---

## Files in this part

### Project settings (root folder)

| File | What it does |
| --- | --- |
| `package.json` | The project's ID card: name, scripts (`pnpm dev`, `build`, `lint`, `typecheck`, `format`) and the packages it uses. `"private": true` stops it ever being published to npm. |
| `tsconfig.json` | TypeScript settings. `strict` catches mistakes; `paths` lets you write `@/components/...` instead of `../../../components/...`. `moduleDetection: "force"` lets the still-empty skeleton files exist without errors. |
| `next.config.ts` | Next.js settings. Empty for now. |
| `postcss.config.mjs` | Runs Tailwind when CSS is built. |
| `eslint.config.mjs` | Code checker rules from Next.js. Run `pnpm lint`. |
| `.prettierrc.json` | Auto-formatter settings, with the plugin that sorts Tailwind classes. |
| `.gitattributes` | Keeps line endings consistent (ends the CRLF warnings). |
| `.vscode/` | Recommends the ESLint, Prettier and Tailwind extensions and formats on save. VS Code will offer to install them; say yes. |

### The content: `src/config/site.ts` (new)

**Every word, number and link on the site lives here.** The components only read from it. To change a price, a FAQ answer or your story, edit this file, never the components. The `booking.href` value decides where every Book button goes.

### App routes: `src/app/`

| File | URL | What it does |
| --- | --- | --- |
| `layout.tsx` | every page | `<html>` and `<body>`, loads the Archivo font with `next/font` (served from your own site), sets the page title template and share settings. |
| `globals.css` | every page | Loads Tailwind and defines the colour tokens: `ink`, `muted`, `mist`, `line`, `volt`, `volt-ink`. Change a colour here and the whole site follows. |
| `(site)/layout.tsx` | public pages | Header, footer and the phone-only bottom Book bar. |
| `(site)/page.tsx` | `/` | The home page: just a list of section components in reading order. |
| `(site)/policies/page.tsx` | `/policies` | Rescheduling, refunds (12-hour rule), privacy and disclaimer. |
| `not-found.tsx` | any wrong URL | The 404 page. |
| `robots.ts`, `sitemap.ts` | `/robots.txt`, `/sitemap.xml` | Tell Google what to index (admin and API excluded). |
| `opengraph-image.tsx` | share preview | Draws the 1200×630 image shown when your link is shared on Facebook or Messenger. |

### Components: `src/components/`

| File | What it does |
| --- | --- |
| `ui/button-link.tsx` | A link styled as a button, 48 px tall for easy tapping. Variants: `primary`, `volt`, `outline`, `light`. |
| `ui/section.tsx` | The wrapper every home page block uses: same spacing, eyebrow and heading. |
| `ui/icons.tsx` | Small line icons drawn as SVG (no icon library needed). |
| `site/header.tsx` | Sticky top bar; section links appear on tablet and desktop. |
| `site/mobile-book-bar.tsx` | Book button fixed to the bottom of phone screens. |
| `site/hero.tsx` | First screen: headline, 55 → 75 kg, Book button. |
| `site/photo-slot.tsx` | Before/after card: shows your photo, or the weight if no photo yet. |
| `site/my-story.tsx` | Stats and milestone timeline (dark section). |
| `site/call-details.tsx` | What the call covers, what it doesn't, and the ₱500 price card. |
| `site/services.tsx` | Diet plan and workout plan cards. |
| `site/client-results.tsx` | Hidden until you add a result to `site.results`. |
| `site/trackit-promo.tsx` | TRACK IT section; shows "Launching soon" until `trackIt.href` is set. |
| `site/faq.tsx` | Questions using `<details>`: opens and closes with zero JavaScript. |
| `site/contact.tsx`, `site/footer.tsx` | Contact links and footer. |
| `not-built-yet.tsx` | Used by pages that later parts build: shows the 404 page for now. |

### Helpers: `src/lib/`

| File | What it does |
| --- | --- |
| `utils.ts` | `cn()` joins class names; `formatPeso(500)` gives "₱500". |
| `not-implemented.ts` | Used by API routes that later parts build: answers "501 Not Implemented" for now. |

---

## Concepts to understand in this part

- **Server Components by default.** Every component here runs on the server and sends plain HTML. None of them has `"use client"`, so visitors download almost no JavaScript, which makes the site fast on mobile data.
- **Route groups.** `(site)` in brackets groups pages under a shared layout without adding `/site` to the URL.
- **Config-driven content.** Components never contain your text; they read `site.ts`. Part 4 moves some of it (services, results) into the database so you can edit it from the admin page.
- **Mobile first.** Classes without a prefix apply to phones; `sm:` (640 px+), `md:` (768 px+) add tablet and desktop changes on top. Read any `className` left to right as "phone, then bigger screens".

## Your photos

Put them in `public/images/` (e.g. `before.jpg`, `after.jpg`), then set in `site.ts`:

```ts
photos: { before: "/images/before.jpg", after: "/images/after.jpg" },
```

Portrait photos (3:4) fit best. Keep each under about 500 KB.

---

## Part 1.1: design polish

| Change | Where |
| --- | --- |
| Headings use a wider version of Archivo (the font's "wdth" axis) for an athletic look | `layout.tsx` (`axes: ["wdth"]`), `globals.css` (`@utility font-display`) |
| Hero: "Taking new clients" badge, highlighted "Your turn.", proof chips (+20 kg, 60-min call, GCash/Maya/card), +20 kg badge between the photos, volt glow behind | `components/site/hero.tsx` |
| New "How it works" section: pick a time → pay ₱500 → join on Google Meet | `components/site/how-it-works.tsx` (new), added to `(site)/page.tsx` and the header links |
| Story: progress bar from 55 kg to 75 kg | `components/site/my-story.tsx` |
| FAQ: each question is its own card; the + turns into × and goes volt when open | `components/site/faq.tsx` |
| Price card stays in view while you scroll the call details (desktop) | `components/site/call-details.tsx` |
| Phones no longer show two Book buttons (header one starts at 640 px) | `components/site/header.tsx` |
| Site icon in the browser tab | `app/icon.svg` (new) |
| Next.js dev "N" badge hidden so it doesn't cover the phone Book bar | `next.config.ts` (`devIndicators: false`) |

**Why the header fix needed a wrapper:** `ButtonLink` always adds `inline-flex`. Adding `hidden` on the same element gives two conflicting display classes, and whichever comes later in Tailwind's CSS wins, not the order you wrote them. Putting `hidden sm:block` on a wrapping `<div>` avoids the clash.
