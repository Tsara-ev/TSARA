import "server-only";
import type Stripe from "stripe";
import { RETRAITS, retrait, type Livraison } from "./product";

// Une commande lisible, tirée d'une session Stripe Checkout payée.
export type Commande = {
  id: string;
  date: Date;
  nom: string;
  email: string;
  tel: string;
  tailles: { taille: string; qte: number }[];
  total: number;
  montant: string;
  livraison: Livraison | null;
  retrait: string;
  paiement: string | null;
};

export function lireCommande(s: Stripe.Checkout.Session): Commande {
  const tailles = (s.metadata?.tailles ?? "")
    .split(",")
    .filter(Boolean)
    .map((p) => {
      const [taille, q] = p.split("x");
      return { taille, qte: Number(q) || 0 };
    });
  const livraison = s.metadata?.livraison && s.metadata.livraison in RETRAITS ? (s.metadata.livraison as Livraison) : null;
  return {
    id: s.id,
    date: new Date(s.created * 1000),
    nom: s.customer_details?.name ?? "",
    email: s.customer_details?.email ?? "",
    tel: s.customer_details?.phone ?? "",
    tailles,
    total: tailles.reduce((a, t) => a + t.qte, 0),
    montant: ((s.amount_total ?? 0) / 100).toLocaleString("fr-FR", { style: "currency", currency: (s.currency ?? "eur").toUpperCase() }),
    livraison,
    retrait: livraison ? retrait(livraison).titre : "Non précisé",
    paiement: typeof s.payment_intent === "string" ? s.payment_intent : (s.payment_intent?.id ?? null),
  };
}

export const resumeTailles = (c: Commande) => c.tailles.map((t) => `${t.qte} × ${t.taille}`).join(", ");
