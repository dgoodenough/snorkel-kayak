import { useState, useMemo, useEffect } from "react";

/*
╔══════════════════════════════════════════════════════════════════╗
║  WHERE TO SNORKEL & KAYAK — Deployable Mockup                  ║
║                                                                  ║
║  WHAT IS REAL:                                                   ║
║  ✅ All 72 kayak + 34 snorkel locations (hand-researched)       ║
║  ✅ Scoring algorithm with weighted sliders                     ║
║  ✅ Opening day / season info                                   ║
║  ✅ Starter guide content (written from experience/research)    ║
║  ✅ Geolocation input UI (calculates real haversine distances)  ║
║  ✅ Full UI/UX layout and interactions                          ║
║                                                                  ║
║  WHAT IS MOCKED / PLACEHOLDER:                                  ║
║  🔶 Affiliate links → go to Amazon search / REI search          ║
║     (need real affiliate program enrollment to monetize)         ║
║  🔶 "Book Now" / park links → placeholder hrefs                 ║
║  🔶 Gear recommendations → real products, placeholder links     ║
║  🔶 Geolocation reverse geocoding → uses browser API only       ║
║  🔶 No backend / database — all data is client-side JS          ║
║  🔶 No user accounts, saved preferences, or analytics           ║
║                                                                  ║
║  SEE CHECKLIST (markdown file) FOR FULL PRODUCTION PLAN         ║
╚══════════════════════════════════════════════════════════════════╝
*/

// ── DATA ──────────────────────────────────────────────────────────

const KAYAK_SPOTS = [
  { name: "Lake Anne", region: "Reston, VA", lat: 38.9695, lng: -77.3435, access: 9, temp: 7, calm: 10, species: 4, clarity: 5, difficulty: 10, open: "Memorial Day–Labor Day (rentals); year-round BYO", link: "" },
  { name: "Lake Accotink", region: "Springfield, VA", lat: 38.7905, lng: -77.2230, access: 9, temp: 7, calm: 10, species: 5, clarity: 5, difficulty: 10, open: "Apr–Sep (rentals); year-round BYO", link: "" },
  { name: "Burke Lake Park", region: "Fairfax Station, VA", lat: 38.7600, lng: -77.2970, access: 9, temp: 7, calm: 10, species: 7, clarity: 6, difficulty: 10, open: "Apr–early Sep (rentals); year-round BYO", link: "" },
  { name: "Pohick Bay Regional Park", region: "Lorton, VA", lat: 38.6750, lng: -77.1680, access: 9, temp: 7, calm: 8, species: 8, clarity: 4, difficulty: 9, open: "Fri–Sun, Memorial Day–Labor Day (rentals); park year-round", link: "https://www.novaparks.com/parks/pohick-bay-regional-park" },
  { name: "Mason Neck State Park", region: "Lorton, VA", lat: 38.6430, lng: -77.1920, access: 8, temp: 7, calm: 7, species: 9, clarity: 4, difficulty: 8, open: "Fri–Sun, Memorial Day–Oct (rentals); park year-round", link: "" },
  { name: "Occoquan Reservoir / Fountainhead", region: "Fairfax Station, VA", lat: 38.7290, lng: -77.3310, access: 8, temp: 7, calm: 9, species: 6, clarity: 6, difficulty: 9, open: "Mar–mid-Nov (rentals); year-round BYO", link: "" },
  { name: "Belle Haven Marina / Dyke Marsh", region: "Alexandria, VA", lat: 38.7680, lng: -77.0540, access: 9, temp: 7, calm: 7, species: 7, clarity: 4, difficulty: 8, open: "Apr–Oct (rentals); year-round BYO", link: "" },
  { name: "Riverbend Park", region: "Great Falls, VA", lat: 39.0210, lng: -77.2480, access: 7, temp: 6, calm: 6, species: 6, clarity: 5, difficulty: 7, open: "Year-round (BYO only)", link: "" },
  { name: "Ball's Bluff / Potomac", region: "Leesburg, VA", lat: 39.1370, lng: -77.5240, access: 7, temp: 7, calm: 7, species: 6, clarity: 5, difficulty: 7, open: "Year-round (BYO; no rentals)", link: "" },
  { name: "Algonkian Regional Park", region: "Sterling, VA", lat: 39.0430, lng: -77.3840, access: 8, temp: 7, calm: 7, species: 5, clarity: 5, difficulty: 8, open: "Seasonal rentals; park year-round", link: "" },
  { name: "Lake Fairfax Park", region: "Reston, VA", lat: 38.9580, lng: -77.3150, access: 9, temp: 7, calm: 10, species: 4, clarity: 5, difficulty: 10, open: "Memorial Day–Labor Day (rentals)", link: "" },
  { name: "Occoquan Regional Park", region: "Lorton, VA", lat: 38.6830, lng: -77.2600, access: 8, temp: 7, calm: 8, species: 6, clarity: 5, difficulty: 8, open: "Spring–Fall (rentals); year-round BYO", link: "" },
  { name: "Lake Anna State Park", region: "Spotsylvania, VA", lat: 38.1280, lng: -77.8210, access: 8, temp: 8, calm: 8, species: 7, clarity: 6, difficulty: 9, open: "Memorial Day–Labor Day (rentals); park year-round", link: "" },
  { name: "Shenandoah River State Park", region: "Bentonville, VA", lat: 38.8960, lng: -78.3130, access: 7, temp: 7, calm: 7, species: 6, clarity: 7, difficulty: 7, open: "May–Oct (rentals); park year-round", link: "" },
  { name: "York River State Park", region: "Williamsburg, VA", lat: 37.4140, lng: -76.7130, access: 8, temp: 7, calm: 7, species: 8, clarity: 5, difficulty: 8, open: "Apr–Oct; Burning of the Socks early May", link: "" },
  { name: "Belle Isle State Park", region: "Lancaster, VA", lat: 37.7810, lng: -76.5970, access: 8, temp: 7, calm: 7, species: 8, clarity: 5, difficulty: 8, open: "Memorial Day–Labor Day (rentals); park year-round", link: "" },
  { name: "Westmoreland State Park", region: "Montross, VA", lat: 38.1580, lng: -76.8710, access: 7, temp: 7, calm: 6, species: 7, clarity: 5, difficulty: 7, open: "Memorial Day–Labor Day (rentals); park year-round", link: "" },
  { name: "Chincoteague / Assateague", region: "Chincoteague, VA", lat: 37.9330, lng: -75.3790, access: 7, temp: 7, calm: 6, species: 9, clarity: 5, difficulty: 7, open: "Year-round (guided tours seasonal)", link: "" },
  { name: "Back Bay NWR", region: "Virginia Beach, VA", lat: 36.6650, lng: -75.9620, access: 6, temp: 7, calm: 8, species: 8, clarity: 4, difficulty: 7, open: "Year-round; some areas seasonal", link: "" },
  { name: "Stumpy Lake Natural Area", region: "Virginia Beach, VA", lat: 36.7990, lng: -76.0680, access: 7, temp: 7, calm: 10, species: 6, clarity: 5, difficulty: 9, open: "Year-round (no motors)", link: "" },
  { name: "Smith Mountain Lake", region: "Moneta, VA", lat: 37.0550, lng: -79.5420, access: 8, temp: 8, calm: 7, species: 7, clarity: 7, difficulty: 8, open: "Year-round; rentals Memorial Day–Labor Day", link: "" },
  { name: "Hungry Mother State Park", region: "Marion, VA", lat: 36.8790, lng: -81.5290, access: 8, temp: 7, calm: 9, species: 6, clarity: 7, difficulty: 9, open: "Memorial Day–Labor Day (rentals); park year-round", link: "" },
  { name: "Claytor Lake State Park", region: "Dublin, VA", lat: 37.0560, lng: -80.6270, access: 8, temp: 8, calm: 7, species: 6, clarity: 7, difficulty: 8, open: "Memorial Day–Labor Day (rentals); park year-round", link: "" },
  { name: "Lake Moomaw", region: "Covington, VA", lat: 37.9330, lng: -79.9590, access: 7, temp: 6, calm: 9, species: 6, clarity: 8, difficulty: 9, open: "Year-round; campgrounds Apr–Oct", link: "" },
  { name: "Kerr Reservoir (Buggs Island)", region: "Clarksville, VA", lat: 36.6170, lng: -78.5430, access: 8, temp: 8, calm: 7, species: 7, clarity: 6, difficulty: 8, open: "Year-round; rentals Memorial Day–Labor Day", link: "" },
  { name: "Kiptopeke State Park", region: "Cape Charles, VA", lat: 37.1660, lng: -75.9840, access: 7, temp: 7, calm: 6, species: 8, clarity: 5, difficulty: 7, open: "Year-round; camping Mar–Dec", link: "" },
  { name: "Eastern Shore NWR", region: "Cape Charles, VA", lat: 37.1330, lng: -75.9580, access: 6, temp: 7, calm: 6, species: 9, clarity: 5, difficulty: 7, open: "Year-round; guided tours seasonal", link: "" },
  { name: "Deep Creek Lake", region: "McHenry, MD", lat: 39.5120, lng: -79.3230, access: 8, temp: 6, calm: 8, species: 5, clarity: 7, difficulty: 9, open: "Year-round; rentals Memorial Day–Labor Day", link: "" },
  { name: "Point Lookout State Park", region: "Scotland, MD", lat: 38.0560, lng: -76.3230, access: 7, temp: 7, calm: 6, species: 7, clarity: 4, difficulty: 7, open: "Year-round; camping Apr–Oct", link: "" },
  { name: "Calvert Cliffs State Park", region: "Lusby, MD", lat: 38.3920, lng: -76.4350, access: 6, temp: 7, calm: 7, species: 6, clarity: 4, difficulty: 7, open: "Year-round sunrise–sunset", link: "" },
  { name: "Janes Island State Park", region: "Crisfield, MD", lat: 38.0280, lng: -75.8510, access: 7, temp: 7, calm: 7, species: 8, clarity: 5, difficulty: 7, open: "Year-round; rentals May–Oct", link: "" },
  { name: "Susquehanna State Park", region: "Havre de Grace, MD", lat: 39.6030, lng: -76.1420, access: 7, temp: 7, calm: 7, species: 6, clarity: 5, difficulty: 7, open: "Year-round", link: "" },
  { name: "Summersville Lake", region: "Summersville, WV", lat: 38.2270, lng: -80.8570, access: 7, temp: 6, calm: 8, species: 5, clarity: 9, difficulty: 8, open: "Year-round; swimming Memorial Day–Labor Day", link: "" },
  { name: "Stonewall Jackson Lake", region: "Roanoke, WV", lat: 38.8100, lng: -80.4920, access: 7, temp: 6, calm: 9, species: 5, clarity: 7, difficulty: 9, open: "Year-round; rentals Memorial Day–Labor Day", link: "" },
  { name: "Greenbrier River Trail", region: "Marlinton, WV", lat: 38.2230, lng: -80.0940, access: 6, temp: 6, calm: 8, species: 5, clarity: 7, difficulty: 8, open: "Year-round", link: "" },
  { name: "New River (Flat sections)", region: "Hinton, WV", lat: 37.6740, lng: -80.8880, access: 7, temp: 7, calm: 6, species: 6, clarity: 7, difficulty: 6, open: "Year-round; outfitters seasonal May–Oct", link: "" },
  { name: "Cape Henlopen State Park", region: "Lewes, DE", lat: 38.7930, lng: -75.0940, access: 8, temp: 7, calm: 6, species: 7, clarity: 5, difficulty: 7, open: "Year-round; rentals seasonal", link: "" },
  { name: "Trap Pond State Park", region: "Laurel, DE", lat: 38.5280, lng: -75.4730, access: 8, temp: 7, calm: 9, species: 6, clarity: 5, difficulty: 9, open: "Year-round; rentals Apr–Oct", link: "" },
  { name: "Nags Head / Roanoke Sound", region: "Nags Head, NC", lat: 35.9579, lng: -75.6241, access: 7, temp: 8, calm: 7, species: 8, clarity: 5, difficulty: 7, open: "Year-round; outfitters seasonal", link: "" },
  { name: "Merchants Millpond SP", region: "Gatesville, NC", lat: 36.4370, lng: -76.6970, access: 7, temp: 7, calm: 9, species: 7, clarity: 4, difficulty: 9, open: "Year-round; rentals seasonal", link: "" },
  { name: "Falls Lake", region: "Wake Forest, NC", lat: 36.0250, lng: -78.7230, access: 8, temp: 8, calm: 8, species: 6, clarity: 6, difficulty: 9, open: "Year-round; rentals seasonal", link: "" },
  { name: "Jordan Lake", region: "Apex, NC", lat: 35.7090, lng: -79.0750, access: 8, temp: 8, calm: 8, species: 7, clarity: 6, difficulty: 9, open: "Year-round", link: "" },
  { name: "Lake James State Park", region: "Morganton, NC", lat: 35.7280, lng: -81.8930, access: 7, temp: 7, calm: 8, species: 6, clarity: 8, difficulty: 8, open: "Year-round; rentals seasonal", link: "" },
  { name: "Sherando Lake", region: "Waynesboro, VA", lat: 37.9250, lng: -79.0780, access: 7, temp: 6, calm: 10, species: 5, clarity: 7, difficulty: 10, open: "Memorial Day–Labor Day (swimming); year-round BYO", link: "" },
  { name: "Fletcher's Cove Boathouse", region: "Washington, DC", lat: 38.9190, lng: -77.1000, access: 9, temp: 7, calm: 8, species: 6, clarity: 4, difficulty: 9, open: "Mid-Mar–Oct (rentals); C&O Canal + Potomac", link: "" },
  { name: "Key Bridge Boathouse", region: "Georgetown, DC", lat: 38.9030, lng: -77.0710, access: 9, temp: 7, calm: 7, species: 5, clarity: 4, difficulty: 8, open: "Apr–Oct (rentals); monument views", link: "" },
  { name: "Thompson Boat Center", region: "Georgetown, DC", lat: 38.9000, lng: -77.0590, access: 9, temp: 7, calm: 7, species: 5, clarity: 4, difficulty: 8, open: "Apr–Oct (rentals); closest to monuments", link: "" },
  { name: "The Wharf Boathouse", region: "Washington, DC", lat: 38.8780, lng: -77.0250, access: 9, temp: 7, calm: 8, species: 5, clarity: 4, difficulty: 9, open: "Apr–Oct (rentals); protected channel", link: "" },
  { name: "Anacostia River (Bladensburg)", region: "Bladensburg, MD", lat: 38.9390, lng: -76.9340, access: 8, temp: 7, calm: 8, species: 7, clarity: 3, difficulty: 8, open: "Year-round; 14 water trail access points", link: "" },
  { name: "Riley's Lock / Seneca Creek", region: "Poolesville, MD", lat: 39.0700, lng: -77.3370, access: 7, temp: 7, calm: 8, species: 6, clarity: 5, difficulty: 8, open: "Year-round BYO; C&O Canal loop", link: "" },
  { name: "Violette's Lock (GW Canal Loop)", region: "Potomac, MD", lat: 39.0620, lng: -77.3090, access: 7, temp: 7, calm: 7, species: 6, clarity: 5, difficulty: 7, open: "Year-round BYO; Class I–II rapids", link: "" },
  { name: "Angler's Inn / Mather Gorge", region: "Potomac, MD", lat: 38.9930, lng: -77.2400, access: 7, temp: 6, calm: 5, species: 6, clarity: 6, difficulty: 5, open: "Year-round BYO; arrive early weekends", link: "" },
  { name: "Mallows Bay Ghost Fleet", region: "Nanjemoy, MD", lat: 38.4700, lng: -77.2640, access: 7, temp: 7, calm: 7, species: 8, clarity: 4, difficulty: 7, open: "Year-round BYO; guided tours Apr–Oct; Nat'l Marine Sanctuary", link: "" },
  { name: "Piscataway Park", region: "Accokeek, MD", lat: 38.6850, lng: -77.0730, access: 7, temp: 7, calm: 7, species: 7, clarity: 4, difficulty: 7, open: "Year-round; Mt. Vernon views; 3 launch points", link: "" },
  { name: "Black Hill Regional Park", region: "Boyds, MD", lat: 39.1710, lng: -77.2890, access: 8, temp: 7, calm: 9, species: 5, clarity: 5, difficulty: 9, open: "Year-round; Little Seneca Lake; rentals seasonal", link: "" },
  { name: "Harpers Ferry", region: "Harpers Ferry, WV", lat: 39.3250, lng: -77.7290, access: 8, temp: 7, calm: 6, species: 7, clarity: 6, difficulty: 6, open: "Year-round; outfitters; brewery floats available", link: "" },
  { name: "Paw Paw Bends (Upper Potomac)", region: "Paw Paw, WV", lat: 39.5507, lng: -78.4630, access: 6, temp: 7, calm: 7, species: 7, clarity: 7, difficulty: 7, open: "Year-round; C&O Canal camping; gorge scenery", link: "" },
  { name: "Monocacy River", region: "Frederick, MD", lat: 39.3430, lng: -77.3980, access: 6, temp: 7, calm: 8, species: 6, clarity: 5, difficulty: 8, open: "Year-round BYO; gentle current", link: "" },
  { name: "Patuxent River / Jug Bay", region: "Upper Marlboro, MD", lat: 38.7730, lng: -76.7100, access: 7, temp: 7, calm: 7, species: 7, clarity: 4, difficulty: 7, open: "Year-round; excellent birding", link: "" },
  { name: "Rappahannock River", region: "Fredericksburg, VA", lat: 38.3020, lng: -77.4610, access: 7, temp: 7, calm: 6, species: 7, clarity: 5, difficulty: 6, open: "Year-round; Class I–II through city", link: "" },
  { name: "James River (Richmond)", region: "Richmond, VA", lat: 37.5283, lng: -77.4527, access: 8, temp: 7, calm: 5, species: 8, clarity: 6, difficulty: 5, open: "Year-round; urban river park; Class I–III", link: "" },
  { name: "New River Trail State Park", region: "Galax, VA", lat: 36.7290, lng: -80.9780, access: 7, temp: 7, calm: 7, species: 7, clarity: 7, difficulty: 7, open: "Year-round; 57 miles; outfitters at Fries", link: "" },
  { name: "Seneca Creek / Clopper Lake", region: "Gaithersburg, MD", lat: 39.1410, lng: -77.2350, access: 8, temp: 7, calm: 9, species: 5, clarity: 5, difficulty: 9, open: "Year-round; rentals seasonal", link: "" },
  { name: "Centennial Lake", region: "Ellicott City, MD", lat: 39.2380, lng: -76.8530, access: 8, temp: 7, calm: 10, species: 5, clarity: 5, difficulty: 10, open: "Year-round BYO; no gas motors", link: "" },
  { name: "Loch Raven Reservoir", region: "Towson, MD", lat: 39.4440, lng: -76.5990, access: 7, temp: 7, calm: 9, species: 6, clarity: 6, difficulty: 9, open: "Year-round BYO; no motors", link: "" },
  { name: "Goshen Pass (Maury River)", region: "Goshen, VA", lat: 37.9480, lng: -79.4860, access: 6, temp: 6, calm: 6, species: 6, clarity: 8, difficulty: 6, open: "Year-round; clear mountain river", link: "" },
  { name: "C&O Canal (Georgetown–Great Falls)", region: "Potomac, MD", lat: 38.9680, lng: -77.1540, access: 8, temp: 7, calm: 9, species: 5, clarity: 5, difficulty: 9, open: "Year-round; flat canal; historic locks", link: "" },
  { name: "Mattawoman Creek", region: "Smallwood SP, MD", lat: 38.5530, lng: -77.0670, access: 7, temp: 7, calm: 8, species: 7, clarity: 4, difficulty: 8, open: "Year-round; bass fishing; bald eagles", link: "" },
  { name: "Lake Needwood", region: "Rockville, MD", lat: 39.1180, lng: -77.1240, access: 9, temp: 7, calm: 10, species: 4, clarity: 5, difficulty: 10, open: "Seasonal rentals; small, calm, family-friendly", link: "" },
  { name: "Catoctin Creek", region: "Lucketts, VA", lat: 39.2530, lng: -77.5820, access: 5, temp: 7, calm: 7, species: 5, clarity: 5, difficulty: 7, open: "Year-round BYO; watch for fallen trees", link: "" },
  { name: "Kenilworth Aquatic Gardens", region: "Washington, DC", lat: 38.9130, lng: -76.9430, access: 7, temp: 7, calm: 8, species: 7, clarity: 3, difficulty: 8, open: "Year-round; lotuses in summer", link: "" },
  { name: "Lake Roland", region: "Baltimore, MD", lat: 39.3830, lng: -76.6490, access: 7, temp: 7, calm: 9, species: 5, clarity: 5, difficulty: 9, open: "Year-round BYO; urban nature park", link: "" },
];

const SNORKEL_SPOTS = [
  { name: "Lake Phoenix (Rawlings)", region: "Rawlings, VA", lat: 36.9730, lng: -77.7850, access: 8, temp: 7, calm: 9, species: 5, clarity: 9, difficulty: 6, open: "Seasonal weekends; primarily scuba-focused", link: "" },
  { name: "Summersville Lake", region: "Summersville, WV", lat: 38.2270, lng: -80.8570, access: 7, temp: 5, calm: 8, species: 4, clarity: 10, difficulty: 8, open: "Memorial Day–Labor Day swimming; year-round BYO", link: "" },
  { name: "Kiptopeke State Park", region: "Cape Charles, VA", lat: 37.1660, lng: -75.9840, access: 7, temp: 7, calm: 7, species: 7, clarity: 5, difficulty: 8, open: "Year-round; concrete ships visible", link: "" },
  { name: "Sandbridge Beach", region: "Virginia Beach, VA", lat: 36.7190, lng: -75.9330, access: 7, temp: 7, calm: 6, species: 6, clarity: 4, difficulty: 8, open: "Year-round; best Jul–Sep", link: "" },
  { name: "Sunset Beach", region: "Cape Charles, VA", lat: 37.2020, lng: -76.0010, access: 7, temp: 7, calm: 8, species: 6, clarity: 5, difficulty: 9, open: "Year-round; calm, shallow", link: "" },
  { name: "Cape Hatteras (shipwrecks)", region: "Outer Banks, NC", lat: 35.2270, lng: -75.5380, access: 6, temp: 7, calm: 5, species: 8, clarity: 6, difficulty: 5, open: "Year-round; guided tours recommended", link: "" },
  { name: "Fort Macon State Park", region: "Atlantic Beach, NC", lat: 34.6980, lng: -76.6790, access: 7, temp: 8, calm: 6, species: 7, clarity: 6, difficulty: 7, open: "Year-round", link: "" },
  { name: "Chesapeake Light Tower", region: "VA Beach (offshore)", lat: 36.9050, lng: -75.7130, access: 4, temp: 7, calm: 5, species: 9, clarity: 6, difficulty: 3, open: "Seasonal; charter required", link: "" },
  { name: "Lake Anna (cold side)", region: "Spotsylvania, VA", lat: 38.1280, lng: -77.8210, access: 7, temp: 7, calm: 8, species: 5, clarity: 5, difficulty: 9, open: "Year-round; state park beach seasonal", link: "" },
  { name: "Calvert Cliffs Beach", region: "Lusby, MD", lat: 38.3920, lng: -76.4350, access: 6, temp: 7, calm: 7, species: 5, clarity: 4, difficulty: 8, open: "Year-round; fossil hunting popular", link: "" },
  { name: "Chincoteague (Tom's Cove)", region: "Chincoteague, VA", lat: 37.8970, lng: -75.3540, access: 7, temp: 7, calm: 7, species: 7, clarity: 5, difficulty: 8, open: "Year-round; visitor center seasonal", link: "" },
  { name: "Block Island", region: "Block Island, RI", lat: 41.1780, lng: -71.5770, access: 5, temp: 5, calm: 6, species: 7, clarity: 8, difficulty: 7, open: "Ferry May–Oct; best Jul–Sep", link: "" },
  { name: "Cape Lookout Nat'l Seashore", region: "Harkers Island, NC", lat: 34.6220, lng: -76.5360, access: 5, temp: 8, calm: 5, species: 8, clarity: 7, difficulty: 6, open: "Year-round; ferry Apr–Nov", link: "" },
  { name: "Lake Moomaw", region: "Covington, VA", lat: 37.9330, lng: -79.9590, access: 6, temp: 5, calm: 9, species: 4, clarity: 8, difficulty: 9, open: "Year-round; campgrounds Apr–Oct", link: "" },
  { name: "Riverbend Park (Potomac pools)", region: "Great Falls, VA", lat: 39.0210, lng: -77.2480, access: 7, temp: 6, calm: 5, species: 6, clarity: 5, difficulty: 6, open: "Year-round; best Jul–Sep low water", link: "" },
  { name: "Pohick Bay (tidal shallows)", region: "Lorton, VA", lat: 38.6750, lng: -77.1680, access: 7, temp: 7, calm: 6, species: 7, clarity: 3, difficulty: 7, open: "Year-round; sunrise–sunset", link: "" },
  { name: "Burke Lake (wade-in)", region: "Fairfax Station, VA", lat: 38.7600, lng: -77.2970, access: 8, temp: 7, calm: 9, species: 6, clarity: 5, difficulty: 9, open: "Year-round; wade snorkeling at edges", link: "" },
  { name: "Lake Anna (warm side)", region: "Spotsylvania, VA", lat: 38.1100, lng: -77.7900, access: 7, temp: 9, calm: 8, species: 6, clarity: 5, difficulty: 9, open: "Year-round; warm discharge extends season", link: "" },
  { name: "Shenandoah River (calm pools)", region: "Bentonville, VA", lat: 38.8960, lng: -78.3130, access: 6, temp: 6, calm: 6, species: 6, clarity: 7, difficulty: 6, open: "Year-round; clearest in summer", link: "" },
  { name: "Sherando Lake", region: "Waynesboro, VA", lat: 37.9250, lng: -79.0780, access: 7, temp: 6, calm: 9, species: 4, clarity: 7, difficulty: 9, open: "Memorial Day–Labor Day swim beach", link: "" },
  { name: "James River Park (Richmond)", region: "Richmond, VA", lat: 37.5283, lng: -77.4527, access: 8, temp: 7, calm: 5, species: 7, clarity: 6, difficulty: 6, open: "Year-round; pools among rapids", link: "" },
  { name: "Goshen Pass (Maury River)", region: "Goshen, VA", lat: 37.9480, lng: -79.4860, access: 6, temp: 6, calm: 6, species: 7, clarity: 8, difficulty: 6, open: "Year-round; exemplary clear headwaters", link: "" },
  { name: "Sugar Hollow (Moormans River)", region: "Charlottesville, VA", lat: 38.1160, lng: -78.8250, access: 5, temp: 5, calm: 6, species: 6, clarity: 8, difficulty: 6, open: "Year-round; North Fork only", link: "" },
  { name: "New River (VA State Parks)", region: "Radford, VA", lat: 37.0560, lng: -80.6270, access: 7, temp: 7, calm: 6, species: 8, clarity: 7, difficulty: 6, open: "Guided snorkel events in summer", link: "" },
  { name: "Clinch River", region: "St. Paul, VA", lat: 36.9200, lng: -82.3140, access: 5, temp: 6, calm: 6, species: 9, clarity: 7, difficulty: 5, open: "Year-round; most biodiverse river in region", link: "" },
  { name: "Damascus (Laurel Creek)", region: "Damascus, VA", lat: 36.6351, lng: -81.7920, access: 7, temp: 5, calm: 7, species: 7, clarity: 8, difficulty: 7, open: "🏷️ Blue Ridge Snorkel Trail; Jun–Sep; free", link: "" },
  { name: "Tuckasegee River", region: "Cullowhee, NC", lat: 35.2981, lng: -83.1468, access: 7, temp: 6, calm: 6, species: 8, clarity: 7, difficulty: 6, open: "🏷️ Blue Ridge Snorkel Trail; free", link: "" },
  { name: "Little Tennessee River", region: "Macon County, NC", lat: 35.2230, lng: -83.3960, access: 7, temp: 6, calm: 6, species: 9, clarity: 7, difficulty: 6, open: "🏷️ Blue Ridge Snorkel Trail; free gear available", link: "" },
  { name: "Mills River", region: "Mills River, NC", lat: 35.3873, lng: -82.5467, access: 7, temp: 6, calm: 7, species: 7, clarity: 7, difficulty: 7, open: "🏷️ Blue Ridge Snorkel Trail; free", link: "" },
  { name: "Oconaluftee River", region: "Bryson City, NC", lat: 35.4310, lng: -83.4490, access: 7, temp: 5, calm: 7, species: 7, clarity: 7, difficulty: 7, open: "🏷️ Blue Ridge Snorkel Trail; free", link: "" },
  { name: "Fantasy Lake Scuba Park", region: "Rolesville, NC", lat: 35.9290, lng: -78.4830, access: 7, temp: 7, calm: 9, species: 4, clarity: 6, difficulty: 7, open: "Seasonal; $15/day; sunken attractions", link: "" },
  { name: "Deep Creek Lake", region: "McHenry, MD", lat: 39.5120, lng: -79.3230, access: 7, temp: 5, calm: 7, species: 5, clarity: 7, difficulty: 8, open: "Year-round; warmest Jul–Aug", link: "" },
  { name: "Emerald Isle", region: "Emerald Isle, NC", lat: 34.6700, lng: -76.9510, access: 7, temp: 8, calm: 6, species: 7, clarity: 6, difficulty: 7, open: "Year-round; best Jun–Sep", link: "" },
  { name: "Nags Head (sound side)", region: "Outer Banks, NC", lat: 35.9579, lng: -75.6241, access: 7, temp: 8, calm: 7, species: 6, clarity: 5, difficulty: 8, open: "Year-round; outfitters seasonal", link: "" },
];

// ── GEAR DATA (🔶 MOCKED: These are real products but links are placeholder Amazon search URLs) ──

const GEAR = {
  snorkel: [
    { name: "Cressi Palau SAF Snorkel Set", price: "$45–65", note: "Best beginner mask+snorkel+fins combo. Dry-top snorkel.", affiliate: "https://www.amazon.com/s?k=Cressi+Palau+snorkel+set", cat: "Essential" },
    { name: "TUSA Freedom HD Mask", price: "$55–75", note: "Premium fit, wide field of view. Worth the upgrade.", affiliate: "https://www.amazon.com/s?k=TUSA+Freedom+HD+mask", cat: "Essential" },
    { name: "Seavenger 3mm Wetsuit", price: "$40–60", note: "You WILL want this for mid-Atlantic water. Even in summer.", affiliate: "https://www.amazon.com/s?k=Seavenger+3mm+wetsuit", cat: "Essential" },
    { name: "Aqua Lung Sport Zinger Fins", price: "$25–35", note: "Short fins, easy to walk in. Good for river snorkeling.", affiliate: "https://www.amazon.com/s?k=Aqua+Lung+Zinger+fins", cat: "Essential" },
    { name: "Stream2Sea Reef-Safe Sunscreen", price: "$15–20", note: "Biodegradable. Important for freshwater ecosystems too.", affiliate: "https://www.amazon.com/s?k=Stream2Sea+reef+safe+sunscreen", cat: "Accessory" },
    { name: "Mesh Gear Bag", price: "$10–15", note: "Lets gear dry. Saves your car from wet snorkel smell.", affiliate: "https://www.amazon.com/s?k=snorkel+mesh+gear+bag", cat: "Accessory" },
    { name: "Underwater Camera (Akaso Brave 7)", price: "$80–100", note: "Affordable waterproof action cam. Record your finds.", affiliate: "https://www.amazon.com/s?k=Akaso+Brave+7+waterproof+camera", cat: "Nice-to-have" },
    { name: "Anti-Fog Spray", price: "$8–12", note: "Baby shampoo works too, but this is more reliable.", affiliate: "https://www.amazon.com/s?k=snorkel+mask+anti+fog+spray", cat: "Accessory" },
  ],
  kayak: [
    { name: "Intex Explorer K2 Inflatable Kayak", price: "$90–130", note: "Best budget entry. Fits in a backpack. Good for calm lakes.", affiliate: "https://www.amazon.com/s?k=Intex+Explorer+K2+kayak", cat: "Boat" },
    { name: "Lifetime Tamarack Angler 100", price: "$250–350", note: "Hard-shell sit-on-top. Stable, fishing-ready. Needs roof rack.", affiliate: "https://www.amazon.com/s?k=Lifetime+Tamarack+Angler+100+kayak", cat: "Boat" },
    { name: "Onyx MoveVent PFD", price: "$35–50", note: "Coast Guard approved. Mesh back stays cool. Non-negotiable safety gear.", affiliate: "https://www.amazon.com/s?k=Onyx+MoveVent+life+jacket+PFD", cat: "Essential" },
    { name: "Bending Branches Whisper Paddle", price: "$45–65", note: "Lightweight fiberglass. Big upgrade from rental paddles.", affiliate: "https://www.amazon.com/s?k=Bending+Branches+Whisper+paddle", cat: "Essential" },
    { name: "NRS Hydroskin 0.5 Shorts", price: "$40–55", note: "Neoprene shorts. Prevents chafing, adds warmth.", affiliate: "https://www.amazon.com/s?k=NRS+Hydroskin+shorts", cat: "Accessory" },
    { name: "Sea to Summit Dry Bag (20L)", price: "$20–30", note: "Keeps phone, keys, snacks dry. Get bright color for visibility.", affiliate: "https://www.amazon.com/s?k=Sea+to+Summit+dry+bag+20L", cat: "Essential" },
    { name: "Yakima JayLow Roof Rack", price: "$160–200", note: "J-cradle carrier. Fits most cars. Frees up roof space.", affiliate: "https://www.amazon.com/s?k=Yakima+JayLow+kayak+rack", cat: "Nice-to-have" },
    { name: "NRS Watersport Helmet", price: "$45–60", note: "For river kayaking with rapids. Not needed for flat lakes.", affiliate: "https://www.amazon.com/s?k=NRS+watersport+helmet+kayak", cat: "Nice-to-have" },
  ]
};

// ── STARTER GUIDES ──

const GUIDES = {
  snorkel: {
    title: "Surface Snorkeling Starter Guide",
    subtitle: "You don't need to dive. You don't need to be a strong swimmer. Here's how to get started.",
    steps: [
      { title: "Get a properly fitting mask", body: "This is the single most important piece of gear. Visit a dive shop if possible — they'll help you find a mask that seals without pressing hard. Put it on your face without the strap and inhale through your nose. If it stays on, it fits. A leaky mask will ruin your entire outing. Budget $40–75 for something from Cressi or TUSA." },
      { title: "Practice in a pool first", body: "Before any open water, spend 30 minutes in a pool. Practice breathing through the snorkel (slow, deep breaths — not panicky gulps), clearing water from the tube (sharp exhale), and floating face-down while staying relaxed. Most discomfort comes from trying to breathe too fast." },
      { title: "Start at a calm, shallow spot", body: "For your first outing, pick a lake or calm bay — not the ocean. Burke Lake, Lake Anna's warm side, or Sherando Lake are good local options. Wade in waist-deep, put your face in, and just float. You'll be surprised how much you can see in 2–3 feet of water." },
      { title: "Wear a wetsuit (yes, even in summer)", body: "Mid-Atlantic water is not the Caribbean. A 3mm wetsuit costs $40–60 and transforms a cold, miserable experience into a comfortable one. It also adds buoyancy, which helps you float effortlessly on the surface. You can snorkel for hours instead of 20 minutes." },
      { title: "Learn to read conditions", body: "Go 2–3 days after rain (not during or right after — runoff kills visibility). Check water levels if it's a river. Morning is usually calmer and clearer. In tidal areas, plan around high tide for depth. Wind makes everything harder." },
      { title: "Don't touch anything", body: "For freshwater: many species (hellbenders, mussels, crayfish) are sensitive or endangered. Turn rocks with your eyes, not your hands. For saltwater: some things sting. In both cases, you'll see more wildlife if you move slowly and quietly." },
      { title: "Level up to river snorkeling", body: "Once you're comfortable in still water, try a gentle river. Point yourself upstream and let the current hold you in place while you observe. The Shenandoah, Goshen Pass, and the Blue Ridge Snorkel Trail in NC are purpose-built for this. Wear water shoes with good grip." },
    ]
  },
  kayak: {
    title: "Calm-Water Kayaking Starter Guide",
    subtitle: "Lakes and flat rivers. No whitewater experience needed.",
    steps: [
      { title: "Rent before you buy", body: "Almost every park on our list rents kayaks for $15–25/hour. Do 3–4 rental outings before you consider buying. You'll learn what size and style (sit-in vs. sit-on-top) you actually prefer. Sit-on-tops are more stable and easier to get back on if you flip; sit-ins are drier and faster." },
      { title: "Always wear a PFD", body: "A life jacket is non-negotiable, even on calm water. Modern PFDs are comfortable and barely noticeable. The Onyx MoveVent is a good option — mesh back keeps you cool. Virginia and most states require one per person in the boat at minimum; many require them to be worn." },
      { title: "Learn the three basic strokes", body: "Forward stroke: reach forward, plant blade, pull past your hip. Don't muscle it — rotate your torso. Sweep stroke: wide arc from bow to stern, turns the boat. Reverse stroke: exactly what it sounds like. That's it. You can kayak all day with just these three." },
      { title: "Start on a small, calm lake", body: "Lake Accotink, Burke Lake, Lake Needwood, or Centennial Lake are perfect. No current, no boat traffic to speak of, easy parking, and short enough that you can always paddle back. Save rivers for after you're comfortable with steering and stopping." },
      { title: "Check the weather, not just the rain", body: "Wind is the real enemy on flat water. A 15 mph headwind on a lake can make paddling back exhausting or dangerous. Check the hourly forecast, not just 'partly cloudy.' Lightning is an immediate get-off-the-water situation — there's no shelter in a kayak." },
      { title: "Pack smart", body: "Dry bag with: phone (in waterproof case), car key, water bottle, sunscreen, snack. Leave wallet in car. Wear quick-dry clothing — cotton gets heavy and cold. Hat with a chin strap. Polarized sunglasses let you see into the water." },
      { title: "Graduate to gentle rivers", body: "Once lakes feel easy, try the C&O Canal (zero current), then Occoquan Reservoir (minimal current), then the Shenandoah or Rappahannock with an outfitter. Rivers add reading water, avoiding obstacles, and planning put-in/take-out logistics. An outfitter handles all of that for your first few trips." },
    ]
  }
};

// ── UTILITIES ──

function haversine(lat1, lng1, lat2, lng2) {
  const R = 3959;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function milesToDriveHours(miles) {
  return Math.round(miles / 45 * 10) / 10;
}

function distToScore(hours) {
  if (hours <= 0.5) return 10;
  if (hours <= 1) return 9;
  if (hours <= 1.5) return 8;
  if (hours <= 2) return 7;
  if (hours <= 3) return 6;
  if (hours <= 4) return 5;
  if (hours <= 5) return 4;
  if (hours <= 6) return 3;
  if (hours <= 7) return 2;
  return 1;
}

// ── COMPONENTS ──

// Ledger green glow ramp (heatmap): low → high
const RAMP = ["#263c30", "#2b5a3d", "#2e7d4f", "#3aa967", "#4fd688"];

// Activity tab: kayak = accent green, snorkel = categorical blue (dark-tuned)
function activityTabStyle(active, kind) {
  const solid = kind === "kayak" ? "var(--pos)" : "#4f8fd0";
  return {
    flex: 1, padding: "8px 0", borderRadius: "var(--radius)", cursor: "pointer",
    fontWeight: 700, fontSize: 13, fontFamily: "var(--font)",
    border: `1px solid ${active ? solid : "var(--grid-strong)"}`,
    background: active ? solid : "var(--paper)",
    color: active ? "#06231a" : "var(--ink-3)"
  };
}

function ScoreBar({ value }) {
  const fill = RAMP[Math.min(4, Math.max(0, Math.ceil(value / 2) - 1))];
  return (
    <div style={{ width: "100%", height: 8, background: "var(--paper-2)", border: "1px solid var(--grid)" }}>
      <div style={{ width: `${value*10}%`, height: "100%", background: fill, transition: "width 0.3s" }} />
    </div>
  );
}

function Slider({ label, value, onChange, emoji }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--ink-2)", marginBottom: 2 }}>
        <span>{emoji} {label}</span>
        <span style={{ color: "var(--accent)", fontVariantNumeric: "tabular-nums" }}>{value.toFixed(1)}×</span>
      </div>
      <input type="range" min="0" max="3" step="0.1" value={value} onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: "100%" }} />
    </div>
  );
}

function SpotCard({ spot, rank, score }) {
  const [open, setOpen] = useState(false);
  // Ledger semantics: green = excellent, yellow = good, red = fair
  const sem = score >= 8 ? { c: "var(--pos)", fill: "var(--pos-fill)", ink: "var(--pos-fill-ink)" }
    : score >= 6 ? { c: "var(--pend)", fill: "var(--pend-fill)", ink: "var(--pend-fill-ink)" }
    : score >= 5 ? { c: "var(--neg)", fill: "var(--neg-fill)", ink: "var(--neg-fill-ink)" }
    : { c: "var(--ink-3)", fill: "var(--paper-2)", ink: "var(--ink-2)" };
  const tier = score >= 8 ? "EXCELLENT" : score >= 6 ? "GOOD" : score >= 5 ? "FAIR" : "—";
  const metrics = [
    ["Distance", spot._distScore, spot._driveLabel],
    ["Access", spot.access], ["Temp", spot.temp], ["Calm", spot.calm],
    ["Species", spot.species], ["Clarity", spot.clarity], ["Ease", spot.difficulty],
  ];
  return (
    <div onClick={() => setOpen(!open)} style={{
      background: "var(--paper)", border: `1px solid ${open ? "var(--grid-strong)" : "var(--grid)"}`,
      borderRadius: "var(--radius)", padding: "10px 12px", marginBottom: 5, cursor: "pointer", transition: "border-color 0.15s"
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 30, height: 30, borderRadius: "var(--radius)", background: sem.fill, color: sem.ink, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14, fontVariantNumeric: "tabular-nums", border: `1px solid var(--grid)`, flexShrink: 0 }}>{rank}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 4 }}>
            <span style={{ fontWeight: 700, fontSize: 14, color: "var(--ink)" }}>{spot.name}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: sem.ink, background: sem.fill, padding: "1px 7px", borderRadius: "var(--radius)", fontVariantNumeric: "tabular-nums" }}>{score.toFixed(1)} · {tier}</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 1 }}>{spot.region} · <span style={{ fontVariantNumeric: "tabular-nums" }}>{spot._driveLabel}</span></div>
        </div>
        <span style={{ color: "var(--ink-3)", fontSize: 10 }}>{open ? "▲" : "▼"}</span>
      </div>
      {open && (
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--grid)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 14px" }}>
            {metrics.map(([label, val, extra]) => (
              <div key={label}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--ink-2)", marginBottom: 2 }}>
                  <span>{label}</span><span style={{ fontVariantNumeric: "tabular-nums" }}>{val}/10{extra ? ` (${extra})` : ""}</span>
                </div>
                <ScoreBar value={val} />
              </div>
            ))}
          </div>
          <div style={{ marginTop: 10, padding: "6px 9px", borderRadius: "var(--radius)", background: "var(--paper-2)", border: "1px solid var(--grid)", fontSize: 12, color: "var(--ink-2)", lineHeight: 1.5 }}>
            📅 {spot.open}
          </div>
          {/* 🔶 MOCKED: Affiliate / park link placeholder */}
          {spot.link && (
            <a href={spot.link} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 8, fontSize: 12 }}>
              Visit park website →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function GearCard({ item }) {
  // Essential = green (have-to-have), Accessory = yellow, else categorical purple
  const sem = item.cat === "Essential" ? { c: "var(--pos-fill-ink)", fill: "var(--pos-fill)" }
    : item.cat === "Accessory" ? { c: "var(--pend-fill-ink)", fill: "var(--pend-fill)" }
    : { c: "#b79ae0", fill: "#322743" };
  return (
    <div style={{ background: "var(--paper)", border: "1px solid var(--grid)", borderRadius: "var(--radius)", padding: 12, marginBottom: 5 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 8 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, color: "var(--ink)" }}>{item.name}</div>
          <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 3, lineHeight: 1.5 }}>{item.note}</div>
        </div>
        <div style={{ textAlign: "right", flexShrink: 0 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: sem.c, background: sem.fill, padding: "1px 7px", borderRadius: "var(--radius)" }}>{item.cat}</span>
          <div style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)", marginTop: 4, fontVariantNumeric: "tabular-nums" }}>{item.price}</div>
        </div>
      </div>
      {/* 🔶 MOCKED: Affiliate link → goes to Amazon search, not a real affiliate tag */}
      <a href={item.affiliate} target="_blank" rel="noopener noreferrer"
        style={{ display: "inline-block", marginTop: 8, fontSize: 12, color: "var(--pend-fill-ink)", background: "var(--pend-fill)", border: "1px solid var(--grid-strong)", padding: "4px 12px", borderRadius: "var(--radius)", textDecoration: "none", fontWeight: 600 }}>
        🔶 View on Amazon (placeholder link)
      </a>
    </div>
  );
}

function GuideSection({ guide }) {
  const [openStep, setOpenStep] = useState(null);
  return (
    <div>
      <h3 style={{ fontSize: 17, fontWeight: 800, color: "var(--ink)", margin: "0 0 4px" }}>{guide.title}</h3>
      <p style={{ fontSize: 12, color: "var(--ink-2)", margin: "0 0 14px", lineHeight: 1.5 }}>{guide.subtitle}</p>
      {guide.steps.map((step, i) => (
        <div key={i} onClick={() => setOpenStep(openStep === i ? null : i)}
          style={{ background: "var(--paper)", border: "1px solid var(--grid)", borderRadius: "var(--radius)", padding: "9px 12px", marginBottom: 5, cursor: "pointer" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 24, height: 24, borderRadius: "var(--radius)", background: "var(--pos-fill)", color: "var(--pos-fill-ink)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>{i+1}</div>
            <span style={{ fontWeight: 600, fontSize: 13, color: "var(--ink)" }}>{step.title}</span>
            <span style={{ marginLeft: "auto", color: "var(--ink-3)", fontSize: 10 }}>{openStep === i ? "▲" : "▼"}</span>
          </div>
          {openStep === i && (
            <p style={{ margin: "10px 0 2px 34px", fontSize: 13, color: "var(--ink-2)", lineHeight: 1.7 }}>{step.body}</p>
          )}
        </div>
      ))}
    </div>
  );
}

// ── MAIN APP ──

export default function App() {
  const [page, setPage] = useState("spots");
  const [tab, setTab] = useState("kayak");
  const [weights, setWeights] = useState({ dist: 1.5, access: 1.0, temp: 0.8, calm: 1.2, species: 1.0, clarity: 1.0, difficulty: 1.3 });
  const [maxHours, setMaxHours] = useState(9);
  const [origin, setOrigin] = useState({ lat: 38.9581, lng: -77.3554, label: "Reston, VA (20194)" });
  const [locInput, setLocInput] = useState("");
  const [locLoading, setLocLoading] = useState(false);
  const [showWeights, setShowWeights] = useState(false);

  const setW = k => v => setWeights(p => ({ ...p, [k]: v }));

  function useMyLocation() {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setOrigin({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}` });
        setLocLoading(false);
      },
      () => setLocLoading(false)
    );
  }

  function handleZipSearch() {
    // 🔶 MOCKED: In production, this would call a geocoding API (Google, Mapbox, etc.)
    // For now, we handle a few known zip codes and default to approximate lat/lng
    const zip = locInput.trim();
    const known = {
      "20194": { lat: 38.9581, lng: -77.3554, label: "Reston, VA" },
      "20001": { lat: 38.9120, lng: -77.0180, label: "Washington, DC" },
      "22201": { lat: 38.8860, lng: -77.0940, label: "Arlington, VA" },
      "21201": { lat: 39.2940, lng: -76.6210, label: "Baltimore, MD" },
      "23451": { lat: 36.8530, lng: -75.9780, label: "Virginia Beach, VA" },
      "27601": { lat: 35.7800, lng: -78.6390, label: "Raleigh, NC" },
      "22901": { lat: 38.0550, lng: -78.5050, label: "Charlottesville, VA" },
      "25301": { lat: 38.3510, lng: -81.6330, label: "Charleston, WV" },
      "19901": { lat: 39.1580, lng: -75.5240, label: "Dover, DE" },
      "17101": { lat: 40.2640, lng: -76.8840, label: "Harrisburg, PA" },
      "19103": { lat: 39.9530, lng: -75.1730, label: "Philadelphia, PA" },
    };
    if (known[zip]) {
      setOrigin({ ...known[zip], label: `${known[zip].label} (${zip})` });
    } else {
      alert("🔶 MOCKUP: In production, this would geocode any zip/address via API. Currently only a handful of demo zip codes are hardcoded. Try: 20194, 20001, 22201, 21201, 23451, 27601, 22901, 25301, 19901, 17101, 19103");
    }
  }

  const scored = useMemo(() => {
    const spots = tab === "kayak" ? KAYAK_SPOTS : SNORKEL_SPOTS;
    const tw = weights.dist + weights.access + weights.temp + weights.calm + weights.species + weights.clarity + weights.difficulty;
    if (tw === 0) return [];
    return spots.map(s => {
      const miles = haversine(origin.lat, origin.lng, s.lat, s.lng);
      const hours = milesToDriveHours(miles);
      const dScore = distToScore(hours);
      const raw = (dScore*weights.dist + s.access*weights.access + s.temp*weights.temp + s.calm*weights.calm + s.species*weights.species + s.clarity*weights.clarity + s.difficulty*weights.difficulty) / tw;
      return { ...s, _miles: miles, _hours: hours, _distScore: dScore, _driveLabel: hours < 1 ? `${Math.round(hours*60)} min` : `${hours}h` };
    })
    .filter(s => s._hours <= maxHours)
    .map(s => {
      const tw2 = weights.dist + weights.access + weights.temp + weights.calm + weights.species + weights.clarity + weights.difficulty;
      const sc = (s._distScore*weights.dist + s.access*weights.access + s.temp*weights.temp + s.calm*weights.calm + s.species*weights.species + s.clarity*weights.clarity + s.difficulty*weights.difficulty) / tw2;
      return { ...s, _score: sc };
    })
    .filter(s => s._score >= 5.0)
    .sort((a,b) => b._score - a._score);
  }, [tab, weights, origin, maxHours]);

  const navItems = [
    ["spots", "📍 Spots"],
    ["gear", "🎒 Gear"],
    ["guide", "📖 Guide"],
  ];

  return (
    <div style={{ minHeight: "100vh", maxWidth: 760, margin: "0 auto" }}>

      {/* Header band */}
      <div className="band" style={{ padding: "14px 16px 12px" }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, letterSpacing: "-0.3px" }}>
          Where to Snorkel &amp; Kayak
        </h1>
        <p className="dim" style={{ margin: "3px 0 0", fontSize: 12 }}>
          Scored &amp; ranked from your location · <span style={{ fontVariantNumeric: "tabular-nums" }}>{(tab === "kayak" ? KAYAK_SPOTS : SNORKEL_SPOTS).length}</span> spots
        </p>
      </div>

      {/* Nav */}
      <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--grid-strong)", background: "var(--chrome-2)" }}>
        {navItems.map(([key, label]) => (
          <button key={key} onClick={() => setPage(key)} style={{
            flex: 1, padding: "9px 0", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, fontFamily: "var(--font)",
            background: page === key ? "var(--paper)" : "transparent",
            color: page === key ? "var(--accent)" : "var(--ink-3)",
            borderBottom: page === key ? "2px solid var(--accent)" : "2px solid transparent"
          }}>{label}</button>
        ))}
      </div>

      <div style={{ padding: "14px 16px 40px" }}>

        {/* ═══ SPOTS PAGE ═══ */}
        {page === "spots" && (<>
          {/* Location Input */}
          <div style={{ background: "var(--paper)", border: "1px solid var(--grid)", borderRadius: "var(--radius)", padding: 12, marginBottom: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-2)", marginBottom: 8, letterSpacing: 0.5 }}>📍 YOUR LOCATION</div>
            <div style={{ fontSize: 13, color: "var(--ink)", marginBottom: 8 }}>Scoring from: <strong>{origin.label}</strong></div>
            <div style={{ display: "flex", gap: 6, marginBottom: 6 }}>
              <input type="text" value={locInput} onChange={e => setLocInput(e.target.value)} placeholder="Enter zip code..."
                onKeyDown={e => e.key === "Enter" && handleZipSearch()}
                style={{ flex: 1, minWidth: 0 }} />
              <button className="btn primary" onClick={handleZipSearch}>Go</button>
            </div>
            <button className="btn" onClick={useMyLocation} disabled={locLoading} style={{ width: "100%" }}>
              {locLoading ? "Locating..." : "📱 Use my current location"}
            </button>
            {/* 🔶 MOCKED notice */}
            <div style={{ marginTop: 8, fontSize: 11, color: "var(--pend)", lineHeight: 1.4 }}>
              🔶 Geocoding is mocked — only ~10 demo zip codes work. Production would use Google/Mapbox API for any address.
            </div>
          </div>

          {/* Activity tabs */}
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            {[["kayak","🛶 Kayaking"],["snorkel","🤿 Snorkeling"]].map(([k,l]) => (
              <button key={k} onClick={() => setTab(k)} style={activityTabStyle(tab === k, k)}>{l}</button>
            ))}
          </div>

          {/* Max distance slider */}
          <div style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--ink-2)", marginBottom: 2 }}>
              <span>Max drive time</span>
              <span style={{ color: "var(--accent)", fontVariantNumeric: "tabular-nums" }}>{maxHours}h</span>
            </div>
            <input type="range" min="1" max="12" step="0.5" value={maxHours} onChange={e => setMaxHours(parseFloat(e.target.value))}
              style={{ width: "100%" }} />
          </div>

          {/* Weight sliders (collapsible) */}
          <button className="btn" onClick={() => setShowWeights(!showWeights)} style={{ width: "100%", marginBottom: 10, textAlign: "left", color: "var(--ink-2)" }}>
            {showWeights ? "▲ Hide" : "▼ Adjust"} scoring weights
          </button>
          {showWeights && (
            <div style={{ background: "var(--chrome-2)", borderRadius: "var(--radius)", padding: 12, marginBottom: 12, border: "1px solid var(--grid)" }}>
              <Slider label="Distance" value={weights.dist} onChange={setW("dist")} emoji="📍" />
              <Slider label="Access" value={weights.access} onChange={setW("access")} emoji="🚗" />
              <Slider label="Temperature" value={weights.temp} onChange={setW("temp")} emoji="🌡️" />
              <Slider label="Calmness" value={weights.calm} onChange={setW("calm")} emoji="🌊" />
              <Slider label="Species" value={weights.species} onChange={setW("species")} emoji="🐟" />
              <Slider label="Clarity" value={weights.clarity} onChange={setW("clarity")} emoji="💎" />
              <Slider label="Ease" value={weights.difficulty} onChange={setW("difficulty")} emoji="🎯" />
              <button className="btn" onClick={() => setWeights({ dist: 1.5, access: 1.0, temp: 0.8, calm: 1.2, species: 1.0, clarity: 1.0, difficulty: 1.3 })}
                style={{ width: "100%", marginTop: 6, color: "var(--ink-3)", fontSize: "var(--fs-small)" }}>Reset defaults</button>
            </div>
          )}

          {/* Results */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}><span style={{ fontVariantNumeric: "tabular-nums" }}>{scored.length}</span> spots scoring ≥ 5.0</span>
            <span className="chip">tap to expand</span>
          </div>
          {scored.length === 0 && <div style={{ textAlign: "center", padding: 30, color: "var(--ink-3)", fontSize: 13 }}>No spots match. Adjust weights or increase max drive time.</div>}
          {scored.map((s, i) => <SpotCard key={s.name} spot={s} rank={i+1} score={s._score} />)}
        </>)}

        {/* ═══ GEAR PAGE ═══ */}
        {page === "gear" && (<>
          <div style={{ background: "var(--pend-fill)", border: "1px solid var(--grid-strong)", borderRadius: "var(--radius)", padding: 11, marginBottom: 14, fontSize: 12, color: "var(--pend-fill-ink)", lineHeight: 1.5 }}>
            🔶 <strong>MOCKUP NOTE:</strong> All gear recommendations are real products at approximate prices. Links currently go to Amazon search results. In production, these would use Amazon Associates, REI Affiliate, or Avantlink affiliate tags to generate revenue.
          </div>

          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
            {[["kayak","🛶 Kayak Gear"],["snorkel","🤿 Snorkel Gear"]].map(([k,l]) => (
              <button key={k} onClick={() => setTab(k)} style={activityTabStyle(tab === k, k)}>{l}</button>
            ))}
          </div>

          {(tab === "kayak" ? GEAR.kayak : GEAR.snorkel).map((item, i) => <GearCard key={i} item={item} />)}
        </>)}

        {/* ═══ GUIDE PAGE ═══ */}
        {page === "guide" && (<>
          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
            {[["kayak","🛶 Kayaking"],["snorkel","🤿 Snorkeling"]].map(([k,l]) => (
              <button key={k} onClick={() => setTab(k)} style={activityTabStyle(tab === k, k)}>{l}</button>
            ))}
          </div>
          <GuideSection guide={tab === "kayak" ? GUIDES.kayak : GUIDES.snorkel} />
        </>)}

      </div>
    </div>
  );
}
