import { imageOg, OG_TAILLE } from "@/lib/og";

export const alt = "Mentions légales · TSARA";
export const size = OG_TAILLE;
export const contentType = "image/png";

export default function Image() {
  return imageOg("Mentions légales");
}
