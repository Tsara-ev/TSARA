"use client";
import { useEffect, useRef, useState } from "react";

// Vidéo verticale en grand : elle joue sans le son quand elle est à l'écran, et repart du début avec le son au toucher.
// Elle ne se charge qu'à l'approche. Avec « réduire les animations », elle attend le toucher.
export function VideoEnGrand({ src, poster, label, className = "" }: { src: string; poster: string; label: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [son, setSon] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const obs = new IntersectionObserver(
      (entrees) => {
        const e = entrees[entrees.length - 1]; // le plus récent, si plusieurs arrivent groupés
        if (e.isIntersecting) {
          if (!reduit) video.play().catch(() => {});
          return;
        }
        // Hors de l'écran, elle se tait : jamais deux vidéos avec le son en même temps.
        video.pause();
        video.muted = true;
        setSon(false);
      },
      { threshold: 0.25 },
    );
    obs.observe(video);
    return () => obs.disconnect();
  }, []);

  const basculer = () => {
    const video = ref.current;
    if (!video) return;
    video.muted = son;
    if (!son) {
      video.currentTime = 0;
      video.play().catch(() => {});
    }
    setSon(!son);
  };

  return (
    <div className={`relative aspect-[9/16] overflow-hidden rounded-2xl bg-papier/5 ${className}`}>
      <video ref={ref} src={src} poster={poster} aria-label={label} muted loop playsInline preload="none" onClick={basculer} className="absolute inset-0 h-full w-full cursor-pointer object-cover" />
      <button
        type="button"
        onClick={basculer}
        className="absolute right-3 top-3 flex min-h-12 items-center gap-2 rounded-full bg-rouge px-5 font-semibold text-blanc transition-transform duration-150 ease-out hover:bg-[#f0262c] active:scale-[0.97]"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z" fill="currentColor" />
          {son ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}
        </svg>
        {son ? "Couper le son" : "Activer le son"}
      </button>
    </div>
  );
}
