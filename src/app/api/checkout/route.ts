import { z } from "zod";
import { getStripe } from "@/lib/stripe";
import { SIZES, MAX_QTY, type Size } from "@/lib/product";

const Body = z.object({
  size: z.enum(SIZES as [Size, ...Size[]]),
  quantity: z.number().int().min(1).max(MAX_QTY),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Commande invalide" }, { status: 400 });

  const { size, quantity } = parsed.data;
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    line_items: [{ price: process.env.STRIPE_PRICE_ID!, quantity }],
    metadata: { size },
    shipping_address_collection: { allowed_countries: ["FR", "BE", "CH", "LU", "MG", "RE", "GP", "MQ", "GF"] },
    phone_number_collection: { enabled: true },
    success_url: `${origin}/merci?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/?annule=1`,
    locale: "fr",
  });

  return Response.json({ url: session.url });
}
