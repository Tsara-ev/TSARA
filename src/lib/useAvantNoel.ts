"use client";
import { useEffect, useState } from "react";
import { avantNoel } from "./product";

// La page est prérendue : la date est relue dans le navigateur. Vrai par défaut (comme avant Noël),
// passe à faux dès le 25 décembre 00:00 (Paris), sans redéploiement.
// Hors production, ?apres25=1 dans l'adresse montre l'état d'après le 25 (pour l'aperçu Vercel).
export function useAvantNoel() {
  const [avant, setAvant] = useState(true);
  useEffect(() => {
    const apercu = process.env.NEXT_PUBLIC_VERCEL_ENV !== "production" && new URLSearchParams(location.search).has("apres25");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la date n'existe qu'au montage (pas d'écart serveur/client)
    setAvant(!apercu && avantNoel());
  }, []);
  return avant;
}
