# Handoff (newest on top)

## 2026-12-30: scroll-through 3D home page + polish
**WHAT** Branch `scroll4d-home` (not merged, not deployed):
- `6b5f3e1` Terms, Privacy and Embed copy: removed claims that aren't true yet (attorney review, fiscal sponsor); disclosed the `td_lang` cookie.
- `629809e` IndexNow paths under `/about`; removed three Permissions-Policy names Chrome doesn't know.
- `d7f4d4a` New home. Scene: `lib/space-scene.ts`; rooms and steps: `lib/space.ts` (read from `lib/content.ts`); page shell: `components/Space.tsx`, `components/space.css`; sections below: `components/HomeView.tsx`. Also header, storage notice, saved-offline pill.

**WHY** Owner asked for a full polish and an interactive three.js scroll-4D home, reusing the scroll4d kit. There are no photos, so the guide steps themselves hang in the rooms.

**VERIFIED** Node 22: `npx tsc --noEmit`, `npx eslint`, `npx next build` exit 0. `npm run check:space` (headless Chrome on a Mac, about 1 minute): 50 passed, 0 failed.

**STATE** Reduced motion, Save-Data and no WebGL get a plain page. UNVERIFIED: real phones, Safari, Firefox, Docker image.
- Build with Node 22. Node 26 breaks Turbopack's `next/font/google`. Use `npx next build` locally: `npm run build` also pings IndexNow when its key is set.
- `next` 16.2.4 has published critical flaws, including one in `next/og`, which the public `/api/og` route uses. `npm audit` offers 16.5.3. Not upgraded. Whether this site can actually be exploited is UNVERIFIED.
- Terms still state things only the owner can confirm: 2-business-day cancellation, 30-day refunds, yearly report, venue, and the donate@/privacy@/hello@ mailboxes.

**NEXT** On this branch: `npm i next@16.5.3 eslint-config-next@16.5.3`, read the release notes, rebuild on Node 22, run `npm run check:space`, check `/api/og`. Then merge to `main` (Coolify deploys it), `curl -sI https://tengoderechos.org/es`, and open it on a phone.

**CONFLICTS** None.
