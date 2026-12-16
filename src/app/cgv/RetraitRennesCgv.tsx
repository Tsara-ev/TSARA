"use client";
import { useAvantNoel } from "@/lib/useAvantNoel";

// Dès le 25 décembre, la remise en main propre à Rennes continue sans date limite.
export function RetraitRennesCgv() {
  return useAvantNoel()
    ? "En main propre à Rennes avant le 25 décembre 2026, à un lieu fixé ensemble par e-mail ou par téléphone ;"
    : "En main propre à Rennes, à un lieu fixé ensemble par e-mail ou par téléphone ;";
}
