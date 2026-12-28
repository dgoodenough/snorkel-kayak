"use strict";
/* Does the page still work? Opens it in Chromium and uses it, on a desktop and a phone screen.

       npm install --no-save playwright@1.63.0 && npx playwright install chromium
       node --test tests/browser/*.test.cjs

   It tests docs/, the copy that is published, so build first. It also checks the spot list.
   Any script error, missing file or lost page counter fails the test that saw it. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { after, before, test } = require("node:test");
const { chromium } = require("playwright");

const SITE = path.join(__dirname, "..", "..", "docs");
const MOUNT = "/snorkel-kayak/";   // where GitHub Pages serves it
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
                ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };

let server, base, browser;
before(async () => {
  server = http.createServer((req, res) => {
    let { pathname } = new URL(req.url, "http://x");
    if (!pathname.startsWith(MOUNT)) { res.writeHead(404).end(); return; }
    pathname = pathname.slice(MOUNT.length - 1);
    if (pathname.endsWith("/")) pathname += "index.html";
    const file = path.join(SITE, path.normalize(pathname));
    if (!file.startsWith(SITE) || !fs.existsSync(file)) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "text/plain" });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(done => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${server.address().port}${MOUNT}`;
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.close(); });

const SCREENS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
function pageTest(name, body, file = "") {
  for (const [screen, viewport] of Object.entries(SCREENS)) {
    test(`${name} (${screen})`, async () => {
      const context = await browser.newContext({ viewport, locale: "en-US" });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(10_000);
        const problems = [];
        let counted = 0;
        page.on("pageerror", e => problems.push(e.message));
        page.on("response", r => {
          if (r.url().startsWith(base) && r.status() >= 400 && !r.url().endsWith("/favicon.ico")) {
            problems.push(`${r.status()} ${r.url()}`);
          }
        });
        // Nothing here depends on another site being up, or is counted as a visit.
        await page.route(url => !url.href.startsWith(base) && /^https?:/.test(url.href), route => {
          const url = route.request().url();
          if (url.includes("gc.zgo.at")) counted++;
          if (route.request().resourceType() === "image") return route.abort();   // map tiles
          return route.fulfill({ contentType: "text/javascript", body: "" });
        });
        await page.goto(base + file);
        await body(page, screen);
        assert.deepEqual(problems, [], "the page raised errors");
        assert.equal(counted, 1, "the page counter should load exactly once");
        const spill = await page.evaluate(() =>
          document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(spill <= 1, `the page is ${spill}px wider than the screen`);
      } finally { await context.close(); }
    });
  }
}

let spots;
before(async () => {
  const { KAYAK_SPOTS, SNORKEL_SPOTS } = await import("../../src/data/spots.js");
  spots = { kayak: KAYAK_SPOTS, snorkel: SNORKEL_SPOTS };
});
const ranked = list => list.filter(s => !s.skip);
const count = page => page.locator(".band .dim span").innerText().then(Number);

test("every spot is complete", () => {
  for (const [kind, list] of Object.entries(spots)) {
    assert.equal(new Set(list.map(s => s.name)).size, list.length, `a ${kind} spot is listed twice`);
    for (const s of list) {
      assert.ok(s.region && s.open, `${s.name} needs a region and a season`);
      // Virginia to Rhode Island: catches swapped or mistyped coordinates.
      assert.ok(s.lat > 34 && s.lat < 42 && s.lng > -84.5 && s.lng < -71, `${s.name} is off the map`);
      for (const k of ["access", "temp", "calm", "species", "clarity", "difficulty"]) {
        assert.ok(s[k] >= 1 && s[k] <= 10, `${s.name} has no ${k} score`);
      }
    }
  }
});

test("the README gives the real number of spots", () => {
  const readme = fs.readFileSync(path.join(SITE, "..", "README.md"), "utf8");
  const [kayak, snorkel] = [ranked(spots.kayak).length, ranked(spots.snorkel).length];
  assert.ok(readme.includes(`${kayak} kayak spots and ${snorkel} snorkel spots`));
  assert.ok(readme.includes(`guide to ${kayak + snorkel} spots`));
});

pageTest("spots are ranked, and left-out spots stay out of the ranking", async page => {
  for (const [kind, label] of [["kayak", /Kayak/], ["snorkel", /Snorkel/]]) {
    await page.getByRole("button", { name: label }).first().click();
    assert.equal(await count(page), ranked(spots[kind]).length);
    const leftOut = await page.locator("#left-out").innerText();
    for (const s of spots[kind].filter(s => s.skip)) assert.ok(leftOut.includes(s.skip), s.name);
    const cards = (await page.locator("body").innerText()).split("Left out")[0];
    for (const s of spots[kind].filter(s => s.skip)) assert.ok(!cards.includes(s.name), `${s.name} is ranked`);
  }
});

pageTest("a ZIP code moves the starting point", async page => {
  await page.getByPlaceholder("Enter zip code...").fill("23220");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => /Scoring from:\s*Richmond/.test(document.body.innerText));
});

pageTest("the map, gear and guide open", async page => {
  await page.getByRole("button", { name: /Map/ }).click();
  await page.waitForFunction(() => document.querySelectorAll(".leaflet-interactive").length > 10);
  await page.getByRole("button", { name: /Gear/ }).first().click();
  assert.ok(await page.getByRole("link", { name: /Search on Amazon/ }).count() >= 5);
  await page.getByRole("button", { name: /Guide/ }).first().click();
  await page.getByText("Always wear a PFD").click();
  await page.getByText("non-negotiable").waitFor();
});
