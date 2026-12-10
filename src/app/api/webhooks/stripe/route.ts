import { getStripe } from "@/lib/stripe";

// Stripe appelle cette route après un paiement. La signature prouve que l'appel vient bien de Stripe.
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return new Response("Signature manquante", { status: 400 });

  let event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Signature invalide", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    // shortcut: on journalise seulement. Stock / e-mail / Supabase à brancher quand le process de livraison sera décidé.
    console.log("Commande payée", session.id, session.metadata?.tailles, session.metadata?.livraison, session.amount_total);
  }

  return new Response(null, { status: 200 });
}
