"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const photo = (n: string) => `/photos/soiree-2026-10-09-${n}.jpg`;
const CADRES = [
  { classe: "row-span-2 aspect-[3/4]", image: "object-[50%_80%]", sizes: "(min-width: 1024px) 340px, 55vw", photos: [["34", "Un groupe d'amis pose ensemble pendant la soirée du 9 octobre 2026"], ["29"], ["16"], ["20"]] },
  { classe: "", image: "", sizes: "(min-width: 1024px) 280px, 45vw", photos: [["28", "Trois amies sourient pendant la soirée"], ["31"], ["07"], ["12"]] },
  { classe: "", image: "", sizes: "(min-width: 1024px) 280px, 45vw", photos: [["39", "Deux amis posent à la sortie de la soirée"], ["33"], ["10"], ["23"]] },
];

// Trois cadres qui changent de photo tout seuls, l'un après l'autre : la suivante s'ouvre en étoile. Toucher un cadre l'avance.
export function PhotosVivantes() {
  const zone = useRef<HTMLDivElement>(null);
  const [rangs, setRangs] = useState([0, 0, 0]);
  const [vu, setVu] = useState(false);
  const avancer = (c: number) => setRangs((r) => r.map((v, i) => (i === c ? v + 1 : v)));

  useEffect(() => {
    const el = zone.current;
    if (!el) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tour = 0;
    let minuterie: ReturnType<typeof setInterval> | undefined;
    const obs = new IntersectionObserver(
      (entrees) => {
        clearInterval(minuterie);
        if (!entrees[entrees.length - 1].isIntersecting) return;
        setVu(true); // les photos suivantes ne se chargent qu'ici
        if (!calme) minuterie = setInterval(() => avancer(tour++ % CADRES.length), 2600);
      },
      { threshold: 0.3 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      clearInterval(minuterie);
    };
  }, []);

  return (
    <div ref={zone} className="grid grid-cols-[1.2fr_1fr] grid-rows-2 gap-3 md:gap-4">
      {CADRES.map((c, k) => {
        const n = c.photos.length, actuel = rangs[k] % n, precedent = rangs[k] ? (rangs[k] - 1) % n : -1;
        return (
          <button
            key={k}
            type="button"
            onClick={() => avancer(k)}
            aria-label="Voir une autre photo de la soirée"
            className={`relative cursor-pointer touch-manipulation overflow-hidden rounded-md bg-papier/5 transition-transform duration-200 ease-out active:scale-[0.97] ${c.classe}`}
          >
            {c.photos.map(([num, alt], i) =>
              i === 0 || vu ? (
                <Image
                  key={num}
                  src={photo(num)}
                  alt={alt ?? "Soirée TSARA du 9 octobre 2026 au Brewklyn, à Rennes"}
                  fill
                  loading={i ? "eager" : undefined}
                  sizes={c.sizes}
                  className={`object-cover ${c.image} ${i === actuel ? `z-[2] ${rangs[k] ? "ouvre-etoile" : ""}` : i === precedent ? "z-[1]" : "invisible"}`}
                />
              ) : null,
            )}
          </button>
        );
      })}
    </div>
  );
}
