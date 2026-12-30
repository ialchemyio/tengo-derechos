// npx next build && npm run check:space        Walks the home page's 3D house in real Chrome, desktop and phone.
// Options: --url=http://localhost:3000 (else starts the built site itself), --shots (captures only).
// Writes proof/*.jpg (not committed), prints PASS/FAIL, exits 1 on any FAIL.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}`));
const axe = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const chrome = process.env.CHROME ?? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find(existsSync);
if (!chrome) throw new Error("Set CHROME to a Chrome binary");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync("proof", { recursive: true });

let url = arg("url")?.split("=")[1], server;
if (!url) {
  const port = await new Promise((r) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
  server = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { stdio: "ignore" });
  url = `http://localhost:${port}`;
  for (let i = 0; i < 60 && !(await fetch(url + "/es").then((r) => r.ok, () => false)); i++) await wait(250);
}
let failed = 0;
const say = (ok, name, detail = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`); };
// Without a real screen size headless Chrome says 800x600, and lib/device-tier.ts then serves every "desktop" the phone scene.
const b = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--use-angle=" + (process.platform === "darwin" ? "metal" : "default"), "--ignore-gpu-blocklist", "--hide-scrollbars", "--screen-info={1728x1117}", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding"] });

async function open(w, h, { path = "/es", reduce = false, dpr, fresh = false } = {}) {
  const phone = w < 600, p = await (await b.createBrowserContext()).newPage();
  p.problems = []; p.bytes = 0;
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr ?? (phone ? 2 : 1), isMobile: phone, hasTouch: phone });
  await p.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }]);
  // a returning visitor by default: the cookie notice has been dealt with
  if (!fresh) await p.evaluateOnNewDocument((k) => localStorage.setItem(k, "1"), KEY);
  p.on("pageerror", (e) => p.problems.push(e.message));
  p.on("console", (m) => ["error", "warn"].includes(m.type()) && p.problems.push(m.text().slice(0, 300)));
  const c = await p.createCDPSession(); await c.send("Network.enable"); c.on("Network.loadingFinished", (e) => (p.bytes += e.encodedDataLength));
  await p.goto(url + path, { waitUntil: "load" });
  await p.evaluate(() => (document.documentElement.style.scrollBehavior = "auto"));
  return p;
}
const KEY = readFileSync("components/CookieNotice.tsx", "utf8").match(/KEY\s*=\s*["']([^"']+)/)[1];
const to = (p, u) => p.evaluate((u) => { const t = document.querySelector(".space"); scrollTo({ top: t.offsetTop + u * document.querySelector(".space__stage").offsetHeight, behavior: "instant" }); }, u);
const quality = async (p, name) => {
  await p.evaluate(axe);
  const r = await p.evaluate(async () => ({ v: (await window.axe.run(document)).violations.map((v) => `${v.id} x${v.nodes.length} ${v.nodes.slice(0, 3).map((n) => n.target).join(" , ")}`), over: document.documentElement.scrollWidth - document.documentElement.clientWidth, w: innerWidth }));
  say(!r.v.length, `${name}: accessibility`, r.v.join(" | "));
  say(r.over <= 0 && r.w === p.viewport().width, `${name}: no sideways scroll`, `${r.over}px, inner ${r.w}`);
};
const snap = async (p, f) => { await p.screenshot({ path: `proof/${f}.jpg`, type: "jpeg", quality: 84 }); return `proof/${f}.jpg`; };
const sheet = async (files, out, cols, W) => {
  const m = await sharp(files[0]).metadata(), H = Math.round((W * m.height) / m.width);
  const tiles = await Promise.all(files.map((f) => sharp(f).resize(W, H).toBuffer()));
  await sharp({ create: { width: W * cols, height: H * Math.ceil(files.length / cols), channels: 3, background: "#888" } })
    .composite(tiles.map((input, i) => ({ input, left: (i % cols) * W, top: Math.floor(i / cols) * H }))).jpeg({ quality: 82 }).toFile(out);
};
const stop = (i) => 1.5 + (i + 0.3) * 1.3;

async function walkThrough(name, w, h) {
  const p = await open(w, h);
  const ready = await p.waitForSelector(".space__stage.is-ready", { timeout: 20000 }).then(() => true, () => false);
  say(ready, `${name}: 3D appears`);
  if (!ready) { console.log(p.problems.slice(0, 3).join("\n")); return p.close(); }
  say(p.bytes < 2.2e6, `${name}: first load under 2.2 MB`, `${(p.bytes / 1e6).toFixed(2)} MB`);
  await wait(1200);
  const walk = +(await p.$eval(".space", (e) => e.style.getPropertyValue("--walk")));
  const shots = [];
  for (const u of [0, 0.7, 1.2, stop(0), stop(0) + 0.5, stop(1), stop(1) + 0.5, stop(2), stop(2) + 0.5, stop(3), stop(3) + 0.5, walk]) {
    await to(p, u); await wait(1500); shots.push(await snap(p, `${name}-${String(shots.length).padStart(2, "0")}`));
  }
  if (!arg("shots")) {
    let stepped = 0;
    for (let r = 0; r < 4; r++) {
      await to(p, stop(r)); await wait(1300);
      await p.click(".space__room.is-on .btn"); await wait(r ? 400 : 2200);
      if (await p.$(".space__panel.is-on h2")) stepped++;
      if (r === 0) {
        shots.push(await snap(p, `${name}-step-up`));
        await quality(p, `${name} at a card`);
        const before = await p.$eval(".space__panel h2", (e) => e.textContent);
        await p.keyboard.press("ArrowRight"); await wait(300); await p.keyboard.press("ArrowRight"); await wait(1800);
        say(before !== (await p.$eval(".space__panel h2", (e) => e.textContent)), `${name}: arrow keys change the step`);
        shots.push(await snap(p, `${name}-say`));
      }
      await p.keyboard.press("Escape"); await wait(500);
    }
    say(stepped === 4, `${name}: steps open in every room`, `${stepped}/4`);
    // a card on the wall answers a direct tap too
    await to(p, stop(1) + (name === "phone" ? 0.5 : 0)); await wait(1300);
    let hit = false;
    for (const x of [0.2, 0.12, 0.3, 0.05, 0.8, 0.9, 0.4, 0.6]) {
      if (name === "phone") await p.touchscreen.tap(w * x, h * 0.42); else await p.mouse.click(w * x, h * 0.42);
      await wait(200);
      if (await p.$(".space__panel.is-on")) { hit = true; break; }
    }
    say(hit, `${name}: tapping a card on the wall opens it`);
    await p.keyboard.press("Escape"); await wait(900); await quality(p, `${name} in a room`);
    // a card picked from the entrance ring walks you to its room and opens there
    await to(p, 0); await wait(1600);
    if (name === "phone") await p.touchscreen.tap(w * 0.44, h * 0.36); else await p.mouse.click(w * 0.74, h * 0.6);
    say(await p.waitForSelector(".space__panel.is-on", { timeout: 7000 }).then(() => true, () => false), `${name}: a card from the ring opens in its room`);
    await p.keyboard.press("Escape");
    await p.evaluate(() => document.querySelector("#guias").scrollIntoView()); await wait(700);
    await quality(p, `${name} below`);
    // the browser can take the GPU away at any time: the still page must come back
    await to(p, 2.2); await wait(800);
    await p.evaluate(() => document.querySelector(".space__canvas").getContext("webgl2").getExtension("WEBGL_lose_context").loseContext()); await wait(1000);
    say(await p.evaluate(() => !document.querySelector(".space__canvas") && scrollY < innerHeight && getComputedStyle(document.querySelector(".space__intro")).opacity === "1" && +getComputedStyle(document.querySelector(".space__fan")).opacity > 0.5), `${name}: headline and still come back if 3D is lost`);
    const real = p.problems.filter((x) => !/context lost|favicon/i.test(x));
    say(!real.length, `${name}: clean console`, real.slice(0, 2).join(" | "));
  }
  await sheet(shots, `proof/sheet-${name}.jpg`, name === "phone" ? 7 : 3, name === "phone" ? 280 : 640);
  await p.close();
}
async function still(name, w, h, path) {
  const p = await open(w, h, { reduce: true, path }); await wait(500);
  say(await p.evaluate(() => !document.querySelector("canvas") && document.querySelector(".space").offsetHeight <= innerHeight * 1.2), `${name} reduced motion: plain page, no walk`);
  await quality(p, `${name} reduced motion ${path}`);
  for (let y = 0; y < (await p.evaluate(() => document.body.scrollHeight)); y += h * 0.8) { await p.evaluate((y) => scrollTo(0, y), y); await wait(60); }
  await p.evaluate(() => scrollTo(0, 0)); await wait(200);
  await p.screenshot({ path: `proof/page-${name}.jpg`, type: "jpeg", quality: 76, fullPage: true });
  await p.close();
}
// The still opening is what people see while the 3D loads, and all they see without it: every word on it must be readable.
async function opening(w, h, path) {
  const p = await open(w, h, { reduce: true, path }); await wait(1300);
  const bad = await p.evaluate(() => {
    const box = (e) => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
    const cards = [...document.querySelectorAll(".space__fan li")], out = [];
    cards.forEach((c, i) => {
      if (c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1) out.push(`card ${i + 1} overflows`);
      const t = box(c.querySelector("span"));
      if (t.left < 0 || t.right > innerWidth) out.push(`card ${i + 1} leaves the screen`);
      for (const o of cards) { const q = o.getBoundingClientRect(); if (o !== c && t.left < q.right && t.right > q.left && t.top < q.bottom && t.bottom > q.top) out.push(`card ${i + 1} is covered`); }
    });
    for (const e of document.querySelectorAll("#hero-title span, .space__cta .btn")) if (box(e).right > innerWidth || e.getBoundingClientRect().right > innerWidth) out.push(`"${e.textContent}" leaves the screen`);
    return cards.length ? out : ["no cards"];
  });
  say(!bad.length, `still opening ${w}x${h} ${path}: every word readable`, bad.join(", "));
  await p.close();
}
async function firstVisit(w, h) {
  const p = await open(w, h, { fresh: true }); await p.waitForSelector(".cookie-notice"); await wait(3000);
  const hit = await p.evaluate(() => { const a = document.querySelector(".btn--help"), r = a.getBoundingClientRect(); return [r.top + 3, r.bottom - 3].every((y) => a.contains(document.elementFromPoint(r.left + r.width / 2, y))); });
  say(hit, `first visit ${w}x${h}: nothing covers the help button`);
  const lines = await p.evaluate(() => { const top = document.querySelector(".site-header").offsetHeight; return [...document.querySelectorAll("#hero-title span")].every((e) => { const q = e.getBoundingClientRect(); return q.top >= top - 4 && q.height < 1.5 * parseFloat(getComputedStyle(e).fontSize); }); });
  say(lines, `first visit ${w}x${h}: headline is whole, one sentence a line`);
  const over = await p.evaluate(() => document.querySelector("header").scrollWidth - innerWidth);
  say(over <= 0, `first visit ${w}x${h}: header fits`, `${over}px`);
  const f = [await snap(p, `size-${w}x${h}-0`)];
  await p.click(".cookie-notice button"); await to(p, stop(1)); await wait(1800); f.push(await snap(p, `size-${w}x${h}-1`));
  await p.click(".space__room.is-on .btn"); await wait(2000); f.push(await snap(p, `size-${w}x${h}-2`));
  const paper = await p.evaluate(() => getComputedStyle(document.querySelector(".space__panel")).backgroundColor);
  say(/^rgb\(/.test(paper), `${w}x${h}: step panel stands on solid paper`, paper);
  await sheet(f, `proof/sheet-size-${w}x${h}.jpg`, 3, w > h ? 640 : 360); await p.close();
}
async function invite(name, w, h, path, lang) {
  const p = await open(w, h, { path, reduce: true }); await wait(400);
  say(!!(await p.$(".space__arrived")), `${name}: an invited person is greeted`);
  say((await p.$eval("html", (e) => e.lang)) === lang || (await p.$eval("#invite-title", (e) => e.textContent)).startsWith(lang === "es" ? "Trae" : "Bring"), `${name}: opens in ${lang}`);
  const link = () => p.$eval(".invite__send a", (a) => new URL(a.href).searchParams.get("text"));
  const before = await link(); await p.evaluate(() => document.querySelectorAll(".invite input")[2].click()); await wait(100); const after = await link();
  say(before !== after && after === (await p.$eval(".invite__note p", (e) => e.textContent)).replace(/ (?=tengoderechos)/, " https://"), `${name}: the message sent is the message shown`, after.slice(-40));
  await p.evaluate(() => document.querySelector("#invita").scrollIntoView()); await wait(300); await snap(p, `invite-${name}`);
  await quality(p, `${name} invite`);
  await p.goto(url + (lang === "es" ? "/es/invite" : "/invite"), { waitUntil: "load" }); await quality(p, `${name} sign`);
  await p.screenshot({ path: `proof/sign-${name}.jpg`, type: "jpeg", quality: 84, fullPage: true });
  if (w > 600) { await p.pdf({ path: `proof/sign-${name}.pdf`, format: "letter", printBackground: true, preferCSSPageSize: false }); }
  say(!p.problems.length, `${name} invite: clean console`, p.problems.slice(0, 2).join(" | "));
  await p.close();
}
async function shareImage() {
  const r = await fetch(url + "/api/og?locale=es").catch(() => null), size = r ? (await r.arrayBuffer().catch(() => new ArrayBuffer(0))).byteLength : 0;
  say(r?.status === 200 && r.headers.get("content-type") === "image/png" && size > 10_000, "share image is drawn", `${Math.round(size / 1024)} KB`);
}
async function smooth() {
  const p = await open(1512, 900, { dpr: 2 });
  await p.waitForSelector(".space__stage.is-ready", { timeout: 20000 }); await wait(800);
  const r = await p.evaluate(() => new Promise((res) => { const H = document.querySelector(".space").offsetHeight - innerHeight, T = 12000, t0 = performance.now(); let last = t0; const d = []; const f = (t) => { d.push(t - last); last = t; const k = (t - t0) / T; scrollTo({ top: H * Math.min(1, k), behavior: "instant" }); if (k < 1) requestAnimationFrame(f); else { d.sort((a, b) => a - b); res({ n: d.length, p50: d[d.length >> 1], p95: d[Math.floor(d.length * 0.95)], worst: d.at(-1), px: document.querySelector(".space__canvas").width }); } }; requestAnimationFrame(f); }));
  say(r.p95 < 20, "smooth: 95% of frames under 20 ms on this computer", `median ${r.p50.toFixed(1)}  p95 ${r.p95.toFixed(1)}  worst ${r.worst.toFixed(1)}  frames ${r.n}  canvas ${r.px}px wide`);
  say(r.px === 3024, "smooth: that was the full desktop scene", `${r.px}px`);
  await p.close();
}
try {
  if (!arg("shots")) await smooth(); // alone, so nothing else is using the GPU
  await Promise.all([walkThrough("desktop", 1440, 900), walkThrough("phone", 390, 844), ...(arg("shots") ? [] : [shareImage(), invite("desktop-en", 1440, 900, "/?lang=en&i=1", "en"), invite("phone-es", 390, 844, "/es?i=1", "es"), still("desktop", 1440, 900, "/es"), still("phone", 390, 844, "/es"), still("desktop-en", 1440, 900, "/"), firstVisit(390, 844), firstVisit(360, 640), firstVisit(1440, 900), firstVisit(844, 390), firstVisit(768, 1024), firstVisit(1100, 760)])]);
  if (!arg("shots")) await Promise.all([[1600, 1000], [1280, 800], [768, 1024], [430, 932], [390, 844], [320, 640], [844, 390]].flatMap(([w, h]) => [opening(w, h, "/es"), opening(w, h, "/?lang=en")]));
} catch (e) { say(false, "check stopped", e.message); }
await b.close(); server?.kill();
console.log(failed ? `\n${failed} FAILED` : "\nAll passed. Look at proof/sheet-*.jpg and proof/page-*.jpg. Real phones are still untested.");
process.exit(failed ? 1 : 0);
