// Drives the read-aloud player in real Chrome on every guide and rights page. Usage: node scripts/check-player.mjs [url] [--shots=dir]
import { mkdirSync, readFileSync } from "node:fs";
import puppeteer from "puppeteer-core";

const args = process.argv.slice(2);
const base = args.find((a) => !a.startsWith("--")) ?? "http://localhost:3000";
const shots = args.find((a) => a.startsWith("--shots="))?.slice(8);
if (shots) mkdirSync(shots, { recursive: true });
const PAGES = ["emergency/ice-at-door", "emergency/police-stop", "emergency/border-patrol", "emergency/medical", "rights/police", "rights/immigration", "rights/workplace", "rights/housing", "rights/medical"];

let bad = 0;

// iPhones ask for the first two bytes before playing and give up on a server that sends the whole file instead
const { clips } = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const part = await fetch(base + clips.end.es[0].url, { headers: { range: "bytes=0-1", "accept-encoding": "identity" } });
const size = (await part.arrayBuffer()).byteLength;
if (part.status !== 206 || size !== 2) { bad++; console.log(`FAIL server ignores part-of-file requests (${part.status}, ${size} bytes): iPhones will not play the audio`); }

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
  args: ["--mute-audio"],
});

async function check(path, wide) {
  const page = await browser.newPage();
  await page.setViewport(wide ? { width: 1280, height: 850 } : { width: 390, height: 844, isMobile: true, hasTouch: true });
  const errors = [];
  const audio = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => r.url().includes("/audio/") && audio.push(r.url()));
  // every sound the page makes goes through play(); keep the elements so their state can be read
  await page.evaluateOnNewDocument(() => {
    window.__sounds = new Set();
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { window.__sounds.add(this); return play.call(this); };
  });
  const problems = [];
  const must = (ok, what) => ok || problems.push(what);
  const sounding = () => page.evaluate(() => [...window.__sounds].filter((a) => !a.paused).length);
  const reading = () => page.evaluate(() => [...document.querySelectorAll("[data-reading]")].map((e) => e.id).join());
  const label = () => page.$eval(".aloud__bar span", (e) => e.textContent).catch(() => null);
  const until = (f, arg) => page.waitForFunction(f, { timeout: 8000 }, arg).then(() => true, () => false);
  const press = (n) => page.evaluate((i) => document.querySelectorAll(".aloud__bar button")[i].click(), n);
  try {
    await page.goto(base + path, { waitUntil: "load" });
    await new Promise((r) => setTimeout(r, 500));
    must((await sounding()) === 0 && audio.length === 0, "sound or audio download before anyone pressed play");
    if (!(await page.$(".aloud__start"))) throw new Error("no read-aloud button");
    await page.click(".aloud__start");
    must(await until(() => [...window.__sounds].some((a) => a.currentTime > 0.2)), "does not play");
    must((await reading()) === "", "marks a step during the introduction");
    await press(2);
    must(await until(() => /-1$/.test(document.querySelector("[data-reading]")?.id)), "step 1 is not marked");
    must(/ 1 /.test(await label()), `label says ${await label()}`);
    await new Promise((r) => setTimeout(r, 900));
    if (shots) await page.screenshot({ path: `${shots}/${path.slice(1).replaceAll("/", "-")}-${wide ? "wide" : "phone"}.png` });
    must(await page.evaluate(() => {
      const r = document.querySelector("[data-reading]").getBoundingClientRect();
      return r.top < innerHeight && r.bottom > 0 && document.documentElement.scrollWidth <= innerWidth;
    }), "marked step off screen, or page scrolls sideways");
    // the end of one recording starts the next
    await page.evaluate(() => { const a = [...window.__sounds].find((s) => !s.paused); a.currentTime = a.duration - 0.2; });
    must(await until(() => /-2$/.test(document.querySelector("[data-reading]")?.id)), "does not go on to step 2");
    await press(1);
    must(await until(() => [...window.__sounds].every((a) => a.paused)), "pause does not pause");
    await press(1);
    must(await until(() => [...window.__sounds].some((a) => !a.paused)), "does not resume");
    if (path.includes("emergency")) {
      const had = await page.evaluate(() => { const b = document.querySelector("[id^=paso-] button[aria-pressed]"); b?.click(); return !!b; });
      must(had, "no button on the phrases");
      await new Promise((r) => setTimeout(r, 500));
      must((await sounding()) === 1, "two recordings at once");
      await press(1);
      await new Promise((r) => setTimeout(r, 300));
      must((await sounding()) === 1, "two recordings at once after resuming");
    }
    await press(3);
    must(await until(() => !document.querySelector(".aloud__bar") && [...window.__sounds].every((a) => a.paused)), "close does not stop it");
    must((await reading()) === "", "a step stays marked after closing");
    if (errors.length) problems.push(`errors: ${errors.join("; ")}`);
  } catch (e) {
    problems.push(e.message);
  }
  if (problems.length) bad++;
  console.log(`${problems.length ? "FAIL" : "ok  "} ${wide ? "wide " : "phone"} ${path}  ${problems.join("; ")}`);
  await page.close();
}

const jobs = PAGES.flatMap((p) => [`/es/${p}`, `/${p}`]).flatMap((p) => [[p, false], [p, true]]);
await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = jobs.shift()); ) await check(...j); }));
await browser.close();
console.log(bad ? `${bad} FAILED` : "ALL PASS");
process.exit(bad ? 1 : 0);
