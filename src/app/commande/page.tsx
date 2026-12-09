import type { Metadata } from "next";
import { ApercuPaiement } from "./ApercuPaiement";

export const metadata: Metadata = { title: "Paiement (aperçu) · TSARA", robots: { index: false } };

export default function Commande() {
  return <ApercuPaiement />;
}
