# Where to Snorkel & Kayak

**Live: https://dgoodenough.github.io/snorkel-kayak/**

A scored, ranked guide to 97 spots for calm-water kayaking and easy snorkeling, mostly in the mid-Atlantic. I got tired of "10 best kayak spots" listicles that never say how far anything is, whether the water is clear, or if a beginner can handle it. So this site scores every spot the same way. The scores are rough judgments, not measurements.

## What it does

- 69 kayak spots and 28 snorkel spots, each scored on seven variables. Six are set by hand: access, water temperature, calmness, species diversity, clarity and difficulty
- The seventh, distance from you, is computed live with haversine from your zip code or browser location, turned into an estimated drive time, and folded into the weighted score
- Any US ZIP works: a static [GeoNames](https://www.geonames.org/) lookup (CC BY 4.0, ~41k zips sharded into ten small JSON files, fetched on demand) resolves ZIP to coordinates and place name with no geocoding API
- A map view ([Leaflet](https://leafletjs.com/) + [CARTO](https://carto.com/attributions) dark tiles, no API key, lazy-loaded) plots every matching spot colored by score, with popups for the details
- Adjustable weight sliders if you care more about clarity than calm water
- Season and opening info for every spot, with permit and safety notes where they matter
- Nine more spots listed as left out, with the reason: kayaks or swimming are not allowed, the shore is private, or the water is too rough for this list
- Gear recommendations with real products and approximate prices, plus starter guides for both activities written for people who have never done either

## Running it

```bash
npm install
npm run dev
```

`npm run build` writes to `docs/`, which GitHub Pages serves. Styling uses [Ledger](https://github.com/dgoodenough/style), my portfolio design system, vendored as `src/tokens.css`.

## Data and what's missing

The spot arrays in `src/data/spots.js` are curated by hand. They are the point of the project. Corrections welcome; regeneration is not.

In December 2026 the rules, seasons and locations were checked against public sources. The scores themselves were not re-judged, and some park rules could not be found. Check with the park before you go.

- Gear links open an Amazon search for the item, not a specific listing. They aren't affiliate links.
- Only one of the 106 spots links to its park's page.

[production-checklist.md](production-checklist.md) lists what's left to do.

## License

[MIT](LICENSE)
