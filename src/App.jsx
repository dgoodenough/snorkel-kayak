import { useState, useMemo, lazy, Suspense } from "react";
import { lookupZip } from "./geocode.js";

// Leaflet only loads when the map view is opened
const MapView = lazy(() => import("./MapView.jsx"));
import { KAYAK_SPOTS, SNORKEL_SPOTS } from "./data/spots.js";
import { GEAR } from "./data/gear.js";
import { GUIDES } from "./data/guides.js";

/*
  Where to Snorkel & Kayak

  All data is client-side: the spots, gear and guides live in
  src/data/, and ZIP lookup uses static GeoNames shards in public/zips/.
  There is no backend or account system. index.html counts pageviews with GoatCounter.

  Gear links open Amazon search results and carry no affiliate tags.
  Park links are mostly empty; a card shows one only when spot.link is set.

  production-checklist.md has the plan for what's left.
*/

// ── UTILITIES ──

function haversine(lat1, lng1, lat2, lng2) {
  const R = 3959;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Estimate from straight-line miles. Fitted to road-router times from Reston to 91 of the
// spots: about 26 minutes of slow local roads, reached over the first miles, then 41 mph.
function milesToDriveHours(miles) {
  return Math.round((miles / 41 + 0.43 * (1 - Math.exp(-miles / 8))) * 10) / 10;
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
          {spot.note && <div style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 3, lineHeight: 1.45 }}>⚠️ {spot.note}</div>}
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
      <a href={item.affiliate} target="_blank" rel="noopener noreferrer"
        style={{ display: "inline-block", marginTop: 8, fontSize: 12, color: "var(--ink)", background: "var(--paper-2)", border: "1px solid var(--grid-strong)", padding: "4px 12px", borderRadius: "var(--radius)", textDecoration: "none", fontWeight: 600 }}>
        Search on Amazon →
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
  const [view, setView] = useState("list");
  const [locInput, setLocInput] = useState("");
  const [locError, setLocError] = useState("");
  const [locLoading, setLocLoading] = useState(false);
  const [showWeights, setShowWeights] = useState(false);

  const setW = k => v => setWeights(p => ({ ...p, [k]: v }));

  function useMyLocation() {
    setLocError("");
    if (!navigator.geolocation) {
      setLocError("Your browser can't share its location. Enter a ZIP code instead.");
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        setOrigin({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: `${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}` });
        setLocLoading(false);
      },
      err => {
        setLocError(err.code === err.PERMISSION_DENIED
          ? "Location access is blocked. Allow it in your browser settings, or enter a ZIP code instead."
          : "Couldn't get your location. Try again, or enter a ZIP code instead.");
        setLocLoading(false);
      },
      { timeout: 15000 }
    );
  }

  async function handleZipSearch() {
    setLocError("");
    try {
      const hit = await lookupZip(locInput);
      if (hit) {
        setOrigin(hit);
        setLocInput("");
      } else {
        setLocError(`No match for "${locInput.trim()}" — enter a 5-digit US ZIP code.`);
      }
    } catch {
      setLocError("Couldn't load the ZIP database. Check your connection and try again.");
    }
  }

  const scored = useMemo(() => {
    const spots = tab === "kayak" ? KAYAK_SPOTS : SNORKEL_SPOTS;
    const tw = weights.dist + weights.access + weights.temp + weights.calm + weights.species + weights.clarity + weights.difficulty;
    if (tw === 0) return [];
    return spots.filter(s => !s.skip).map(s => {
      const hours = milesToDriveHours(haversine(origin.lat, origin.lng, s.lat, s.lng));
      const dScore = distToScore(hours);
      const score = (dScore*weights.dist + s.access*weights.access + s.temp*weights.temp + s.calm*weights.calm + s.species*weights.species + s.clarity*weights.clarity + s.difficulty*weights.difficulty) / tw;
      return { ...s, _hours: hours, _distScore: dScore, _driveLabel: hours < 1 ? `${Math.round(hours*60)} min` : `${hours}h`, _score: score };
    })
    .filter(s => s._hours <= maxHours && s._score >= 5.0)
    .sort((a,b) => b._score - a._score);
  }, [tab, weights, origin, maxHours]);

  const allSpots = tab === "kayak" ? KAYAK_SPOTS : SNORKEL_SPOTS;
  const leftOut = allSpots.filter(s => s.skip);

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
          Scored &amp; ranked from your location · <span style={{ fontVariantNumeric: "tabular-nums" }}>{allSpots.length - leftOut.length}</span> spots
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
            {locError && (
              <div style={{ marginTop: 8, fontSize: 12, color: "var(--neg-fill-ink)", background: "var(--neg-fill)", border: "1px solid var(--grid-strong)", borderRadius: "var(--radius)", padding: "6px 9px", lineHeight: 1.4 }}>
                {locError}
              </div>
            )}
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
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}><span style={{ fontVariantNumeric: "tabular-nums" }}>{scored.length}</span> spots scoring ≥ 5.0</span>
            <div style={{ display: "flex", gap: 4 }}>
              {[["list", "☰ List"], ["map", "🗺 Map"]].map(([k, l]) => (
                <button key={k} className="btn" onClick={() => setView(k)}
                  style={{ padding: "3px 10px", fontSize: 12, ...(view === k ? { borderColor: "var(--accent)", color: "var(--accent)" } : { color: "var(--ink-3)" }) }}>{l}</button>
              ))}
            </div>
          </div>
          {view === "map" ? (
            <Suspense fallback={<div style={{ height: 440, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--ink-3)", background: "var(--paper)", border: "1px solid var(--grid)", borderRadius: "var(--radius)" }}>Loading map…</div>}>
              <MapView spots={scored} origin={origin} fitKey={`${tab}|${origin.lat},${origin.lng}`} />
            </Suspense>
          ) : (<>
            {scored.length === 0 && <div style={{ textAlign: "center", padding: 30, color: "var(--ink-3)", fontSize: 13 }}>No spots match. Adjust weights or increase max drive time.</div>}
            {scored.map((s, i) => <SpotCard key={s.name} spot={s} rank={i+1} score={s._score} />)}
          </>)}
          {leftOut.length > 0 && (
            <div id="left-out" style={{ marginTop: 18, fontSize: 12, color: "var(--ink-2)", lineHeight: 1.5 }}>
              <h2 style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)", margin: "0 0 6px" }}>Left out</h2>
              {leftOut.map(s => <p key={s.name} style={{ margin: "0 0 6px" }}><strong>{s.name}</strong>, {s.region}. {s.skip}</p>)}
            </div>
          )}
          <p style={{ margin: "18px 0 0", fontSize: 12, color: "var(--ink-3)", lineHeight: 1.5 }}>
            Scores are rough judgments, and rules, seasons and water conditions change. Check with the park before you go.
          </p>
        </>)}

        {/* ═══ GEAR PAGE ═══ */}
        {page === "gear" && (<>
          <div style={{ background: "var(--paper-2)", border: "1px solid var(--grid)", borderRadius: "var(--radius)", padding: 11, marginBottom: 14, fontSize: 12, color: "var(--ink-2)", lineHeight: 1.5 }}>
            Prices are approximate. Each link opens an Amazon search for that item, not a specific listing. These are not affiliate links.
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
