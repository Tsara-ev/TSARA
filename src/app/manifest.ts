import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TSARA · La fête comme on l'entend",
    short_name: "TSARA",
    description: "Les soirées TSARA à Rennes et le t-shirt solidaire TSARA X CLA.",
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0b0b",
    theme_color: "#e8191f",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
