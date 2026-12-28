import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Ledger green glow ramp, same as ScoreBar
const RAMP = ["#263c30", "#2b5a3d", "#2e7d4f", "#3aa967", "#4fd688"];
const rampColor = score => RAMP[Math.min(4, Math.max(0, Math.ceil(score / 2) - 1))];

// fitKey: refit bounds only when this changes (activity tab or origin),
// not on every weight tweak while the map is open.
export default function MapView({ spots, origin, fitKey }) {
  const divRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const lastFitKey = useRef(null);

  useEffect(() => {
    if (!mapRef.current) {
      const map = L.map(divRef.current, { zoomControl: true });
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 19,
      }).addTo(map);
      mapRef.current = map;
      layerRef.current = L.layerGroup().addTo(map);
    }
    const map = mapRef.current;
    const layer = layerRef.current;
    layer.clearLayers();

    L.circleMarker([origin.lat, origin.lng], {
      radius: 6, color: "#e7eaf0", weight: 2, fillColor: "#17191c", fillOpacity: 1,
    }).bindPopup(`<strong>You</strong><br>${origin.label}`).addTo(layer);

    const bounds = [[origin.lat, origin.lng]];
    for (const s of spots) {
      bounds.push([s.lat, s.lng]);
      L.circleMarker([s.lat, s.lng], {
        radius: 7, color: "#17191c", weight: 1.5, fillColor: rampColor(s._score), fillOpacity: 0.95,
      }).bindPopup(
        `<strong>${s.name}</strong><br>${s.region}<br>` +
        `<span class="num">${s._score.toFixed(1)}</span> · ${s._driveLabel} drive · 📅 ${s.open}${s.note ? `<br>⚠️ ${s.note}` : ""}`
      ).addTo(layer);
    }

    if (fitKey !== lastFitKey.current) {
      lastFitKey.current = fitKey;
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 10 });
    }
  }, [spots, origin, fitKey]);

  return <div ref={divRef} style={{ height: 440, background: "var(--chrome-2)", border: "1px solid var(--grid)", borderRadius: "var(--radius)" }} />;
}
