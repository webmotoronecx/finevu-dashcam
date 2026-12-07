import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site.config";
import { MVP_ROUTES, SITE_URL } from "@/lib/seo";

// Generates /sitemap.xml: the MVP pages only, never a Coming Soon page.
//
// The comingSoon filter is a guard, not the list: all eight MVP routes are ungated
// today, but if one is ever gated again it drops out of the sitemap instead of
// advertising a placeholder to Google. Non-MVP routes stay out even when staging
// ungates them.
//
// /robots.txt only points crawlers here once SITE_INDEXABLE=true (app/robots.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  return MVP_ROUTES.filter((path) => !siteConfig.comingSoon.includes(path)).map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.8,
  }));
}
