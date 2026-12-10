"use client";
import { useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform, useReducedMotion } from "motion/react";

// Silhouette de t-shirt dessinée, sur laquelle on pose les vrais tirages TSARA X CLA.
const CORPS =
  "M148 24c14 22 90 22 104 0l78 30 66 70-52 52-22-18v280H78V158l-22 18L4 124l66-70z";

function Face({ cote }: { cote: "devant" | "dos" }) {
  const dos = cote === "dos";
  return (
    <svg viewBox="0 0 400 460" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`pli-${cote}`} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".10" />
          <stop offset=".35" stopColor="#000" stopOpacity="0" />
          <stop offset=".7" stopColor="#000" stopOpacity=".03" />
          <stop offset="1" stopColor="#000" stopOpacity=".14" />
        </linearGradient>
        <clipPath id={`tee-${cote}`}>
          <path d={CORPS} />
        </clipPath>
      </defs>
      <path d={CORPS} fill="#ffffff" />
      <g clipPath={`url(#tee-${cote})`}>
        {dos ? (
          <image href="/brand/print-dos.png" x="105" y="70" width="190" height="261" style={{ mixBlendMode: "multiply" }} />
        ) : (
          <image href="/brand/print-devant.png" x="115" y="112" width="170" height="36" style={{ mixBlendMode: "multiply" }} />
        )}
        <rect width="400" height="460" fill={`url(#pli-${cote})`} />
        <path d={dos ? "M150 26c16 10 84 10 100 0" : "M148 24c14 30 90 30 104 0"} stroke="#000" strokeOpacity=".18" strokeWidth="6" fill="none" />
      </g>
      <path d={CORPS} fill="none" stroke="#000" strokeOpacity=".22" strokeWidth="2" />
    </svg>
  );
}

export function Tee3D() {
  const reduit = useReducedMotion();
  const rotY = useMotionValue(0);
  const rotX = useMotionValue(0);
  const ombre = useTransform(rotY, (v) => Math.abs(Math.cos((v * Math.PI) / 180)) * 0.55 + 0.45);
  const [cote, setCote] = useState<"devant" | "dos">("devant");
  const depart = useRef<{ x: number; r: number; t: number; v: number } | null>(null);

  const vers = (cible: number, vitesse = 0) => {
    animate(rotY, cible, reduit ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 18, velocity: vitesse });
    animate(rotX, 0, { type: "spring", stiffness: 200, damping: 20 });
    const n = (((Math.round(cible / 180) % 2) + 2) % 2) === 0 ? "devant" : "dos";
    setCote(n);
  };

  const tourner = (sens: "devant" | "dos") => {
    const r = rotY.get();
    const base = Math.round(r / 360) * 360;
    vers(sens === "devant" ? base : base + 180);
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className="relative aspect-[400/460] w-full max-w-[440px] cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{ perspective: 1400 }}
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture?.(e.pointerId);
          depart.current = { x: e.clientX, r: rotY.get(), t: performance.now(), v: 0 };
        }}
        onPointerMove={(e) => {
          const d = depart.current;
          if (!d) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const next = d.r + ((e.clientX - d.x) / rect.width) * 220;
          const now = performance.now();
          d.v = ((next - rotY.get()) / Math.max(now - d.t, 1)) * 1000;
          d.t = now;
          rotY.set(next);
          rotX.set(((e.clientY - rect.top) / rect.height - 0.5) * -10);
        }}
        onPointerUp={() => {
          const d = depart.current;
          depart.current = null;
          if (!d) return;
          // Un lancer rapide fait un tour de plus : on suit l'élan, puis on se pose sur une face.
          const projete = rotY.get() + d.v * 0.18;
          vers(Math.round(projete / 180) * 180, d.v);
        }}
        onPointerCancel={() => (depart.current = null)}
      >
        <motion.div
          className="absolute inset-x-[12%] bottom-[-4%] h-[8%] rounded-[50%] bg-black/50 blur-xl"
          style={{ scaleX: ombre }}
          aria-hidden
        />
        <motion.div className="relative h-full w-full" style={{ rotateY: rotY, rotateX: rotX, transformStyle: "preserve-3d" }}>
          <div className="absolute inset-0" style={{ backfaceVisibility: "hidden" }}>
            <Face cote="devant" />
          </div>
          <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
            <Face cote="dos" />
          </div>
        </motion.div>
      </div>
      <div className="flex items-center gap-2 font-affiche text-lg" role="group" aria-label="Voir le t-shirt">
        {(["devant", "dos"] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cote === c}
            onClick={() => tourner(c)}
            className="min-h-11 rounded-full border-2 border-papier/30 px-5 uppercase tracking-wide transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] aria-pressed:border-papier aria-pressed:bg-papier aria-pressed:text-nuit"
          >
            {c}
          </button>
        ))}
        <span className="ml-2 font-sans text-sm text-papier/60">ou fais-le tourner au doigt</span>
      </div>
    </div>
  );
}
