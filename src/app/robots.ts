import type { MetadataRoute } from "next";
import { SITE, indexable } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!indexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/commande", "/commandes", "/merci"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
