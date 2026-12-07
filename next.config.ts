import type { NextConfig } from "next";
import { siteRedirects } from "./config/redirects";

/*
 * Browser security headers, on every response. Added 2026-12-08 (launch checklist item 4).
 * HSTS is not here because Vercel already sends it (max-age=63072000; includeSubDomains;
 * preload).
 *
 * The Content-Security-Policy is split in two on purpose:
 *
 * - ENFORCED: only directives that cannot break a third-party integration. No other site
 *   may frame ours (clickjacking), no plugins, no <base> hijack, and forms may only post to
 *   us. (Forcing HTTPS is HSTS's job.)
 *
 * - REPORT-ONLY: the full allowlist of where scripts, frames and requests may go. It
 *   blocks nothing; violations show in the browser console. Promote it to the enforced
 *   header only after one pass through every third party on staging with the console
 *   open: Stripe embedded checkout incl. a 3-D Secure card (4000 0027 6000 3184), the
 *   Turnstile check on each form, Google address autocomplete, a warranty-claim upload
 *   to R2, and a firmware download. Enforcing an incomplete list would silently break
 *   checkout, which is worse than not having it.
 *
 * Keep the allowlist in step with any new third party.
 */
const CSP_ENFORCED = [
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // No upgrade-insecure-requests: it would rewrite http://localhost assets to https and
  // break local dev, and HSTS already forces HTTPS on every real host.
].join("; ");

const CSP_REPORT_ONLY = [
  "default-src 'self'",
  // 'unsafe-inline': Next injects inline bootstrap scripts; removing it needs nonces.
  "script-src 'self' 'unsafe-inline' https://js.stripe.com https://challenges.cloudflare.com https://maps.googleapis.com https://maps.gstatic.com https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self' blob:",
  "connect-src 'self' https://api.stripe.com https://m.stripe.network https://q.stripe.com https://challenges.cloudflare.com https://maps.googleapis.com https://places.googleapis.com https://*.r2.cloudflarestorage.com",
  "frame-src https://js.stripe.com https://hooks.stripe.com https://checkout.stripe.com https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: CSP_ENFORCED },
  { key: "Content-Security-Policy-Report-Only", value: CSP_REPORT_ONLY },
  // Older browsers ignore frame-ancestors; this covers them.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site uses none of these. `payment` is deliberately NOT listed: Stripe's embedded
  // checkout needs it for Apple Pay / Google Pay inside its iframe, and a wrong origin
  // list here would quietly remove those buttons.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Import *.svg as React components (SVGR). Renders <IconCheck className=... />.
  turbopack: {
    rules: {
      "*.svg": {
        loaders: [
          {
            loader: "@svgr/webpack",
            options: {
              // Drop the hardcoded width/height so the icon is sized purely by CSS...
              dimensions: false,
              // ...and keep viewBox, which SVGO strips by default. Without it the SVG
              // cannot scale: CSS resizes the canvas while the artwork stays at its
              // native size, so anything past the new box is clipped.
              svgoConfig: {
                plugins: [
                  { name: "preset-default", params: { overrides: { removeViewBox: false } } },
                ],
              },
            },
          },
        ],
        as: "*.js",
      },
    },
  },
  // URL aliases and common mistypes → the real page. Edit the list in config/redirects.ts.
  async redirects() {
    return siteRedirects;
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Search-engine visibility is OFF unless SITE_INDEXABLE === "true" (fail-safe: a
      // missing var keeps the site hidden). This header is the authoritative signal — it
      // covers every response, not just HTML, so images/PDFs/API routes are excluded from
      // search too. Keep it in sync with the `robots` metadata in app/layout.tsx.
      ...(process.env.SITE_INDEXABLE === "true"
        ? []
        : [
            {
              source: "/:path*",
              headers: [
                { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" },
              ],
            },
          ]),
    ];
  },
};

export default nextConfig;
