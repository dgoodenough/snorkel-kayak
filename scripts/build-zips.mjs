// Build the static ZIP-code lookup from the GeoNames US postal code dataset.
//
// Source: https://download.geonames.org/export/zip/US.zip (CC BY 4.0)
// Usage:  node scripts/build-zips.mjs path/to/US.txt
//
// Emits public/zips/{0-9}.json, sharded by first digit so the client only
// fetches ~1/10th of the data per lookup. Format:
//   { "20194": [38.9581, -77.3554, "Reston", "VA"], ... }

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const src = process.argv[2];
if (!src) {
  console.error("usage: node scripts/build-zips.mjs path/to/US.txt");
  process.exit(1);
}

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "zips");
mkdirSync(outDir, { recursive: true });

const shards = Object.fromEntries([...Array(10)].map((_, i) => [i, {}]));
let rows = 0;

for (const line of readFileSync(src, "utf8").split("\n")) {
  // GeoNames tab-separated: country, postal, place, admin1 name, admin1 code,
  // admin2..., lat (col 9), lng (col 10), accuracy
  const f = line.split("\t");
  if (f.length < 11) continue;
  const [, zip, place, , state] = f;
  const lat = parseFloat(f[9]);
  const lng = parseFloat(f[10]);
  if (!/^\d{5}$/.test(zip) || !isFinite(lat) || !isFinite(lng)) continue;
  const shard = shards[zip[0]];
  if (shard[zip]) continue; // keep first row per zip
  shard[zip] = [Math.round(lat * 1e4) / 1e4, Math.round(lng * 1e4) / 1e4, place, state];
  rows++;
}

let total = 0;
for (const [digit, shard] of Object.entries(shards)) {
  const json = JSON.stringify(shard);
  writeFileSync(join(outDir, `${digit}.json`), json);
  total += json.length;
  console.log(`zips/${digit}.json  ${Object.keys(shard).length} zips  ${(json.length / 1024).toFixed(0)} KB`);
}
console.log(`${rows} zips total, ${(total / 1024).toFixed(0)} KB raw`);
