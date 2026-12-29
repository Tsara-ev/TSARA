"use client";
import { useEffect } from "react";

// Les bandeaux prennent de l'élan quand on fait défiler la page, puis retrouvent leur vitesse.
export function Elan() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bandes = [...document.querySelectorAll(".defile")].flatMap((e) => e.getAnimations());
    let y = window.scrollY, elan = 0, id = 0;
    const boucle = () => {
      elan = Math.min(7, Math.max(elan * 0.93, Math.abs(window.scrollY - y) * 0.16));
      y = window.scrollY;
      if (elan < 0.05) elan = 0;
      bandes.forEach((b) => (b.playbackRate = 1 + elan));
      id = elan ? requestAnimationFrame(boucle) : 0;
    };
    const partir = () => {
      if (!id) id = requestAnimationFrame(boucle);
    };
    window.addEventListener("scroll", partir, { passive: true });
    return () => {
      window.removeEventListener("scroll", partir);
      cancelAnimationFrame(id);
    };
  }, []);
  return null;
}
