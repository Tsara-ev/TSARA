"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

const BRANCHES = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 0.45 : 1, a = (Math.PI * i) / 5 - Math.PI / 2;
  return [r * Math.cos(a), r * Math.sin(a)];
});
const etoile = (x: number, y: number, r: number, angle: number) => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return `polygon(${BRANCHES.map(([a, b]) => `${(x + r * (a * c - b * s)).toFixed(1)}px ${(y + r * (a * s + b * c)).toFixed(1)}px`).join(",")})`;
};

// Une étoile se promène sur l'affiche et rend ses vraies couleurs à la photo.
// Elle vit toute seule ; elle suit la souris, ou file là où l'on touche.
export function FenetreCouleur({ src, sizes, className }: { src: string; sizes: string; className: string }) {
  const bord = useRef<HTMLDivElement>(null);
  const vue = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const zone = bord.current?.parentElement;
    if (!zone) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = zone.clientWidth, H = zone.clientHeight;
    let x = W * 0.3, y = H * 0.66, r = 0, id = 0, guide = 0;
    let but: [number, number] = [x, y];

    const poser = (t: number) => {
      const angle = calme ? 0 : Math.sin(t / 1700) * 0.35;
      if (bord.current) bord.current.style.clipPath = etoile(x + r * 0.03, y + r * 0.03, r * 1.13, angle);
      if (vue.current) vue.current.style.clipPath = etoile(x, y, r, angle);
    };
    const rayon = () => Math.min(W, H) * (W < 700 ? 0.3 : 0.27);
    const boucle = (t: number) => {
      if (t > guide) but = [W * (0.4 + 0.24 * Math.sin(t / 3100)), H * (0.56 + 0.16 * Math.sin(t / 2300 + 1))];
      const f = t > guide ? 0.025 : 0.13;
      x += (but[0] - x) * f;
      y += (but[1] - y) * f;
      r += (rayon() * (1 + 0.06 * Math.sin(t / 240)) - r) * 0.08;
      poser(t);
      id = requestAnimationFrame(boucle);
    };
    const guider = (e: PointerEvent) => {
      const b = zone.getBoundingClientRect();
      but = [e.clientX - b.left, e.clientY - b.top];
      guide = performance.now() + 2200; // puis elle repart se promener
      if (!calme) return;
      [x, y] = but;
      poser(0);
    };
    const taille = () => {
      W = zone.clientWidth;
      H = zone.clientHeight;
      if (!calme) return;
      r = rayon();
      poser(0);
    };
    taille();
    const obs = new IntersectionObserver((entrees) => {
      cancelAnimationFrame(id);
      if (!calme && entrees[entrees.length - 1].isIntersecting) id = requestAnimationFrame(boucle);
    });
    obs.observe(zone);
    zone.addEventListener("pointermove", guider);
    zone.addEventListener("pointerdown", guider);
    window.addEventListener("resize", taille);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(id);
      zone.removeEventListener("pointermove", guider);
      zone.removeEventListener("pointerdown", guider);
      window.removeEventListener("resize", taille);
    };
  }, []);

  return (
    <>
      <div ref={bord} aria-hidden className="pointer-events-none absolute inset-0 bg-papier" style={{ clipPath: "circle(0)" }} />
      <div ref={vue} aria-hidden className="pointer-events-none absolute inset-0" style={{ clipPath: "circle(0)" }}>
        <Image src={src} alt="" fill sizes={sizes} className={className} />
      </div>
    </>
  );
}
