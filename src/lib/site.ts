import type { Metadata } from "next";

// Config centrale du site : l'URL vient de NEXT_PUBLIC_SITE_URL (production : https://tsaraevents.com).
export const SITE = {
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://tsaraevents.com").replace(/\/$/, ""),
  nom: "TSARA",
  slogan: "La fête comme on l'entend",
  langue: "fr",
  locale: "fr_FR",
  email: "contact@tsaraevents.com",
  reseaux: ["https://www.instagram.com/tsara.events/", "https://www.tiktok.com/@tsara.events", "https://linktr.ee/Tsara.events"],
};

// Les déploiements de preview Vercel ne doivent jamais être indexés.
export const indexable = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;

// Métadonnées d'une page : titre « Titre · TSARA », description, canonical et aperçus de partage.
export function metaPage({ titre, description, chemin, prive = false }: { titre?: string; description: string; chemin: string; prive?: boolean }): Metadata {
  const titreComplet = titre ? `${titre} · ${SITE.nom}` : `${SITE.nom} · ${SITE.slogan}`;
  return {
    title: { absolute: titreComplet },
    description,
    alternates: { canonical: chemin },
    openGraph: { title: titreComplet, description, url: chemin, siteName: SITE.nom, locale: SITE.locale, type: "website" },
    twitter: { card: "summary_large_image", title: titreComplet, description },
    ...(prive ? { robots: { index: false, follow: false } } : {}),
  };
}
