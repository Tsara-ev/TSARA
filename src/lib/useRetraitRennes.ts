"use client";
import { useEffect, useState } from "react";
import { retraitRennesOuvert } from "./product";

// La page est prérendue : la date est relue dans le navigateur. Vrai par défaut (on est avant Noël),
// passe à faux après le 24 décembre, ce qui retire l'option et la phrase « cadeau ».
export function useRetraitRennes() {
  const [ouvert, setOuvert] = useState(true);
  /* eslint-disable-next-line react-hooks/set-state-in-effect */
  useEffect(() => setOuvert(retraitRennesOuvert()), []);
  return ouvert;
}
