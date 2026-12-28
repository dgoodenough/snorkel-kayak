# Where to Snorkel & Kayak

**Live: https://dgoodenough.github.io/snorkel-kayak/**

A scored, ranked guide to flatwater kayaking and freshwater snorkeling in the mid-Atlantic. I got tired of "10 best kayak spots" listicles that never say how far anything is, whether the water is clear, or if a beginner can handle it. So I scored every spot myself.

## What it does

- 72 kayak spots and 34 snorkel spots, each hand-scored on seven variables: access, water temperature, calmness, species diversity, clarity, difficulty, and distance from you
- Distance is computed live with haversine from your zip code or browser location, converted to drive time, and folded into the weighted score
- Any US ZIP works: a static [GeoNames](https://www.geonames.org/) lookup (CC BY 4.0, ~41k zips sharded into ten small JSON files, fetched on demand) resolves ZIP to coordinates and place name with no geocoding API
- A map view ([Leaflet](https://leafletjs.com/) + [CARTO](https://carto.com/attributions) dark tiles, no API key, lazy-loaded) plots every matching spot colored by score, with popups for the details
- Adjustable weight sliders if you care more about clarity than calm water
- Season and opening info for every spot
- Gear recommendations with real products and honest prices, plus starter guides for both activities written for people who have never done either

## What's real and what's mocked

The locations, scores, seasons, guides, gear picks, and geocoding are real. The plumbing around the edges is not yet:

- Gear links go to Amazon search results, no affiliate tags
- Park booking links are mostly empty

[production-checklist.md](production-checklist.md) has the full plan.

## Data

The spot arrays in `src/data/spots.js` are hand-researched and curated. They are the point of the project. Corrections welcome; regeneration is not.

## Running it

```bash
npm install
npm run dev
```

`npm run build` writes to `docs/`, which GitHub Pages serves. Styling uses [Ledger](https://github.com/dgoodenough/style), my portfolio design system, vendored as `src/tokens.css`.

## License

MIT
