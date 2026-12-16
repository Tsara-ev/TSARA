"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { INITIAL_STOCK, MAX_QTY, PRICE_EUR, RETRAITS, retraitRennesOuvert, type Livraison, type Size } from "./product";

export type Ligne = { size: Size; qty: number };
export type { Livraison };

type Panier = {
  lignes: Ligne[];
  livraison: Livraison;
  ouvert: boolean;
  nombre: number;
  sousTotal: number;
  ajouter: (size: Size) => void;
  changerQte: (size: Size, qty: number) => void;
  retirer: (size: Size) => void;
  setLivraison: (l: Livraison) => void;
  ouvrir: () => void;
  fermer: () => void;
  vider: () => void;
  pulsation: number; // s'incrémente à chaque ajout, pour animer le compteur
  stock: Record<Size, number>; // stock vivant (depuis Stripe), stock initial en attendant
  stockCharge: boolean; // vrai une fois le stock vivant reçu : avant, ne pas l'afficher
  rafraichirStock: () => void;
};

const Ctx = createContext<Panier | null>(null);
const CLE_PANIER = "tsara-panier-v1";
const CLE = CLE_PANIER;

// Dernier stock connu, partagé avec les fonctions de quantité.
let stockConnu: Record<Size, number> = { ...INITIAL_STOCK };
const max = (s: Size) => Math.min(MAX_QTY, stockConnu[s]);

export function PanierProvider({ children }: { children: React.ReactNode }) {
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [livraison, setLivraison] = useState<Livraison>("retrait");
  const [ouvert, setOuvert] = useState(false);
  const [pulsation, setPulsation] = useState(0);
  const [stock, setStock] = useState<Record<Size, number>>(stockConnu);
  const [stockCharge, setStockCharge] = useState(false);

  const rafraichirStock = useCallback(() => {
    fetch("/api/stock", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d?.stock) return;
        stockConnu = d.stock;
        setStock(d.stock);
        setStockCharge(true);
        // Le panier ne garde jamais plus que ce qui reste.
        setLignes((ls) => {
          const next = ls.map((l) => ({ ...l, qty: Math.min(l.qty, max(l.size)) })).filter((l) => l.qty > 0);
          return next.length === ls.length && next.every((l, i) => l.qty === ls[i].qty) ? ls : next;
        });
      })
      .catch(() => {});
  }, []);

  // Au chargement, puis à chaque ouverture du panier.
  useEffect(rafraichirStock, [rafraichirStock]);
  useEffect(() => {
    if (ouvert) rafraichirStock();
  }, [ouvert, rafraichirStock]);

  // Restauration après hydratation (localStorage n'existe pas côté serveur).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const brut = localStorage.getItem(CLE);
      if (brut) {
        const d = JSON.parse(brut);
        if (Array.isArray(d.lignes)) setLignes(d.lignes.filter((l: Ligne) => l.size in INITIAL_STOCK));
        if (d.livraison in RETRAITS && (d.livraison !== "rennes" || retraitRennesOuvert())) setLivraison(d.livraison);
      }
    } catch {}
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      localStorage.setItem(CLE, JSON.stringify({ lignes, livraison }));
    } catch {}
  }, [lignes, livraison]);

  const ajouter = useCallback((size: Size) => {
    if (max(size) === 0) return;
    setLignes((ls) => {
      const l = ls.find((x) => x.size === size);
      if (l) return ls.map((x) => (x.size === size ? { ...x, qty: Math.min(x.qty + 1, max(size)) } : x));
      return [...ls, { size, qty: 1 }];
    });
    setPulsation((p) => p + 1);
  }, []);

  const changerQte = useCallback((size: Size, qty: number) => {
    setLignes((ls) =>
      qty <= 0 ? ls.filter((x) => x.size !== size) : ls.map((x) => (x.size === size ? { ...x, qty: Math.min(qty, max(size)) } : x)),
    );
  }, []);

  const retirer = useCallback((s: Size) => setLignes((ls) => ls.filter((x) => x.size !== s)), []);
  const ouvrir = useCallback(() => setOuvert(true), []);
  const fermer = useCallback(() => setOuvert(false), []);
  const vider = useCallback(() => setLignes((ls) => (ls.length ? [] : ls)), []);

  const valeur = useMemo<Panier>(() => {
    const nombre = lignes.reduce((a, l) => a + l.qty, 0);
    return {
      lignes,
      livraison,
      ouvert,
      nombre,
      sousTotal: nombre * PRICE_EUR,
      ajouter,
      changerQte,
      retirer,
      setLivraison,
      ouvrir,
      fermer,
      vider,
      pulsation,
      stock,
      stockCharge,
      rafraichirStock,
    };
  }, [lignes, livraison, ouvert, ajouter, changerQte, retirer, ouvrir, fermer, vider, pulsation, stock, stockCharge, rafraichirStock]);

  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

export function usePanier() {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePanier hors PanierProvider");
  return c;
}

export const maxPour = max;
