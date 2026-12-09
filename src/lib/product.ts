// Le seul produit du site. Prix et stock vivent dans Stripe (STRIPE_PRICE_ID) :
// ne jamais faire confiance à un prix envoyé par le navigateur.
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const; // à confirmer
export type Size = (typeof SIZES)[number];
export const MAX_QTY = 5;
