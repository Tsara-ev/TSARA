"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { PhotoOuverte } from "./PhotoOuverte";

export function Galerie({ photos }: { photos: string[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [ouverte, setOuverte] = useState<number | null>(null);
  const aller = (sens: 1 | -1) => {
    const r = rail.current;
    if (!r) return;
    r.scrollBy({ left: sens * r.clientWidth * 0.7, behavior: "smooth" });
  };
  return (
    <div className="relative pb-24 md:pb-32">
      <div
        ref={rail}
        className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-6 [scrollbar-width:none] md:gap-6 md:px-10"
        tabIndex={0}
        aria-label="Photos de la soirée du 9 octobre 2026"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") aller(1);
          if (e.key === "ArrowLeft") aller(-1);
        }}
        data-lenis-prevent-horizontal
      >
        {photos.map((src, i) => (
          <figure
            key={src}
            className={`relative aspect-[2/3] w-[68vw] shrink-0 snap-center overflow-hidden rounded-md bg-nuit shadow-[0_18px_40px_-20px_rgb(0_0_0/0.6)] transition-transform duration-300 ease-out hover:rotate-0 hover:scale-[1.03] active:scale-[0.98] sm:w-[40vw] md:w-[300px] ${i % 2 ? "rotate-[1.5deg]" : "-rotate-[1.5deg]"}`}
          >
            <button type="button" data-photo={i} onClick={() => setOuverte(i)} aria-label={`Voir la photo ${i + 1} en grand`} className="absolute inset-0 z-[1] cursor-zoom-in" />
            <Image src={src} alt={`Soirée TSARA du 9 octobre 2026, photo ${i + 1}`} fill sizes="(min-width: 768px) 300px, 68vw" className="object-cover" />
          </figure>
        ))}
      </div>
      {ouverte !== null && (
        <PhotoOuverte
          src={photos[ouverte]}
          onFermer={() => {
            rail.current?.querySelector<HTMLElement>(`[data-photo="${ouverte}"]`)?.focus({ preventScroll: true });
            setOuverte(null);
          }}
        />
      )}
      <div className="mx-auto flex max-w-[1240px] justify-end gap-2 px-4 md:px-10">
        {([-1, 1] as const).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => aller(s)}
            className="grid h-12 w-12 place-items-center rounded-full border-2 border-nuit transition-transform duration-150 ease-out hover:bg-nuit hover:text-papier active:scale-[0.94]"
            aria-label={s === 1 ? "Photos suivantes" : "Photos précédentes"}
          >
            <svg viewBox="0 0 24 24" className={`h-5 w-5 ${s === -1 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        ))}
      </div>
    </div>
  );
}
