import { z } from "zod";
import { getStripe } from "@/lib/stripe";
import { getStock, RESERVATION_MIN } from "@/lib/stock";
import { SIZES, MAX_QTY, RETRAITS, retraitRennesOuvert, type Size } from "@/lib/product";

const Body = z.object({
  items: z
    .array(z.object({ size: z.enum(SIZES as [Size, ...Size[]]), qty: z.number().int().min(1).max(MAX_QTY) }))
    .min(1)
    .max(SIZES.length),
  delivery: z.enum(["retrait", "rennes"]),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Panier invalide." }, { status: 400 });
  const { items, delivery } = parsed.data;
  if (delivery === "rennes" && !retraitRennesOuvert()) {
    return Response.json({ error: "Le retrait à Rennes avant Noël est terminé : choisis le retrait du 31 décembre." }, { status: 400 });
  }

  // Stock vivant, recalculé depuis Stripe (ventes payées + paiements en cours).
  // shortcut: deux paiements lancés à la même seconde pour la dernière pièce peuvent passer tous les deux ; acceptable à 40 pièces.
  const stock = await getStock({ frais: true });
  for (const { size, qty } of items) {
    if (qty > stock[size]) {
      return Response.json(
        { error: stock[size] === 0 ? `Le ${size} est épuisé.` : `Il ne reste que ${stock[size]} ${size}.`, stock },
        { status: 409 },
      );
    }
  }

  // Sans clés Stripe, on renvoie vers l'aperçu du paiement (mode démo, signalé comme tel).
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_PRICE_ID) {
    return Response.json({ demo: true });
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    // La réservation tombe si le paiement n'aboutit pas : la pièce revient en stock.
    expires_at: Math.floor(Date.now() / 1000) + RESERVATION_MIN * 60,
    line_items: items.map(({ qty }) => ({ price: process.env.STRIPE_PRICE_ID!, quantity: qty })),
    metadata: { tailles: items.map((i) => `${i.size}x${i.qty}`).join(","), livraison: delivery },
    custom_text: {
      submit: { message: RETRAITS[delivery].stripe },
    },
    phone_number_collection: { enabled: true },
    success_url: `${origin}/merci?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/#t-shirt`,
    locale: "fr",
  });

  return Response.json({ url: session.url });
}
