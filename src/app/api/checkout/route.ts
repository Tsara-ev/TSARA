import { z } from "zod";
import { getStripe } from "@/lib/stripe";
import { SIZES, INITIAL_STOCK, MAX_QTY, type Size } from "@/lib/product";

const Body = z.object({
  items: z
    .array(z.object({ size: z.enum(SIZES as [Size, ...Size[]]), qty: z.number().int().min(1).max(MAX_QTY) }))
    .min(1)
    .max(SIZES.length),
  delivery: z.enum(["retrait", "envoi"]),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Panier invalide." }, { status: 400 });
  const { items, delivery } = parsed.data;

  // shortcut: stock vérifié contre le stock initial ; à remplacer par le stock vivant (Supabase).
  for (const { size, qty } of items) {
    if (qty > INITIAL_STOCK[size]) return Response.json({ error: `Plus assez de ${size}.` }, { status: 409 });
  }

  // Sans clés Stripe, on renvoie vers l'aperçu du paiement (mode démo, signalé comme tel).
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_PRICE_ID) {
    return Response.json({ demo: true });
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const envoi = delivery === "envoi";
  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: items.map(({ qty }) => ({ price: process.env.STRIPE_PRICE_ID!, quantity: qty })),
    metadata: { tailles: items.map((i) => `${i.size}x${i.qty}`).join(","), livraison: delivery },
    ...(envoi
      ? {
          shipping_address_collection: { allowed_countries: ["FR", "BE", "CH", "LU", "MG", "RE", "GP", "MQ", "GF"] },
          ...(process.env.STRIPE_SHIPPING_RATE_ID ? { shipping_options: [{ shipping_rate: process.env.STRIPE_SHIPPING_RATE_ID }] } : {}),
        }
      : {}),
    phone_number_collection: { enabled: true },
    success_url: `${origin}/merci?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/#t-shirt`,
    locale: "fr",
  });

  return Response.json({ url: session.url });
}
