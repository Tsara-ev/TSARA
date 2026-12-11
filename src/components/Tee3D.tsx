"use client";
import { useEffect, useRef, useState } from "react";
import type { Cote, TeeScene } from "./tee/scene";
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

// Repli sans WebGL : la silhouette dessinée qui pivote entre devant et dos.
export function TeePlat() {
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

// Le t-shirt en vraie 3D sur un buste de mannequin. three.js n'est chargé qu'à l'approche
// de la section ; tant qu'il charge, ou si WebGL manque, on garde le t-shirt dessiné.
// Ce que la page peut demander au t-shirt 3D (l'envol vers le panier, le petit saut).
export type TeeCommande = {
  envoler: () => { src: string; rect: DOMRect } | null;
  poser: () => void;
  sauter: () => void;
};

export function Tee3D({ commande }: { commande?: React.RefObject<TeeCommande | null> }) {
  const reduit = useReducedMotion();
  const boite = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const scene = useRef<TeeScene | null>(null);
  const [etat, setEtat] = useState<"attente" | "pret" | "repli">("attente");
  const [cote, setCote] = useState<Cote>("devant");
  const [zoome, setZoome] = useState(false);

  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    let annule = false;
    let lance = false;
    const obs = new IntersectionObserver(
      ([e]) => {
        scene.current?.actif(e.isIntersecting);
        if (!e.isIntersecting || lance) return;
        lance = true;
        import("./tee/scene")
          .then((m) => m.creerScene(toile.current!, { onCote: setCote, onZoom: setZoome, reduit: !!reduit }))
          .then((s) => {
            if (annule) return s.detruire();
            scene.current = s;
            s.actif(true);
            if (commande)
              commande.current = {
                envoler: () => ({ src: s.envoler(), rect: toile.current!.getBoundingClientRect() }),
                poser: s.poser,
                sauter: s.sauter,
              };
            setEtat("pret");
          })
          .catch(() => !annule && setEtat("repli"));
      },
      { rootMargin: "400px 0px" },
    );
    obs.observe(el);
    return () => {
      annule = true;
      obs.disconnect();
      scene.current?.detruire();
      scene.current = null;
      if (commande) commande.current = null;
    };
  }, [reduit, commande]);

  if (etat === "repli") return <TeePlat />;

  return (
    <div className="flex flex-col items-center gap-5">
      <div ref={boite} className="relative aspect-[400/500] w-full max-w-[460px]">
        <div
          className={`pointer-events-none absolute inset-[10%] transition-opacity duration-500 ${etat === "pret" ? "opacity-0" : "opacity-60"}`}
          aria-hidden
        >
          <Face cote="devant" />
        </div>
        <canvas
          ref={toile}
          role="img"
          aria-label={`Le t-shirt TSARA X CLA en 3D sur un buste de mannequin, vu ${cote === "devant" ? "de face" : "de dos"}${zoome ? ", de près" : ""}. Fais-le tourner au doigt, pince ou double-tape pour zoomer.`}
          data-lenis-prevent={zoome ? "" : undefined}
          className={`absolute inset-0 h-full w-full select-none transition-opacity duration-700 ${zoome ? "cursor-move touch-none rounded-[28px]" : "cursor-grab touch-pan-y active:cursor-grabbing"} ${etat === "pret" ? "opacity-100" : "opacity-0"}`}
        />
        {etat === "pret" && (
          <button
            type="button"
            onClick={() => scene.current?.zoomer(!zoome)}
            aria-pressed={zoome}
            aria-label={zoome ? "Revenir à la vue entière" : "Zoomer sur le tirage"}
            className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-papier text-nuit shadow-lg transition-transform duration-150 ease-out active:scale-[0.94]"
          >
            <Loupe moins={zoome} />
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 font-affiche text-lg" role="group" aria-label="Voir le t-shirt">
        {(["devant", "dos"] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cote === c}
            onClick={() => scene.current?.tourner(c)}
            className="min-h-11 rounded-full border-2 border-papier/30 px-5 uppercase tracking-wide transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] aria-pressed:border-papier aria-pressed:bg-papier aria-pressed:text-nuit"
          >
            {c}
          </button>
        ))}
        <span className="ml-2 font-sans text-sm text-papier/60">
          {zoome ? "glisse pour explorer, double-tape pour revenir" : "fais-le tourner, pince ou double-tape pour zoomer"}
        </span>
      </div>
    </div>
  );
}

function Loupe({ moins }: { moins: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5M7.5 10.5h6" />
      {!moins && <path d="M10.5 7.5v6" />}
    </svg>
  );
}
