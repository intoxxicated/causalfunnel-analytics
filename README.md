# CausalFunnel Analytics

A small full-stack user analytics application that captures `page_view` and `click` events from any webpage, stores them in MongoDB, and visualizes sessions and click heatmaps in a dashboard.

Built for the **CausalFunnel — Full Stack Engineer** assignment.

---

## Tech Stack

- **Frontend / Backend:** [Next.js 14](https://nextjs.org/) (App Router) with TypeScript — single app for both the dashboard and the API routes.
- **Database:** [MongoDB](https://www.mongodb.com/) (local or Atlas) via the official `mongodb` Node driver.
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) with custom CSS animations (shimmer, fade-up, pulse, float).
- **Tracker:** Plain vanilla JavaScript (`public/tracker.js`) — no framework, no bundler — served as a static file. Works on any HTML page.

---

## Features

### 1. Tracking Script (`public/tracker.js`)
- Drop-in tag: `<script src="/tracker.js" async></script>`
- Generates a `session_id` once per visitor and stores it in **localStorage** (falls back to a cookie if localStorage is blocked).
- Tracks:
  - `page_view` on initial load and on SPA navigation (`pushState` / `replaceState` / `popstate`).
  - `click` everywhere, capturing client `x` / `y` coordinates, target tag, and a snippet of the target text.
- Sends events with **`navigator.sendBeacon`** when available (survives page unload), falls back to `fetch` with `keepalive`.
- Each event payload: `session_id`, `type`, `url`, `timestamp`, viewport size, referrer, user agent (+ `x`, `y`, `target_tag`, `target_text` for clicks).

### 2. Backend API (Next.js Route Handlers)
| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/events` | Validate and insert a tracking event. |
| `GET`  | `/api/sessions` | List sessions with totals, page views, clicks, first/last seen (sorted by recency). |
| `GET`  | `/api/sessions/[id]/events` | Ordered events for one session (the user journey). |
| `GET`  | `/api/heatmap` | List page URLs that have clicks (with counts). |
| `GET`  | `/api/heatmap?url=<encoded>` | Click points (`x`, `y`, viewport size) for the given URL. |

Indexes are created automatically on first DB access: `{ session_id: 1, timestamp: 1 }`, `{ url: 1, type: 1 }`, `{ timestamp: -1 }`.

### 3. Dashboard
- **Home** — hero, embed snippet, and links into the rest of the app.
- **Demo** (`/demo`) — sample page with buttons, links, product grid, pricing tiers. Loads the tracker so you can generate test traffic.
- **Sessions** (`/dashboard`) — stat cards (sessions / events / page views / clicks), filterable table of sessions with relative “last seen” times, and skeleton loaders while data loads.
- **Session detail** (`/dashboard/sessions/[id]`) — duration + counts summary plus a vertical **timeline of the user journey** with colored markers per event type.
- **Heatmap** (`/dashboard/heatmap`) — URL picker, **heat-mode** (canvas-rendered intensity blob with adjustable radius / intensity sliders and a color legend) and **dot-mode**.

### 4. UI Polish
- Glassmorphism cards over a layered radial-gradient background.
- Gradient headings, animated mount-in (fade-up), pulse / float micro-interactions.
- Shimmer skeletons for tables, stat cards, timeline rows, and the heatmap canvas.
- Friendly error state that surfaces clear next steps when the DB is unreachable.

---

## Setup

### Prerequisites
- Node.js **20+** and npm
- A MongoDB instance — either:
  - **MongoDB Atlas** (free tier is fine) — recommended for hosted deployments, or
  - **Local MongoDB** running on `mongodb://localhost:27017`.

### Install

```bash
git clone <your-repo-url>
cd causalfunnel-analytics
npm install
```

### Environment

Copy the example file and fill in your connection string:

```bash
cp .env.example .env.local
```

```env
# .env.local
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/
MONGODB_DB=causalfunnel_analytics
```

> ⚠️ **Atlas users:** when you copy a connection string from the Atlas UI it contains a literal `<db_password>` placeholder. Replace that (including the angle brackets) with the real password for your database user (Atlas → Security → Database Access). URL-encode special characters (`@` → `%40`, `:` → `%3A`, etc.). Also whitelist your IP in **Security → Network Access** (or `0.0.0.0/0` for development).

### Run

```bash
npm run dev      # http://localhost:3000
# or
npm run build && npm run start
```

Open <http://localhost:3000>, head to **/demo**, click around, then visit **/dashboard** and **/dashboard/heatmap**.

### Use the tracker on another page

Once the app is running (or deployed), embed the tracker on any page with:

```html
<script src="https://<your-host>/tracker.js" async></script>
```

The tracker auto-detects its origin and posts events back to `/api/events` on the same host.

---

## Project Layout

```
causalfunnel-analytics/
├─ app/
│  ├─ api/
│  │  ├─ events/route.ts                 # POST /api/events
│  │  ├─ sessions/route.ts               # GET  /api/sessions
│  │  ├─ sessions/[id]/events/route.ts   # GET  /api/sessions/:id/events
│  │  └─ heatmap/route.ts                # GET  /api/heatmap[?url=...]
│  ├─ dashboard/
│  │  ├─ page.tsx                        # Sessions list
│  │  ├─ heatmap/page.tsx                # Heatmap view
│  │  └─ sessions/[id]/page.tsx          # Session journey
│  ├─ demo/page.tsx                      # Demo page (loads tracker)
│  ├─ layout.tsx · page.tsx · globals.css
├─ components/                           # NavBar, Skeleton, StatCard, ErrorState, EmptyState
├─ lib/mongodb.ts                        # Cached Mongo client + index creation
├─ public/tracker.js                     # Drop-in tracker script
├─ tailwind.config.js · next.config.js · tsconfig.json
└─ README.md
```

### Event document shape

```ts
{
  session_id: string;
  type: "page_view" | "click";
  url: string;
  timestamp: Date;
  viewport_w?: number;
  viewport_h?: number;
  referrer?: string;
  user_agent?: string;
  // click-only
  x?: number;
  y?: number;
  target_tag?: string;
  target_text?: string;
}
```

---

## Assumptions & Trade-offs

- **Single Next.js app** instead of a separate Express/Flask backend. The assignment allows Node.js and this keeps deployment to a single Vercel project. API routes live under `app/api/*` and are server-only (`runtime = "nodejs"`, `dynamic = "force-dynamic"`).
- **`localStorage` first, cookie fallback** for `session_id` (the assignment says either is fine). Cookie is `path=/; max-age=30d`.
- **CORS** is permissive (`Access-Control-Allow-Origin: *`) on `/api/*` and `/tracker.js` so the tracker can be embedded on any origin. Tighten this for production.
- **No authentication on the dashboard.** This is a take-home; in real life the dashboard would sit behind auth and the ingest endpoint behind a write key + rate limiting.
- **Indexes** are created lazily on first request. Fine for a small app; for production it’d move to a migration step.
- **Heatmap scaling:** click coordinates are stored in the user’s viewport pixel space. The dashboard normalizes each point against its captured viewport and renders onto a fixed 1200×800 canvas. This handles mixed devices without storing per-page DOM context, but it’s an approximation — accurate enough for a heatmap, not for replay.
- **Form/input typing isn’t tracked** — only `page_view` and `click`, per the spec.
- **Beacon-first delivery:** events use `navigator.sendBeacon` when available so they survive page unload. The fallback uses `fetch({ keepalive: true })`.
- The page-view sweep on history changes picks up most SPA routing but is heuristic — a few SPAs use unusual nav patterns and may need a custom hook.

---

## Production / Hosting Notes

- **Vercel** — works out of the box. Set `MONGODB_URI` and `MONGODB_DB` as environment variables in the Vercel project settings. Add your Vercel egress IP range (or `0.0.0.0/0`) to Atlas Network Access.
- **Build:** `npm run build`. The dashboard pages are statically pre-rendered; API routes are dynamic.
- A patched Next.js 14.2.35 is pinned to avoid the December 2025 advisory.

---

## License

MIT.
