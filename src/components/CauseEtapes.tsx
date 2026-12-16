"use client";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { Etoile } from "./Etoile";
import { useAvantNoel } from "@/lib/useAvantNoel";

type Etape = { titre: string; texte: string; avantNoel?: string };

// Le trajet de ton argent, tracé au scroll : un cœur file le long du fil,
// chaque étoile s'allume quand il l'atteint. Sans animation : tout est allumé.
export function CauseEtapes({ etapes }: { etapes: Etape[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduit = useReducedMotion();
  const avant = useAvantNoel();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });
  const [atteint, setAtteint] = useState(reduit ? etapes.length : 0);
  useMotionValueEvent(p, "change", (v) => {
    if (reduit) return;
    // Étape i allumée quand le fil a passé i / (n - 1).
    const n = etapes.length - 1;
    setAtteint(Math.min(etapes.length, Math.floor(v * n + 0.08) + 1) * (v > 0.02 ? 1 : 0));
  });
  const pct = useTransform(p, (v) => `${(reduit ? 1 : v) * 100}%`);

  return (
    <ol ref={ref} className="relative mt-14 grid gap-10 pl-14 md:grid-cols-3 md:gap-6 md:pl-0 md:pt-16">
      {/* Le fil : vertical sur téléphone, horizontal sur grand écran */}
      <span aria-hidden className="absolute left-[19px] top-2 bottom-2 w-[3px] bg-nuit/20 md:inset-x-[20px] md:top-[18px] md:bottom-auto md:h-[3px] md:w-auto">
        <motion.span className="absolute inset-x-0 top-0 block bg-nuit md:hidden" style={{ height: pct }} />
        <motion.span className="absolute inset-y-0 left-0 hidden bg-nuit md:block" style={{ width: pct }} />
        <motion.span className="absolute -left-[10px] md:hidden" style={{ top: pct }}><Coeur /></motion.span>
        <motion.span className="absolute -top-[10px] hidden md:block" style={{ left: pct }}><Coeur /></motion.span>
      </span>
      {etapes.map((e, i) => {
        const on = i < atteint;
        return (
          <li key={e.titre} className="relative">
            <motion.span
              aria-hidden
              className="absolute -left-14 top-0 md:-top-16 md:left-0"
              initial={false}
              animate={on ? { scale: 1, rotate: 0, opacity: 1 } : { scale: 0.55, rotate: -40, opacity: 0.45 }}
              transition={{ type: "spring", stiffness: 520, damping: 16 }}
            >
              <Etoile className={`h-10 w-10 ${on ? "text-nuit" : "text-papier"}`} />
            </motion.span>
            <motion.span initial={false} animate={{ opacity: on ? 1 : 0.4, y: on ? 0 : 8 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }} className="block">
              <span className="block font-affiche text-[clamp(1.6rem,2.6vw,2.4rem)] uppercase leading-none">
                <span className="mr-2 text-nuit/60 tabular-nums">{i + 1}.</span>
                {e.titre}
              </span>
              <span className="mt-2 block max-w-[34ch] text-lg text-papier/90">{e.texte}{avant && e.avantNoel}</span>
            </motion.span>
          </li>
        );
      })}
    </ol>
  );
}

function Coeur() {
  return (
    <svg viewBox="0 0 24 24" className="h-[23px] w-[23px] text-papier drop-shadow-[0_2px_0_#0b0b0b]" fill="currentColor" aria-hidden>
      <path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 6 3.5 4.5 7.2C19.5 16.4 12 21 12 21z" />
    </svg>
  );
}
