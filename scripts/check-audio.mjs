// Every recording must exist and say what the page says now, and every page must be complete. Usage: npm run audio:check
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { guides } from "../lib/content.ts";
import { rightsTopics } from "../lib/rights.ts";

const { clips } = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const bad = [];
const used = new Set();
const plain = (t) => t.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
function want(key, lang, i, ...texts) {
  const c = clips[key]?.[lang]?.[i];
  const name = `${lang} ${key} ${i}`;
  if (!c) return bad.push(`${name}: missing`);
  used.add(c.url);
  if (!existsSync(`public${c.url}`) || statSync(`public${c.url}`).size !== c.bytes) bad.push(`${name}: file missing or changed`);
  for (const t of texts) if (t && !plain(c.transcript).includes(plain(t))) bad.push(`${name}: the page now says "${t}"`);
}
for (const l of ["es", "en"]) {
  for (const g of guides) {
    want(`guide:${g.slug}`, l, 0, g.title[l], g.intro[l]);
    g.steps.forEach((s, i) => {
      want(`guide:${g.slug}`, l, i + 1, s.command[l], s.detail[l], s.say?.[l], s.doNot?.[l]);
      if (s.say) want(`say:${g.slug}`, l, i, s.say[l]);
    });
  }
  for (const r of rightsTopics) [`${r.title[l]} ${r.intro[l]}`, ...r.bullets[l]].forEach((t, i) => want(`rights:${r.slug}`, l, i, t));
  want("end", l, 0);
  for (const f of readdirSync(`public/audio/${l}`)) if (!used.has(`/audio/${l}/${f}`)) bad.push(`${l}/${f}: not used by any page`);
}
console.log(bad.join("\n") || "no problems");
console.log(`${used.size} recordings checked, ${bad.length} problems`);
process.exit(bad.length ? 1 : 0);
