# Handoff (newest on top)

## 2026-12-30 (voices, share links): the guides are read aloud; every page has its own share preview
**STATE** Pushed to `main` on the owner's yes. To undo, go back to `dce783b`.

**WHAT**
- Share previews: `pageMetadata` in `lib/seo.ts` gives every page its own title, description, link and picture. `scripts/check-canonicals.mjs` now checks them too.
- Audio: 142 recordings (19 minutes, 6.9 MB, loaded only when played) of all 4 guides and 5 rights topics, es and en, plus each "what you may say" phrase. "Escuchar todo" (`components/ReadAloud.tsx`) reads the page, outlines the current step, never starts by itself, and only one sound plays at a time (`lib/player.ts`). The walk and the share pages play whole steps.
- The macOS voices, `generate-audio.mjs` and its hand-copied phrase list are gone. Pages that describe the audio say it is an AI voice no attorney has heard.

**WHY** Pages shared on WhatsApp showed the home page's title and link. The owner wanted a more comforting voice for every guide.

**VOICES** Designed in VoiceStudio (OmniVoice), not copies of a person: `scripts/voices/es.wav`, `en.wav`. The owner's reel-voices were not used because the site offers its audio under CC BY-SA and those come from Higgsfield presets.

**WHEN THE WORDS CHANGE** `npm run audio:check` fails. Open VoiceStudio, run `npm run audio` (about 25 s a clip, only changed clips), then delete the unused files the check lists.

**VERIFIED** Speech recognition heard all 142 word for word. `scripts/check-player.mjs`: 18 pages, phone and desktop, all pass. `check-space.mjs` all pass, sitemap 90 of 90, tsc and eslint clean. UNVERIFIED: how the voices feel to a native listener, real phones, Safari, WhatsApp's real preview.

**TRAPS** The voice sometimes repeats a phrase or adds a word; a 95% match let ten such clips through, so the match is exact. Two recorders at once slow each other to a crawl.

**OPEN** Audio needs a connection (the text works offline). `NEXT_PUBLIC_PWA_AUDIO=1` would save it but is untested on iPhones.

**NEXT** Have a native Spanish speaker listen to the four guides.

**CONFLICTS** None.

## 2026-12-30 (still opening): every word on the first screen is readable
**WHAT** Branch `still-cards`. The still cards (shown while the 3D loads, and always without 3D) are now steps 2, 3 and 4 side by side below the "Esta es tu casa" sign, where the 3D ring stands (`components/space.css`, `components/Space.tsx`). The phone headline is sized to its longest line, and the opening carries `lang={locale}`. The 3D scene is unchanged.

**WHY** Five overlapping cards hid up to 45% of a card's words on desktop and 95% on phones. In English, the headline and the help button ran off the right edge on every phone width from 320 to 430 px.

**VERIFIED** New check in `scripts/check-space.mjs` ("still opening", 7 sizes, both languages): 14 of 14 fail on the old live site, 14 of 14 pass here. Rest of the suite passes; tsc and eslint clean. The smoothness check passed once (p95 16.8 ms), then failed at 33.4 ms with the computer under load; the live site measured the same at that moment. UNVERIFIED: real phones, Safari, Firefox.

**FOUND, NOT FIXED** `/` (English) is sent with `<html lang="es">`, so screen readers use a Spanish voice for the rest of that page.

**STATE** Merged to `main` and pushed on the owner's yes. To undo, go back to `d959f51`.

**NEXT** Set the right page language on `/` and the other English pages, then look at the opening on a real phone.

## 2026-12-30: every page is its own canonical
**WHAT** Live since 2026-12-30 (`fe57804`); on the live site 90 of 90 sitemap URLs are correct. `languageAlternates(path)` in `lib/seo.ts` gives a page its canonical and its en/es/x-default links; `pageMetadata` uses it too. Every sitemap page now sets its own. The root layout no longer sets a canonical, so a page that forgets has none instead of the home page's. New check: `scripts/check-canonicals.mjs`.

**WHY** Pages inherited `canonical: "/"` from the root layout, telling Google they were copies of the home page.

**VERIFIED** Node 22 build, tsc, eslint. The check, run on the built site: 90 of 90 sitemap URLs correct, invite pages included (live site before: 3 of 88). Repeat after a deploy with `node scripts/check-canonicals.mjs https://tengoderechos.org`.

**OPEN**
- `/resources/submit` and `/es/resources/submit` are in the sitemap but marked noindex. Pick one.
- `/` redirects to `/es` unless the visitor has the English cookie or `?lang=en`, so search engines can't reach the English home page at its canonical URL.

**NEXT** Give each page its own title and link in share previews. TRAP: for about a minute after a push, old and new versions both answer and a request can time out (504); wait before judging a live check.

**CONFLICTS** None.

## 2026-12-30 (plaza): a square around the house, and a way to invite people
**STATE** Merged to `main` and pushed on the owner's yes. To undo, go back to `21bc8c3`.

**WHAT** The home page walk now starts in a plaza: mission-style front, church next door, fountain, trees, paper banners (`lib/space-plaza.ts`). The patrol car and hospital bed were rebuilt, with bedside flowers and a teddy bear (`lib/space-props.ts`). "Trae a alguien contigo" on the home page sends an invitation by WhatsApp, text or copy (`components/Invite.tsx`); `/es/invite` and `/invite` are a printable bilingual sign with a QR code. `?i=1` greets an invited person. `/?lang=en` opens English without being sent to Spanish. New link-preview pictures. Every look keyword is judged in `LOOK_KEYWORDS.md`.

**WHY** Owner asked for an extreme polish, a plaza or church-next-door feeling, and a way for people to invite others; then for a better patrol car and bed, flowers and a bear.

**VERIFIED** `node scripts/check-space.mjs --url=http://localhost:3420`: 80 of 80, 95% of frames within 16.7 ms on an M4 Mac, first load 0.78 MB desktop and 0.95 MB phone. Guide pages all pass. tsc and eslint clean. Sign prints on one page (Letter and A4). UNVERIFIED: real phones, Safari, Firefox, WhatsApp's real preview, the text-message link.

**TRAP** Headless Chrome reports an 800x600 screen, so earlier "desktop" checks got the phone version of the scene. The check now sets a real screen size and fails if the full scene isn't used.

**FOUND** (fixed by the entry above) About 55 live pages (e.g. `/es/prepare`) name the home page as their canonical URL, which tells Google not to list them separately.

**NEXT** Open the live site on a real phone and send one real WhatsApp invitation.

**CONFLICTS** None.

## 2026-12-30 (last of the day): saved guides refresh on every deploy
**WHAT** `app/sw.js/route.ts`: the offline cache version now falls back to the build time when `NEXT_PUBLIC_BUILD_ID` is missing or "local" (the Dockerfile default, which is what production was using). The guide pages below are live too (`5ea95cc`).

**WHY** Guides are served from the visitor's saved copy first. With a version that never changed, a corrected guide might never reach returning visitors.

**VERIFIED** Two builds with the id set to "local" gave two different versions; tsc, eslint, 63 home checks.

**OPEN (owner)** Cloudflare injects its Web Analytics script (`static.cloudflareinsights.com`) into live pages, while the cookie notice, Privacy, Terms and Press pages say there is no analytics. Turn it off in the Cloudflare dashboard, then confirm the script is gone using a browser user agent (plain curl doesn't show it).

**CONFLICTS** None.

## 2026-12-30 (later still): guide pages match the home page
**WHAT** On branch `guide-images`. The four emergency guides open with the same picture and wall color as the tile that leads to them; `/emergency` uses the same four tiles as the home page. Shared pieces: `components/GuideTiles.tsx`, `components/Photo.tsx`, `components/photos.css`. `ScenarioCard` removed (nothing used it any more). The AI-picture note is on all of these pages. Version 0.1.1, so returning visitors' offline copy refreshes even on a same-day deploy.

**WHY** Owner asked for the guide pages to get the home page's pictures. The same picture is reused on purpose: it tells people they landed in the right place. No new images were made.

**FIXED ON THE WAY** Quick Exit covered part of the language button on phones. The "1. Stay calm" pill is gone: it competed with the real step 1 (e.g. "call 911"). "Show text" under the audio was too faint; the page top is now inside `<main>`.

**VERIFIED** tsc, eslint, build; the 63 home checks; 30 guide-page loads (10 pages at 1440, 390 and 320 px): no accessibility findings, console errors or sideways scroll. UNVERIFIED: real phones, Safari, Firefox.

**TRAP** Keep `loading="lazy"` in `Photo`: an eager image is fetched early by every page that links to it, and fails the home check.

**NEXT** Look at a guide on a real phone. Every guide still says "No verificado": a real attorney review is the biggest gap.

**CONFLICTS** None.

## 2026-12-30: photographs on the home page
**WHAT** Five AI-made pictures in `public/photos/` (two widths each, WebP), placed by `Photo` in `components/HomeView.tsx`: one per guide tile and one on the family plan box. Styles in `components/space.css` (`.rooms img`, `.plan img`). Tile icons removed. A line above the footer says the pictures are AI illustrations and show no real people. The lawyer page fix (`88461d5`) is also live.

**WHY** Owner asked for images to bring the site to life. People appear only from behind or as hands, so no invented face stands in for a real family.

**HOW** Nano Banana Pro on the Higgsfield website with Unlimited on, one at a time; 0 credits spent. The connector and CLI charge credits instead.

**NEXT** Look at the tiles on a real phone.

**CONFLICTS** None.

## 2026-12-30 (last): mailbox addresses taken off the site
**WHAT** Removed every @tengoderechos.org address, the reply times that depended on them, and `public/.well-known/security.txt`. Pages now say a contact address is coming. Monthly gifts are closed in the form and in `/api/donations/checkout` by `MONTHLY_OPEN` in `lib/donations.ts`.

**WHY** The mailboxes don't exist yet. Owner chose to take the addresses off for now, and confirmed the other Terms promises: 2-business-day cancellation, 30-day refunds, yearly report, LA County venue.

**STATE** Live checkout answers 503 (no Stripe key), so no donations can be made.

**NEXT** Before adding `STRIPE_SECRET_KEY`: set up mail (nameservers are Cloudflare, but the MX records still point at Namecheap forwarding), send a test, put the address back in Terms (cancel, refund, contact), Privacy, Security, Accessibility, Methodology, Press, Audio, Team, `lib/seo.ts` and `security.txt`. `git show` of this commit has the old text. Only then set `MONTHLY_OPEN = true`.

**ALSO** Team page: founder section hidden (it was placeholder text) at the owner's request, and the intro no longer says the team and board are named. Restore from `git show` once there is a real bio.

**CONFLICTS** None.

## 2026-12-30 (later): launch, Next.js 16.5.3, new typeface, cinematic pass
**WHAT**
- `55270ee` Next.js 16.5.3 and patched dependencies. This and the 3D home below were merged to `main` and are live.
- Branch `cinematic-polish`, merged to `main` after this note:
  - Type: Archivo (variable, with its width axis) replaces Newsreader and Inter. Headings are the condensed heavy cut. Set in `app/layout.tsx`, `app/globals.css`, `components/space.css`, and by name in the canvas text in `lib/space-scene.ts`.
  - Scene (`lib/space-scene.ts`, all in shaders): dawn clouds, air that glows toward the sun, shadow edges that soften with distance, dark room corners, bounced light and wall colour on the floor, plaster relief, reflections on car/glass/metal, highlight roll-off, a 3-second sunrise on load, a lens that opens in doorways.
  - Page: room names as large titles over the picture, chapter bar, header that blends into the scene (`html[data-past]` switches it back), larger headings below.
  - Share image (`app/api/og/route.tsx`) redrawn. Its font is `public/fonts/archivo-narrow-latin-700-normal.woff` (OFL, licence beside it) because next/og cannot read woff2 or variable fonts.

**WHY** Owner asked for new fonts, a more cinematic home and a pass with the `ialchemyio/polish-skill` method.

**VERIFIED** Node 22: `tsc`, `eslint`, `next build` exit 0; `node scripts/check-space.mjs` 63 passed, 0 failed, 95% of frames under 17 ms on a Mac; `npm audit --omit=dev` 0 vulnerabilities; routes compared with the live site.

**STATE** UNVERIFIED: real phones, Safari, Firefox, Docker image. Dev-only dependencies still have npm advisories. Rollback: `55270ee` (before this look), `8b3b862` (before the 3D home).

**NEXT** Open the site on a real iPhone and a cheap Android and walk the whole house.

**CONFLICTS** None.

## 2026-12-30: scroll-through 3D home page + polish
**WHAT** Branch `scroll4d-home` (since merged and live):
- `6b5f3e1` Terms, Privacy and Embed copy: removed claims that aren't true yet (attorney review, fiscal sponsor); disclosed the `td_lang` cookie.
- `629809e` IndexNow paths under `/about`; removed three Permissions-Policy names Chrome doesn't know.
- `d7f4d4a` New home. Scene: `lib/space-scene.ts`; rooms and steps: `lib/space.ts` (read from `lib/content.ts`); page shell: `components/Space.tsx`, `components/space.css`; sections below: `components/HomeView.tsx`. Also header, storage notice, saved-offline pill.

**WHY** Owner asked for a full polish and an interactive three.js scroll-4D home, reusing the scroll4d kit. There are no photos, so the guide steps themselves hang in the rooms.

**VERIFIED** Node 22: `npx tsc --noEmit`, `npx eslint`, `npx next build` exit 0. `npm run check:space` (headless Chrome on a Mac, about 1 minute): 50 passed, 0 failed.

**STATE** Reduced motion, Save-Data and no WebGL get a plain page. UNVERIFIED: real phones, Safari, Firefox, Docker image.
- Build with Node 22. Node 26 breaks Turbopack's `next/font/google`. Use `npx next build` locally: `npm run build` also pings IndexNow when its key is set.
- `next` 16.2.4 has published critical flaws, including one in `next/og`, which the public `/api/og` route uses. `npm audit` offers 16.5.3. Upgraded later the same day, see above. Whether this site can actually be exploited is UNVERIFIED.
- Terms still state things only the owner can confirm: 2-business-day cancellation, 30-day refunds, yearly report, venue, and the donate@/privacy@/hello@ mailboxes.

**NEXT** On this branch: `npm i next@16.5.3 eslint-config-next@16.5.3`, read the release notes, rebuild on Node 22, run `npm run check:space`, check `/api/og`. Then merge to `main` (Coolify deploys it), `curl -sI https://tengoderechos.org/es`, and open it on a phone.

**CONFLICTS** None.
