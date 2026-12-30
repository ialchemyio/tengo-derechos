# Security policy

## Reporting a vulnerability

There is no private address for reports yet. It will be listed here as soon as it works.

Please do **not** open a public GitHub issue for vulnerabilities.

## What's in scope

- Anything served on `tengoderechos.org` and `*.tengoderechos.org`.
- The `/api/donations/checkout`, `/api/donations/webhook`, `/api/og`,
  `/api/qr`, `/api/connections/*` routes.
- The admin consoles at `/admin/resources` and `/admin/reviews`.
- The service worker at `/sw.js` and the offline cache behavior.

## What's out of scope

- Third-party domains (Stripe, Supabase, Resend, ElevenLabs).
- Spam / abuse via the public submission form (already moderated).
- Best-practice nits without a concrete attack scenario.

## Bounty

We do not yet run a paid bug-bounty program. We do publicly credit
reporters (with consent) on `/about/security` once a fix has shipped.

## Machine-readable contact

A `security.txt` (RFC 9116) will be published once there is a working address.
