# Where to Snorkel & Kayak — Production Checklist

## What the mockup already does (✅ real, working)
- 72 kayak + 34 snorkel hand-researched locations with 7 scoring variables each
- Weighted scoring algorithm with adjustable sliders
- Geolocation input with haversine distance calculation (recalculates all distances live)
- Browser geolocation ("use my location" button) — works in production as-is
- Max drive time filter
- Opening day / season info for every location
- Gear recommendations page with real products and prices
- Step-by-step starter guides for both activities
- Full responsive UI

## What's mocked and what it takes to make it real

### 1. Geocoding (zip code → lat/lng) — ✅ DONE 2026-07-19
**Shipped:** static GeoNames US postal dataset (CC BY 4.0), ~41k zips sharded into
ten JSON files in `public/zips/`, fetched on demand and cached. Regenerate with
`node scripts/build-zips.mjs path/to/US.txt`. No API, no key, works offline.
**Original plan:**
- Sign up for Google Maps Geocoding API or Mapbox Geocoding
- Replace the `handleZipSearch()` function with an API call
- Cost: Google is $5/1,000 requests. Mapbox has 100k free/month
- Effort: **2–4 hours**
- Alternative: Use a static zip code database (free, ~40MB JSON file from Census/USPS). No API needed, works offline

### 2. Affiliate Links — Park/Booking
**Current state:** Empty `link` fields on most spots. A few have real park URLs.
**To productionize:**
- Research each location for: official park website, reservation system (Reserve America, recreation.gov, state park booking), outfitter/rental booking links
- For state parks with rentals: link to their reservation page
- For outfitters (Harpers Ferry, Chincoteague, etc.): contact about affiliate or referral programs
- Most state parks don't have affiliate programs — you'd link for user value, not revenue
- Effort: **8–15 hours** of link research and data entry

### 3. Affiliate Links — Gear (Revenue)
**Current state:** Links go to Amazon search URLs. No affiliate tags.
**To productionize:**
- **Amazon Associates:** Sign up at affiliate-program.amazon.com. Get your tag (e.g., `?tag=yoursite-20`). Append to all Amazon URLs. Commission: 1–4% depending on category. Approval requires an existing site with content.
- **REI Affiliate (via Avantlink):** Better commissions (5%) on outdoor gear. Apply at avantlink.com. REI is selective — having a live site with content helps.
- **Other programs:** Backcountry.com (Avantlink), Patagonia, NRS (kayak-specific)
- Swap placeholder URLs for real product links with your affiliate tag
- Effort: **4–8 hours** (signup + link replacement)
- Revenue estimate: Very roughly $0.50–2.00 per gear click-through that converts. Need significant traffic to matter.

### 4. Hosting & Deployment
**Current state:** Single React component (JSX artifact). No build system.
**To deploy as a real website:**

Option A — Simplest (static site):
- [ ] Install Node.js and create a Vite + React project: `npm create vite@latest snorkel-kayak -- --template react`
- [ ] Copy the component into `src/App.jsx`
- [ ] `npm run build` → generates static files in `dist/`
- [ ] Deploy to Vercel, Netlify, or Cloudflare Pages (all free tier)
- [ ] Point a custom domain (e.g., wheretopaddleandsnorkel.com)
- [ ] Domain cost: ~$12/year
- [ ] Effort: **2–4 hours**

Option B — With a backend (for geocoding, user accounts, analytics):
- [ ] Next.js or Remix framework
- [ ] Server-side geocoding API calls (keeps API key secret)
- [ ] Database (Supabase free tier or PlanetScale) for: user-submitted locations, ratings, corrections
- [ ] Auth (Supabase Auth or Clerk) if you want saved preferences
- [ ] Deploy to Vercel
- [ ] Effort: **15–30 hours**

### 5. SEO & Content
**To rank in search:**
- [ ] Convert each location into its own page/URL (e.g., `/kayak/fletchers-cove`)
- [ ] Write 200–400 word descriptions per location (or generate with Claude and edit)
- [ ] Add structured data (JSON-LD) for each location
- [ ] Create blog posts: "Best kayaking spots near DC," "Where to snorkel in Virginia," etc.
- [ ] Submit sitemap to Google Search Console
- [ ] Effort: **20–40 hours** for initial content; ongoing

### 6. Database & User Contributions
**To let users add/correct data:**
- [ ] Move spot data from hardcoded JS arrays into a database
- [ ] Build admin interface for adding/editing spots
- [ ] Add user submission form ("suggest a spot")
- [ ] Add ratings/reviews per location
- [ ] Effort: **15–25 hours**

### 7. Map Integration — ✅ DONE 2026-07-20
**Shipped:** `src/MapView.jsx` — Leaflet + CARTO dark tiles (no API key, no
account), lazy-loaded so Leaflet stays out of the initial bundle. Markers for
every matching spot colored by the Ledger score ramp, plus a "you" marker;
click any marker for a popup with score, drive time, and season. List/Map
toggle sits above the results. Bounds refit on activity/location change only.
**Original plan (Mapbox/Google) skipped** — CARTO tiles need no key and match
the dc-bikeshare approach.

### 8. Analytics
- [ ] Add Plausible (privacy-friendly, $9/mo) or Google Analytics (free)
- [ ] Track: which spots get clicked, gear link clicks, location inputs
- [ ] Use data to prioritize which spots to flesh out with more content
- [ ] Effort: **1–2 hours**

---

## Recommended launch sequence

### Phase 1 — MVP Launch (1–2 weekends, ~15 hours)
- [ ] Vite + React project setup
- [ ] Deploy to Vercel with custom domain
- [ ] Add static zip code database (no API needed)
- [ ] Sign up for Amazon Associates
- [ ] Replace gear links with affiliate-tagged URLs
- [ ] Basic SEO: title tags, meta descriptions, Open Graph
- [ ] Announce on Reddit (r/kayaking, r/snorkeling, r/nova, r/Virginia)

### Phase 2 — Content & Discovery (ongoing, ~30 hours)
- [ ] Individual location pages with descriptions
- [ ] Blog posts targeting long-tail search terms
- [ ] Add Mapbox map view
- [ ] Add REI affiliate links alongside Amazon
- [ ] Research and add park/outfitter booking links
- [ ] Google Search Console setup

### Phase 3 — Community & Growth (ongoing)
- [ ] User-submitted spots with moderation
- [ ] Ratings and trip reports
- [ ] Email newsletter (seasonal spot recommendations)
- [ ] Expand database beyond mid-Atlantic
- [ ] Consider the LLM-powered geolocation approach for national coverage

---

## Cost estimate (annual, after launch)

| Item | Cost |
|------|------|
| Domain name | $12 |
| Hosting (Vercel free tier) | $0 |
| Geocoding API (if needed) | $0–5/mo |
| Map tiles (Mapbox free tier) | $0 |
| Analytics (Plausible) | $9/mo (optional) |
| **Total** | **$12–120/year** |

## Revenue potential (honest estimate)

| Source | Estimate |
|--------|----------|
| Amazon gear affiliate | $5–50/mo at 1,000–5,000 monthly visitors |
| REI affiliate | $10–80/mo at same traffic |
| Outfitter referrals | $0–20/mo (few programs exist) |
| Display ads (if you add them) | $5–30/mo at low traffic |
| **Total** | **$20–180/mo at modest traffic** |

This is a niche site. Revenue will be modest unless you either (a) expand nationally or (b) build real community/content depth that ranks well. The value is more likely as a portfolio piece, passion project, or foundation for a broader outdoor recreation platform.
