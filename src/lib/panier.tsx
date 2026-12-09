"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { INITIAL_STOCK, MAX_QTY, PRICE_EUR, type Size } from "./product";

export type Ligne = { size: Size; qty: number };
export type Livraison = "retrait" | "envoi";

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
};

const Ctx = createContext<Panier | null>(null);
export const CLE_PANIER = "tsara-panier-v1";
const CLE = CLE_PANIER;

const max = (s: Size) => Math.min(MAX_QTY, INITIAL_STOCK[s]);

export function PanierProvider({ children }: { children: React.ReactNode }) {
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [livraison, setLivraison] = useState<Livraison>("retrait");
  const [ouvert, setOuvert] = useState(false);
  const [pulsation, setPulsation] = useState(0);

  // Restauration après hydratation (localStorage n'existe pas côté serveur).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const brut = localStorage.getItem(CLE);
      if (brut) {
        const d = JSON.parse(brut);
        if (Array.isArray(d.lignes)) setLignes(d.lignes.filter((l: Ligne) => l.size in INITIAL_STOCK));
        if (d.livraison === "envoi" || d.livraison === "retrait") setLivraison(d.livraison);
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
    };
  }, [lignes, livraison, ouvert, ajouter, changerQte, retirer, ouvrir, fermer, vider, pulsation]);

  return <Ctx.Provider value={valeur}>{children}</Ctx.Provider>;
}

export function usePanier() {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePanier hors PanierProvider");
  return c;
}

export const maxPour = max;
