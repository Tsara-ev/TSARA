// Le t-shirt TSARA X CLA. Le prix fait foi côté Stripe (STRIPE_PRICE_ID) :
// ne jamais faire confiance à un prix envoyé par le navigateur.
export const PRICE_EUR = 30;

// Stock initial confirmé le 9 déc. 2026. Le stock vivant est calculé depuis Stripe (lib/stock.ts).
export const INITIAL_STOCK: Record<"S" | "M" | "L" | "XL", number> = { S: 5, M: 15, L: 15, XL: 5 };
export type Size = keyof typeof INITIAL_STOCK;
export const SIZES = Object.keys(INITIAL_STOCK) as Size[];
export const EDITION = Object.values(INITIAL_STOCK).reduce((a, b) => a + b, 0); // 40
export const MAX_QTY = 3;

// Deux façons de récupérer le t-shirt (pas d'envoi postal pour l'instant).
// « rennes » : en main propre à Rennes avant Noël, lieu fixé avec l'acheteur (décision du 11 déc. 2026).
export const FIN_RETRAIT_RENNES = Date.parse("2026-12-25T00:00:00+01:00");
export const retraitRennesOuvert = (now = Date.now()) => now < FIN_RETRAIT_RENNES;

export const RETRAITS = {
  rennes: {
    titre: "À Rennes, avant Noël",
    detail: "En main propre, avant le 25 décembre. On te contacte pour fixer le lieu ensemble.",
    court: "Retrait à Rennes avant Noël",
    stripe: "Retrait en main propre à Rennes, avant le 25 décembre : on te contacte par e-mail ou par téléphone pour fixer le lieu ensemble. Pas d'envoi postal pour l'instant.",
  },
  retrait: {
    titre: "Le 31 décembre, au Grand Bain",
    detail: "À la soirée TSARA & Friends, au Grand Bain (Rennes). Le billet de la soirée est vendu à part.",
    court: "Retrait le 31 déc. au Grand Bain",
    stripe: "Retrait le 31 décembre, à la soirée TSARA & Friends au Grand Bain (Rennes). Le t-shirt n'inclut pas le billet de la soirée. Pas d'envoi postal pour l'instant.",
  },
} as const;
export type Livraison = keyof typeof RETRAITS;
