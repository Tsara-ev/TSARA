"use client";
import { track } from "@vercel/analytics";
import { Etoile } from "./Etoile";

// Fin de « Où va ton argent » : retour au choix des tailles (Lenis lisse le défilement des ancres).
// Le fond de la section est rouge : même forme que le bouton d'achat, en noir.
export function BoutonJePrends() {
  return (
    <a
      href="#taille"
      onClick={() => track("je_prends_le_mien")}
      className="mt-14 flex min-h-16 w-full items-center justify-center gap-3 rounded-xl bg-nuit px-6 font-affiche text-2xl uppercase tracking-wide text-blanc shadow-[0_12px_30px_-12px_rgb(0_0_0/0.8)] transition-transform duration-150 ease-out active:scale-[0.97] sm:inline-flex sm:w-auto sm:px-10"
    >
      <Etoile className="h-5 w-5 text-jaune" />
      Je prends le mien
    </a>
  );
}
