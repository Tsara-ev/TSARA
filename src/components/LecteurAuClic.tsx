"use client";
import { useState } from "react";
import { Etoile } from "./Etoile";

// Le lecteur Spotify ne se charge qu'au clic : aucun traceur tiers avant que tu le demandes.
export function LecteurAuClic({ src }: { src: string }) {
  const [actif, setActif] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl bg-nuit shadow-[0_18px_40px_-18px_rgb(0_0_0/0.75)]">
      {actif ? (
        <iframe
          src={src.replace("?", "?autoplay=1&")}
          title="« Sarah » de Kedjevara, notre hymne, sur Spotify"
          width="100%"
          height="352"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="block border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setActif(true)}
          className="group flex h-[352px] w-full flex-col items-center justify-center gap-5 p-6 text-center text-papier"
        >
          <span className="grid h-24 w-24 place-items-center rounded-full bg-rouge transition-transform duration-200 ease-out group-hover:scale-105 group-active:scale-95">
            <svg viewBox="0 0 24 24" className="ml-1 h-10 w-10" fill="currentColor" aria-hidden><path d="M7 4.5v15l13-7.5z" /></svg>
          </span>
          <span className="flex items-center gap-2 font-affiche text-2xl uppercase">
            <Etoile className="h-4 w-4 text-jaune" /> Écouter « Sarah » sur Spotify
          </span>
          <span className="max-w-[36ch] text-sm text-papier/60">Le lecteur Spotify se charge au clic et peut alors déposer ses propres cookies.</span>
        </button>
      )}
    </div>
  );
}
