import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Merci } from "./Merci";
import { getStripe } from "@/lib/stripe";
import { RETRAITS, type Livraison } from "@/lib/product";

export const metadata: Metadata = { title: { absolute: "Merci · TSARA" }, robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ apercu?: string; session_id?: string }> };

// Le mode de retrait vient de la session Stripe payée (metadata posée par /api/checkout) :
// même source que les mails et /commandes.
async function livraisonPayee(id?: string): Promise<Livraison | null> {
  if (!id?.startsWith("cs_") || !process.env.STRIPE_SECRET_KEY) return null;
  await connection(); // rendu à la demande : le SDK Stripe lit l'heure
  try {
    const l = (await getStripe().checkout.sessions.retrieve(id)).metadata?.livraison;
    return l && l in RETRAITS ? (l as Livraison) : null;
  } catch {
    return null;
  }
}

async function Contenu({ searchParams }: Props) {
  const { apercu, session_id } = await searchParams;
  return <Merci apercu={apercu === "1"} livraisonStripe={await livraisonPayee(session_id)} />;
}

export default function Page(props: Props) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-jaune" />}>
      <Contenu {...props} />
    </Suspense>
  );
}
