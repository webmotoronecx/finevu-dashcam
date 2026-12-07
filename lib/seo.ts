import type { Metadata } from "next";

/**
 * The site's public address, used for canonical URLs, the sitemap and robots.txt.
 *
 * It is the www host on purpose: the apex finevuaustralia.com.au answers with a 308 to
 * www.finevuaustralia.com.au (checked 2026-12-08), so www is the address Google ends up
 * on. A canonical or sitemap URL that redirects is a mixed signal.
 *
 * Deliberately NOT derived from the request or VERCEL_URL: every deployment, staging
 * included, must name the production site as canonical, so a copy that leaks into search
 * points Google back to the real one instead of competing with it.
 */
export const SITE_URL = "https://www.finevuaustralia.com.au";

/** The eight MVP routes (see CLAUDE.md "MVP scope"), the only pages the sitemap lists. */
export const MVP_ROUTES = [
  "/",
  "/gx4k",
  "/gx35",
  "/installation",
  "/warranty",
  "/terms-of-service",
  "/support",
  "/about",
] as const;

/**
 * Per-page title, description and canonical URL.
 *
 * `title` is the page's own part only; the root layout's template appends
 * " | FineVu Australia". Keep titles to roughly 60 characters including that suffix, and
 * descriptions under about 155, or Google truncates them.
 *
 * Every claim in a title or description must be sourced (docs/content-sources/*.txt):
 * these strings are what a customer reads in search results, so they get the same
 * content-accuracy scrutiny as the page itself.
 */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
  };
}
