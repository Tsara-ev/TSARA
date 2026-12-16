"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { track } from "@vercel/analytics";
import { Etoile } from "./Etoile";

const SHOTGUN = "https://shotgun.live/events/tsara-friends";
const DEBUT = new Date("2026-12-31T22:00:00+01:00").getTime();
const FIN = new Date("2027-01-01T06:00:00+01:00").getTime();

// La prochaine soirée en billet : l'affiche à gauche, le talon à droite.
// On arrache le talon pour prendre sa place (la page Shotgun s'ouvre en même temps).
export function ProchaineSoiree() {
  const reduit = useReducedMotion();
  const [arrache, setArrache] = useState(0);
  return (
    <div id="prochaine-soiree" className="relative grid scroll-mt-20 overflow-hidden rounded-2xl bg-nuit text-papier md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      {/* L'affiche */}
      <motion.a
        href={SHOTGUN}
        target="_blank"
        rel="noopener"
        aria-label="L'affiche de TSARA & Friends, 31 décembre 2026 au Grand Bain. Ouvrir la billetterie"
        onClick={() => track("clic_shotgun", { depuis: "affiche" })}
        className="relative block p-4 md:p-6"
        whileHover={reduit ? undefined : "survol"}
      >
        <motion.span
          className="relative block aspect-[1203/1600] overflow-hidden rounded-md shadow-[0_18px_40px_-14px_rgb(0_0_0/0.8)]"
          initial={{ rotate: -2.5 }}
          variants={{ survol: { rotate: 0, scale: 1.02 } }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
        >
          <Image src="/brand/affiche-v.jpg" alt="" fill sizes="(min-width: 768px) 36vw, 92vw" className="object-cover" />
        </motion.span>
      </motion.a>

      {/* Le talon */}
      <div className="relative border-t-2 border-dashed border-papier/30 p-6 md:border-l-2 md:border-t-0 md:p-10">
        <Encoche className="-top-3 left-[-12px] md:-left-3 md:top-[-12px]" />
        <Encoche className="-top-3 right-[-12px] md:-left-3 md:bottom-[-12px] md:right-auto md:top-auto" />

        <p className="font-affiche text-2xl uppercase text-jaune">Prochaine soirée</p>
        <p className="mt-1 font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-[0.95]">31 décembre 2026</p>
        <p className="mt-2 font-affiche text-[clamp(2rem,3.4vw,2.8rem)] uppercase leading-none text-rouge">TSARA &amp; Friends</p>
        <p className="mt-3 font-semibold">Au Grand Bain, Rennes · de 22h à 6h</p>
        <p className="mt-2 max-w-[46ch] text-papier/75">Une édition spéciale : le crew partage les platines avec deux amis proches, Soas et Heatfool.</p>

        <CompteARebours />

        <motion.a
          href={SHOTGUN}
          target="_blank"
          rel="noopener"
          // Le lien natif ouvre Shotgun tout de suite (pas de bloqueur de pop-up) ; le talon se détache en même temps.
          onClick={() => {
            track("clic_shotgun", { depuis: "talon" });
            setArrache((n) => n + 1);
          }}
          className="group relative mt-7 flex min-h-16 items-stretch overflow-visible font-affiche text-2xl uppercase text-blanc"
        >
          <span className="flex flex-1 items-center justify-center gap-3 rounded-l-xl bg-rouge px-6 shadow-[0_4px_0_var(--color-papier)] transition-colors group-hover:bg-[#f0262c]">
            Prendre ma place
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
          {/* Le talon détachable : il se soulève au survol et s'arrache au clic */}
          <motion.span
            aria-hidden
            className="grid w-16 origin-top-left place-items-center rounded-r-xl border-l-2 border-dashed border-nuit/50 bg-rouge shadow-[0_4px_0_var(--color-papier)]"
            initial={false}
            animate={arrache && !reduit ? { x: [0, 8, 16], y: [0, 4, 30], rotate: [0, 9, 18], opacity: [1, 1, 0] } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
            whileHover={reduit ? undefined : { rotate: 7, x: 3 }}
            transition={arrache ? { duration: 0.38, times: [0, 0.35, 1], ease: [0.45, 0, 0.2, 1] } : { type: "spring", stiffness: 400, damping: 18 }}
            onAnimationComplete={() => arrache && setTimeout(() => setArrache(0), 400)}
          >
            <Etoile className="h-6 w-6 text-jaune" />
          </motion.span>
        </motion.a>
        <p className="mt-3 text-center text-sm text-papier/60">Billetterie sur Shotgun · places limitées</p>
      </div>
    </div>
  );
}

function Encoche({ className }: { className: string }) {
  return <span aria-hidden className={`absolute z-10 h-6 w-6 rounded-full bg-papier ${className}`} />;
}

// Compte à rebours réel jusqu'au 31 décembre, 22h. Rien n'est affiché avant le montage (pas d'écart serveur/client).
function CompteARebours() {
  const [maintenant, setMaintenant] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'heure n'existe qu'au montage (pas d'écart serveur/client)
    setMaintenant(Date.now());
    const t = setInterval(() => setMaintenant(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (maintenant === null || maintenant >= FIN) return <div className="mt-6 h-[88px]" aria-hidden />;
  if (maintenant >= DEBUT) return <p className="mt-6 font-affiche text-3xl uppercase text-jaune">C&apos;est maintenant, on t&apos;attend.</p>;
  const s = Math.floor((DEBUT - maintenant) / 1000);
  const cases: [number, string][] = [
    [Math.floor(s / 86400), "jours"],
    [Math.floor(s / 3600) % 24, "heures"],
    [Math.floor(s / 60) % 60, "min"],
    [s % 60, "sec"],
  ];
  return (
    <div className="mt-6" role="timer" aria-label={`Plus que ${cases[0][0]} jours et ${cases[1][0]} heures avant la soirée`}>
      <div className="grid max-w-[360px] grid-cols-4 gap-2" aria-hidden>
        {cases.map(([v, l]) => (
          <div key={l} className="rounded-lg bg-papier/10 py-2 text-center">
            <Chiffre valeur={String(v).padStart(2, "0")} />
            <span className="block text-xs uppercase tracking-wide text-papier/60">{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Chiffre({ valeur }: { valeur: string }) {
  const reduit = useReducedMotion();
  return (
    <span className="relative block h-10 overflow-hidden font-display text-3xl leading-10 tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={valeur}
          className="block"
          initial={reduit ? false : { y: "-100%" }}
          animate={{ y: 0 }}
          exit={reduit ? undefined : { y: "100%" }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
        >
          {valeur}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
