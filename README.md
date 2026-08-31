# Coop Connect

A working prototype for **SIH26089 — Development of a Cooperative Gig Services Platform
for Household and Community Services** (Team Hexanova, Smart India Hackathon 2026).

Coop Connect demonstrates the core mechanics from the pitch: a worker-owned membership
model, fair (rotation-aware) task matching, a transparent commission split feeding a
shared profit pool, tapered dividend payouts, and member governance voting. Everything
runs client-side with simulated data — there is no backend to deploy, which is what
makes it a good fit for a static host like Netlify.

## What's actually implemented (not just mocked up)

- **Fair matching engine** — ranks eligible workers by rating (45%), rest-time fairness
  (30%, favouring members with fewer hours this week), and simulated proximity (25%),
  and shows the full score breakdown for transparency.
- **Booking lifecycle** — request → matched → in progress → completed.
- **Commission split** — 10% platform commission (vs. the 20–30% industry norm cited in
  the pitch) is calculated automatically on every completed booking.
- **Profit pool & dividends** — commission accumulates in a shared pool; a "run payout"
  action distributes it using a tapered (square-root-weighted) formula with a per-member
  cap and a minimum-activity threshold, matching the "tapering solidarity share" and
  "capped, bounded profit pool" points from the deck.
- **Governance** — members vote for/against proposals (one vote each, toggleable) and
  can raise new proposals.

All state lives in the browser via `localStorage`, so a demo survives a refresh. Switch
between "Booking a service" (customer) and "Member view" (worker) from the top nav to
see both sides of the platform without needing two logins.

## Tech stack

React 19 + Vite, React Router (hash-based, so it works on any static host without
redirect rules), Tailwind CSS v4, Recharts, lucide-react.

## Running locally

```bash
npm install
npm run dev
```

## Deploying to Netlify

**Option A — drag and drop**
```bash
npm install
npm run build
```
Then drag the generated `dist/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop).

**Option B — connect a Git repo (recommended)**
1. Push this folder to a GitHub repository.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Netlify will read `netlify.toml` automatically:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Deploy. No environment variables or backend are required.

## Project structure

```
src/
  data/seed.js        seed workers, service categories, proposals
  lib/store.jsx        app state (React Context + reducer) and all the matching /
                        commission / payout / voting logic
  lib/format.js         currency & date formatting
  components/           shared UI pieces (nav, stat cards, progress bars)
  pages/                Landing, and the in-app screens (Home, Book, Bookings,
                        Tasks, Earnings, Governance)
```

## Where to take it next

This prototype intentionally keeps everything client-side for a fast, dependency-free
demo. A production build would move `src/lib/store.jsx`'s logic to a real backend
(Node.js/Django per the deck), swap simulated proximity for geolocation, add real auth,
and wire up Razorpay for actual payment splitting.
