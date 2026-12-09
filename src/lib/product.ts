// Le t-shirt TSARA X CLA. Le prix fait foi côté Stripe (STRIPE_PRICE_ID) :
// ne jamais faire confiance à un prix envoyé par le navigateur.
export const PRICE_EUR = 30;

// Stock initial confirmé le 9 déc. 2026. Le stock vivant sera en base,
// décrémenté par le webhook Stripe.
export const INITIAL_STOCK: Record<"S" | "M" | "L" | "XL", number> = { S: 5, M: 15, L: 15, XL: 5 };
export type Size = keyof typeof INITIAL_STOCK;
export const SIZES = Object.keys(INITIAL_STOCK) as Size[];
export const EDITION = Object.values(INITIAL_STOCK).reduce((a, b) => a + b, 0); // 40
export const MAX_QTY = 3;

export const DELIVERY = {
  retrait: { label: "Retrait à Rennes", priceEur: 0 },
  envoi: { label: "Envoi postal", priceEur: null as number | null }, // tarif à définir
} as const;
