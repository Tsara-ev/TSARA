"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

// Une photo du 9 octobre en grand, posée comme un tirage. On ferme en touchant n'importe où, ou avec Échap.
export function PhotoOuverte({ src, onFermer }: { src: string; onFermer: () => void }) {
  const bouton = useRef<HTMLButtonElement>(null);
  const fermer = useRef(onFermer);
  useEffect(() => {
    fermer.current = onFermer;
  });
  useEffect(() => {
    bouton.current?.focus({ preventScroll: true });
    const echap = (e: KeyboardEvent) => e.key === "Escape" && fermer.current();
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, []);
  return (
    <div role="dialog" aria-modal="true" aria-label="Photo de la soirée" onClick={onFermer} className="fixed inset-0 z-50 grid cursor-pointer place-items-center bg-nuit/70">
      <figure className="photo-ouverte bg-papier p-2.5 pb-0 text-nuit shadow-[0_30px_60px_-20px_#000]">
        <div className="relative aspect-[2/3] w-[min(82vw,46svh)] bg-nuit">
          <Image src={src} alt="Soirée TSARA du 9 octobre 2026 au Brewklyn, à Rennes" fill sizes="(min-width: 1024px) 46vh, 82vw" className="object-cover" />
        </div>
        <figcaption className="flex items-center justify-between gap-3 px-0.5 py-2.5 text-sm font-semibold">
          <span>
            TSARA au Brewklyn, 9 oct. 2026
            <br />
            Photo : @16mbro
          </span>
          <button ref={bouton} type="button" className="min-h-11 rounded-xl bg-nuit px-3.5 font-affiche text-[17px] uppercase text-etoile">
            Fermer
          </button>
        </figcaption>
      </figure>
    </div>
  );
}
