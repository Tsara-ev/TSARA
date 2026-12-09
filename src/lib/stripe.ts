import "server-only";
import Stripe from "stripe";

let client: Stripe | undefined;

// Créé à la première requête : le build passe même sans clés configurées.
export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY manquante (voir .env.example)");
  return (client ??= new Stripe(key));
}
