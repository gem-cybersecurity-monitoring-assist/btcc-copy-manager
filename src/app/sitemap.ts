import type { MetadataRoute } from "next";
import { deskSitemapEntries } from "../../lib/desk-seo.ts";

// Public Desk routes only — admin/API routes are never listed.
export default function sitemap(): MetadataRoute.Sitemap {
  return deskSitemapEntries();
}
