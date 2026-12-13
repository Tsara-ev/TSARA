import { imageOg, OG_TAILLE } from "@/lib/og";

export const alt = "TSARA · La fête comme on l'entend";
export const size = OG_TAILLE;
export const contentType = "image/png";

export default function Image() {
  return imageOg("Le t-shirt TSARA X CLA");
}
