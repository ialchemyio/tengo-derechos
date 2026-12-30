// Checks a running copy of the site: every sitemap URL must name itself as canonical, and its English and Spanish
// versions must list each other. Usage: node scripts/check-canonicals.mjs [http://localhost:3000] [--list]
const args = process.argv.slice(2);
const base = (args.find((a) => !a.startsWith("--")) ?? "http://localhost:3000").replace(/\/$/, "");
const same = (u) => (u ? u.replace(/\/$/, "") : u); // Next prints the home page without its trailing slash

const xml = await (await fetch(`${base}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => same(m[1]));
if (!urls.length) throw new Error(`No URLs in ${base}/sitemap.xml`);

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"))?.[1];
const pages = new Map();
for (const url of urls) {
  // The cookie is the visitor's language choice; without it proxy.ts sends "/" to "/es".
  const res = await fetch(base + new URL(url).pathname, { redirect: "manual", headers: { cookie: "td_lang=en" } });
  const links = (await res.text()).match(/<link\b[^>]*>/gi) ?? [];
  pages.set(url, {
    status: res.status,
    canonicals: links.filter((l) => attr(l, "rel") === "canonical").map((l) => same(attr(l, "href"))),
    alternates: Object.fromEntries(
      links.filter((l) => attr(l, "hreflang")).map((l) => [attr(l, "hreflang"), same(attr(l, "href"))])
    ),
  });
}

let bad = 0;
for (const [url, { status, canonicals, alternates }] of pages) {
  const { origin, pathname } = new URL(url);
  const spanish = /^\/es(\/|$)/.test(pathname);
  const en = same(origin + (spanish ? pathname.slice(3) : pathname));
  const es = same(origin + (spanish ? pathname : `/es${pathname}`));
  const problems = [];
  if (status !== 200) problems.push(`status ${status}`);
  if (canonicals.length !== 1 || canonicals[0] !== url) problems.push(`canonical ${canonicals.join(", ") || "missing"}`);
  for (const [lang, want] of [["en", en], ["es", es], ["x-default", es]]) {
    if (alternates[lang] !== want) problems.push(`${lang} ${alternates[lang] ?? "missing"}`);
  }
  const other = pages.get(spanish ? en : es);
  if (!other) problems.push("other language not in sitemap");
  else if (other.alternates[spanish ? "es" : "en"] !== url) problems.push("other language does not link back");
  if (problems.length) bad++;
  if (problems.length || args.includes("--list")) console.log(`${problems.length ? "FAIL" : "ok  "} ${url}  ${problems.join("; ")}`);
}
console.log(`${urls.length - bad} of ${urls.length} sitemap URLs correct`);
process.exit(bad ? 1 : 0);
