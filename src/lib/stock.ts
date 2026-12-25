import "server-only";
import type Stripe from "stripe";
import { cacheLife } from "next/cache";
import { getStripe } from "./stripe";
import { INITIAL_STOCK, SIZES, VENTES_HORS_SITE, type Size } from "./product";

// Le stock vivant se calcule à partir de Stripe, sans base de données :
// stock = stock initial − ventes hors site − t-shirts payés (hors remboursés) − t-shirts réservés (paiement en cours, 30 min max).
// Chaque compte Stripe (test ou réel) a donc son propre stock, qui part de INITIAL_STOCK.

export const RESERVATION_MIN = 30; // durée de vie d'une session de paiement Stripe (minimum autorisé)

function lireTailles(meta: Record<string, string> | null | undefined, total: Record<Size, number>) {
  // metadata.tailles = "Mx1,Lx2" (posé par /api/checkout)
  for (const part of (meta?.tailles ?? "").split(",")) {
    const [size, qty] = part.split("x");
    if (SIZES.includes(size as Size)) total[size as Size] += Number(qty) || 0;
  }
}

let cache: { t: number; stock: Record<Size, number> } | null = null;

export async function getStock({ frais = false } = {}): Promise<Record<Size, number>> {
  if (!process.env.STRIPE_SECRET_KEY) return { ...INITIAL_STOCK };
  if (!frais && cache && Date.now() - cache.t < 10_000) return cache.stock;

  const stripe = getStripe();
  const pris = Object.fromEntries(SIZES.map((s) => [s, 0])) as Record<Size, number>;
  for (const v of VENTES_HORS_SITE) pris[v.taille] += v.qte;

  for await (const s of stripe.checkout.sessions.list({ status: "complete", limit: 100, expand: ["data.payment_intent.latest_charge"] })) {
    if (s.payment_status !== "paid" && s.payment_status !== "no_payment_required") continue;
    // Une commande remboursée en totalité rend ses t-shirts au stock.
    // shortcut: un remboursement partiel garde toute la commande comptée (on ne sait pas quelle taille revient).
    const charge = (s.payment_intent as Stripe.PaymentIntent | null)?.latest_charge as Stripe.Charge | null | undefined;
    if (charge?.refunded) continue;
    lireTailles(s.metadata, pris);
  }
  for await (const s of stripe.checkout.sessions.list({ status: "open", limit: 100 })) {
    lireTailles(s.metadata, pris);
  }

  const stock = Object.fromEntries(SIZES.map((s) => [s, Math.max(0, INITIAL_STOCK[s] - pris[s])])) as Record<Size, number>;
  cache = { t: Date.now(), stock };
  return stock;
}

// Stock rendu avec la page (régénéré au plus toutes les minutes), pour ne jamais afficher un chiffre faux
// au chargement. Le navigateur relit ensuite le stock frais via /api/stock. null si Stripe ne répond pas :
// la page affiche alors un emplacement neutre en attendant.
export async function getStockPourPage(): Promise<Record<Size, number> | null> {
  "use cache";
  cacheLife("minutes");
  try {
    return await getStock();
  } catch {
    return null;
  }
}
