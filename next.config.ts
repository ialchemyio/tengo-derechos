import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produce a self-contained .next/standalone server bundle so the Docker
  // image only needs node + the standalone tree + public/. Cuts the
  // production image from ~700MB to ~150MB.
  output: "standalone",

  // Static-asset emission: keep the default but make sure public/audio/*
  // is included verbatim (the Phase 8 manifest references files there).
  // Next 16 + standalone copies public/ when COPY in Dockerfile picks it up.

  // Allow embed cards to be iframed; middleware.ts handles per-route CSP.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // HSTS at the Next layer too (belt-and-suspenders with proxy.ts)
          // so static assets and edge routes that skip middleware still tell
          // browsers to lock this origin to HTTPS for 2 years.
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          // Permissions-Policy: explicitly deny every powerful feature we
          // never use, so future third-party scripts/iframes can't ask the
          // browser for camera, microphone, geolocation, USB, etc. on
          // behalf of our origin. `self` reserved for two features we
          // legitimately may need someday (fullscreen for the embed cards;
          // web-share for the WhatsApp button; payment for Stripe).
          {
            key: "Permissions-Policy",
            value:
              "accelerometer=(), autoplay=(self), camera=(), display-capture=(), encrypted-media=(), fullscreen=(self), gamepad=(), geolocation=(), gyroscope=(), hid=(), idle-detection=(), local-fonts=(), magnetometer=(), microphone=(), midi=(), otp-credentials=(), payment=(self), picture-in-picture=(), publickey-credentials-get=(), screen-wake-lock=(), serial=(), storage-access=(), usb=(), web-share=(self), xr-spatial-tracking=()",
          },
        ],
      },
      {
        // iPhones only play audio from a server that can send part of a file. The host's proxy compresses every
        // response and drops its length, which breaks that; it leaves alone a response that names its encoding.
        // File names carry a hash of the words, so they can be kept for good. Checked by scripts/check-player.mjs.
        source: "/audio/:path*",
        headers: [
          { key: "Content-Encoding", value: "identity" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        // Ensure SW gets correct cache + scope headers
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
