# 🎄 A Little Christmas Magic — Christmas Gift Tree

A glowing, interactive Christmas gift tree. Plant your own tree, share its link,
and let the people you love leave gifts beneath its branches. Every gift is a
little wrapped present with a name and a message inside, waiting to be opened.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 ·
Framer Motion · Supabase (Postgres) · deployable on Vercel.

---

## ✨ Features

- **A hand-built tree**: a procedural SVG with seven scalloped, pleated fir
  tiers, spiralling string lights, glossy swaying baubles, gold bead swags, a
  faceted star, a tree skirt with a pom-pom trim, and snow on the boughs and
  the ground. It is generated with a seeded RNG (and rounded), so it is
  identical on the server and the client. The tree is a still picture; every
  moving part (twinkling glows, swaying baubles, sparkles, star glow) is a small
  compositor-only layer on top, so the page stays smooth.
- **Decorate your own tree**: when planting a tree you choose the tree colour
  (evergreen, blue spruce, deep pine, frosted), lights (rainbow, warm white,
  gold, icy blue, candy cane), ornaments (classic, gilded, frost, berry, jewel),
  the star (gold, silver, rose gold), the skirt (red velvet, forest, ivory knit,
  midnight) and whether it snows, with a live preview. The decorations are
  saved with the tree and shown on its share image.
- **A calm, editorial look**: warm paper tones, Fraunces and Geist type, fine
  grain, a soft light pool, gentle snowfall on one optimised canvas, pointer
  parallax. It pauses when the tab is hidden and respects `prefers-reduced-motion`.
- **Gifts**: a two-step flow. First wrap it (box shape, 11 papers, 8 ribbons and
  10 patterns: plain, stripes, dots, stars, plaid, gingham, zigzag, snowflakes,
  hearts, confetti) with a live preview, then write a name, an optional title
  and a message. A new gift drops under the tree with a sparkle burst.
- **Opening a gift**: the box shakes, the lid flies off, light and sparkles
  burst out, and a paper note rises to reveal the sender and the
  message. A smooth animation wraps it back up when you close it.
- **Only the creator opens the gifts (optional, on by default)**: when
  planting a tree you can make its gifts creator-only. Friends with the share
  link can still visit and leave gifts, but only the creator can open them.
  The creator gets a secret owner key: their browser remembers it, and the
  Share dialog offers a private link (`/tree/<id>#key=…`) for their other
  devices. Only a hash of the key is stored, and the server checks it before
  revealing any gift.
- **Tree keys: come back to your tree from anywhere**: every new tree gets
  a key like `ABCD234XYZ-K7QM-X2PA-9RTF`, shown after planting and under
  Share. Under *Plant your own tree → My tree*, type it on any device to go
  back to your tree as its owner. The browser also remembers trees you own.
  Key lookups are rate-limited, and only a hash of each key is stored.
- **Shareable trees**: every tree has a unique URL (`/tree/<id>`), a Copy Link
  button, native sharing via the Web Share API, WhatsApp, X and email links,
  and a dynamic social preview image.
- **A live countdown** to Christmas morning (25 December 2026, in the visitor's
  local time). On Christmas Day it shows "Merry Christmas!", and from the 26th
  it counts down to the next Christmas.
- **Background music**: "Under the Glowing Branches", an original music-box
  lullaby composed and synthesised for this project (CC0, see
  [public/audio/LICENSE.md](public/audio/LICENSE.md)). It starts on the first
  interaction, because browsers block autoplay, fades in and out, and loops
  seamlessly. It has an on/off toggle with an animated equaliser and a volume
  slider, and remembers the visitor's preference for the session.
- **Persistent and shared**: gifts are stored in Netlify Blobs or Supabase, so every visitor sees
  the same tree, the gifts survive refreshes, and open tabs refresh every 20s.
- **Security and spam protection**: server-side validation with zod, text
  sanitising, a honeypot field, a minimum time-to-write check, per-visitor rate
  limits (using salted IP hashes, never raw IPs), duplicate detection, a cap of
  500 gifts per tree, same-origin checks on writes, locked-down RLS, and
  security headers. Sender names and messages are only sent to the browser when
  a gift is opened.
- **Responsive**: it works on phones, tablets, laptops and desktops. On phones,
  modals become bottom sheets.

---

## 🚀 Quick start (local)

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Without Supabase credentials, the app uses a **local JSON file store**
(`.data/store.json`, git-ignored), so everything works locally right away. For
production and for sharing with friends, connect Supabase as described below.

---

## 🗄️ Database setup (Supabase)

1. Create a free project at [supabase.com](https://supabase.com) and wait for
   it to finish provisioning.
2. Open **SQL Editor → New query**, paste the contents of
   [`supabase/schema.sql`](supabase/schema.sql) and click **Run**. The script is
   safe to run more than once, and re-running it upgrades an older database
   (new gift options, the tree `decor` column).
   It creates:
   - `trees` with an id (the share-URL slug), a name, a creation time and its
     decorations
   - `gifts` with the sender, an optional title, the message, the look (wrap,
     ribbon, pattern, shape) and a creation time
   - `rate_events`, which holds hashed visitor keys for rate limiting
   - a trigger that caps every tree at 500 gifts
   - **Row Level Security enabled on all tables, with no policies for
     `anon`/`authenticated`**, so the public anon key can neither read nor
     write anything. All access goes through the app's API routes, which
     validate and rate-limit every request.
3. Open **Project Settings → API** and copy:
   - the **Project URL**, which becomes `SUPABASE_URL`
   - the **`service_role` secret key**, which becomes `SUPABASE_SERVICE_ROLE_KEY`

> ⚠️ The service-role key bypasses RLS. It is only read on the server (API
> routes and server components that import `server-only`). Never give it a
> `NEXT_PUBLIC_` prefix, never commit it, and never paste it into client code.

---

## 🔐 Environment variables

Copy `.env.example` to `.env.local` and fill it in:

| Variable | Required | Description |
| --- | --- | --- |
| `SUPABASE_URL` | on Vercel (not needed on Netlify) | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | on Vercel (not needed on Netlify) | Service-role key, **server only** |
| `RATE_LIMIT_SALT` | recommended | A long random string used to hash visitor IPs (`openssl rand -hex 32`) |
| `NEXT_PUBLIC_SITE_URL` | optional | Public URL used in social previews (auto-detected on Vercel and Netlify) |
| `NEXT_PUBLIC_HOME_TREE_ID` | optional | Slug of the tree on the home page (default `little-magic`) |
| `NEXT_PUBLIC_HOME_TREE_NAME` | optional | Name of the home tree (default "The Little Magic Tree") |
| `NEXT_PUBLIC_SIGNATURE` | optional | Signature shown in the footer (default `souwmo04`) |

The home tree is created automatically on the first visit, with a welcome gift
from "The Little Elves".

---

## 🌐 Deploying to Netlify (easiest — no database needed)

On Netlify, gifts are stored in **Netlify Blobs**, the storage built into every
Netlify site. No Supabase project, no keys.

1. At [app.netlify.com](https://app.netlify.com), click **Add new project →
   Import an existing project → GitHub** and pick
   `souwmo04/Christmas-gift-tree`. The settings come from
   [`netlify.toml`](netlify.toml); keep them.
2. Optional but recommended, under **Environment variables**: `RATE_LIMIT_SALT`
   (any long random string). `NEXT_PUBLIC_SITE_URL` is detected automatically
   from Netlify's `URL`; set it only if you use a custom domain.
3. Click **Deploy**. Your tree is live at `https://<name>.netlify.app`.

Gifts are saved under the `christmas-gift-tree` store (visible in the site's
**Blobs** tab). If `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set,
Supabase is used instead.

Storage is chosen automatically: Supabase if configured → Netlify Blobs on
Netlify → a local JSON file (`.data/store.json`) for development.

---

## ☁️ Deploying to Vercel

1. Push this repository to GitHub, which is already done if you're reading this there.
2. Go to [vercel.com/new](https://vercel.com/new) and import
   `souwmo04/Christmas-gift-tree`. The framework is detected as **Next.js**;
   keep the default build settings (`npm run build`).
3. Under **Environment Variables**, add `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY` and `RATE_LIMIT_SALT`, plus any of the optional
   variables above, for **Production** and **Preview**.
4. Click **Deploy**. Your tree will be live at
   `https://<project>.vercel.app`, and every shared tree at
   `https://<project>.vercel.app/tree/<id>`.
5. Optional: add a custom domain under **Settings → Domains** and set
   `NEXT_PUBLIC_SITE_URL` to it.

Or use the CLI:

```bash
npm i -g vercel
vercel login
vercel link
vercel env add SUPABASE_URL
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add RATE_LIMIT_SALT
vercel --prod
```

> If the app is deployed on Vercel without the Supabase variables, the tree
> still renders, but gift features show a friendly "storage not connected"
> notice. Vercel's filesystem is read-only, so the local file store is disabled
> there.

---

## 🧭 How it works

```
src/
  app/
    page.tsx                     home page (renders the home tree)
    tree/[id]/page.tsx           public, shareable tree page
    tree/[id]/opengraph-image    dynamic social preview
    api/trees                    POST  plant a new tree
    api/trees/[id]               GET   tree + gift summaries (no names or messages)
    api/trees/[id]/gifts         POST  leave a gift (validated, rate-limited)
    api/trees/[id]/gifts/[gid]   GET   open a gift (reveals sender + message)
  components/
    scene/                       procedural SVG tree, ground, gift pile
    gift/                        gift art, leave/open modals, gift list
    atmosphere/                  sky layers + snow/particle canvas
    music/                       audio provider + controls
    ui/                          modal, countdown, share, create, toast
  lib/
    server/                      store interface, Supabase + file stores, service helpers
    validation.ts                zod schemas + text sanitising
    gift-styles.ts               wraps, ribbons, patterns, shapes
supabase/schema.sql              database schema + RLS lockdown
scripts/render-music.mjs         composes and renders the background music
```

## 🎼 Regenerating the music

The soundtrack is produced by `scripts/render-music.mjs`, an additive-synthesis
music box with a pad, bass and reverb. To tweak the tempo, melody or mix, edit
the script and run:

```bash
npm run music   # requires ffmpeg on PATH
```

## 📜 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run music` | Re-render the background music |

Merry Christmas! ✨
