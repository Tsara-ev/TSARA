// Le t-shirt TSARA X CLA. Le prix fait foi côté Stripe (STRIPE_PRICE_ID) :
// ne jamais faire confiance à un prix envoyé par le navigateur.
export const PRICE_EUR = 30;

// Stock initial confirmé le 9 déc. 2026. Le stock vivant est calculé depuis Stripe (lib/stock.ts).
export const INITIAL_STOCK: Record<"S" | "M" | "L" | "XL", number> = { S: 5, M: 15, L: 15, XL: 5 };
export type Size = keyof typeof INITIAL_STOCK;
export const SIZES = Object.keys(INITIAL_STOCK) as Size[];
export const EDITION = Object.values(INITIAL_STOCK).reduce((a, b) => a + b, 0); // 40
export const MAX_QTY = 3;

// T-shirts vendus en main propre, sans passer par le site (Stripe ne les voit pas).
// Déduits du stock (lib/stock.ts) et affichés dans /commandes. INITIAL_STOCK ne bouge pas : l'édition reste à 40.
export const VENTES_HORS_SITE: { taille: Size; qte: number; note: string }[] = [
  { taille: "M", qte: 1, note: "signalé le 24 déc. 2026" },
];

// Deux façons de récupérer le t-shirt (pas d'envoi postal pour l'instant).
// « rennes » : en main propre à Rennes, lieu fixé avec l'acheteur (décision du 11 déc. 2026).
// Jusqu'au 24 déc., on parle de « avant Noël » ; dès le 25 déc. 00:00 (Paris), la remise à Rennes continue sans date (décision du 16 déc. 2026).
export const NOEL = Date.parse("2026-12-25T00:00:00+01:00");
export const avantNoel = (now = Date.now()) => now < NOEL;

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

const RENNES_APRES_NOEL = {
  titre: "À Rennes, en main propre",
  detail: "On te contacte pour fixer le lieu ensemble.",
  court: "Retrait en main propre à Rennes",
  stripe: "Retrait en main propre à Rennes : on te contacte par e-mail ou par téléphone pour fixer le lieu ensemble. Pas d'envoi postal pour l'instant.",
} as const;

// Les textes du mode de retrait, selon la date (ou l'aperçu « après le 25 »).
export const retrait = (l: Livraison, avant = avantNoel()) => (l === "rennes" && !avant ? RENNES_APRES_NOEL : RETRAITS[l]);
