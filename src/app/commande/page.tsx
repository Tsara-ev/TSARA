import type { Metadata } from "next";
import { ApercuPaiement } from "./ApercuPaiement";

export const metadata: Metadata = { title: { absolute: "Paiement (aperçu) · TSARA" }, robots: { index: false, follow: false } };

export default function Commande() {
  return <ApercuPaiement />;
}
