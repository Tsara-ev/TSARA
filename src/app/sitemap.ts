import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Dates de dernière mise à jour réelles des pages publiques (à tenir à jour quand une page change).
const PAGES: [string, string, number][] = [
  ["/", "2026-12-13", 1],
  ["/charte", "2026-12-11", 0.6],
  ["/mentions-legales", "2026-12-13", 0.2],
  ["/confidentialite", "2026-12-13", 0.2],
  ["/cgv", "2026-12-13", 0.2],
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(([chemin, date, priority]) => ({ url: `${SITE.url}${chemin}`, lastModified: new Date(date), priority }));
}
