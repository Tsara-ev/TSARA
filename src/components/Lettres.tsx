"use client";
import { useEffect, useRef, type PointerEvent } from "react";

// Un grand titre dont les lettres sautent : en vague à l'arrivée à l'écran, puis sous le doigt ou la souris.
// Les lecteurs d'écran lisent le texte entier, une seule fois.
export function Lettres({ texte }: { texte: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  const vague = (depuis: number, portee = Infinity) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current?.querySelectorAll<HTMLElement>("[data-l]").forEach((l, i) => {
      const d = Math.abs(i - depuis);
      if (d > portee) return;
      const h = portee === Infinity ? 0.16 : 0.24 / (d + 1);
      l.animate(
        [{ transform: "none" }, { transform: `translateY(${-h}em) rotate(${i % 2 ? 5 : -5}deg)` }, { transform: `translateY(${h * 0.2}em)` }, { transform: "none" }],
        { duration: 460, delay: d * 28, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
    });
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entrees) => {
        if (!entrees[entrees.length - 1].isIntersecting) return;
        obs.disconnect();
        vague(0);
      },
      { threshold: 0.6 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const indice = (e: { target: EventTarget }) => (e.target as Element).closest<HTMLElement>("[data-l]")?.dataset.l;
  const survol = (e: PointerEvent) => {
    const i = indice(e);
    if (e.pointerType === "mouse" && i) vague(Number(i), 1);
  };

  const mots = texte.split(" ");
  return (
    <>
      <span className="sr-only">{texte}</span>
      <span ref={ref} aria-hidden onPointerOver={survol} onClick={(e) => vague(Number(indice(e) ?? 0))}>
        {mots.map((mot, m) => {
          const avant = mots.slice(0, m).join("").length;
          return (
            <span key={m}>
              {m > 0 && " "}
              <span className="inline-block whitespace-nowrap">
                {[...mot].map((l, i) => (
                  <span key={i} data-l={avant + i} className="inline-block">
                    {l}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );
}
