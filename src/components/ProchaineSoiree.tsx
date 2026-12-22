"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { track } from "@vercel/analytics";

const SHOTGUN = "https://shotgun.live/events/tsara-friends";
const DEBUT = new Date("2026-12-31T22:00:00+01:00").getTime();
const FIN = new Date("2027-01-01T06:00:00+01:00").getTime();

// La prochaine soirée en billet : l'affiche à gauche, le talon à droite.
// La prévente Shotgun est épuisée (22 déc. 2026) : le talon affiche SOLD OUT et le bouton mène à la liste d'attente Shotgun.
export function ProchaineSoiree() {
  const reduit = useReducedMotion();
  return (
    <div id="prochaine-soiree" className="relative grid scroll-mt-20 overflow-hidden rounded-2xl bg-nuit text-papier md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      {/* L'affiche */}
      <motion.div className="relative p-4 md:p-6" whileHover={reduit ? undefined : "survol"}>
        <motion.span
          className="relative block aspect-[1203/1600] overflow-hidden rounded-md shadow-[0_18px_40px_-14px_rgb(0_0_0/0.8)]"
          initial={{ rotate: -2.5 }}
          variants={{ survol: { rotate: 0, scale: 1.02 } }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
        >
          <Image src="/brand/affiche-v.jpg" alt="L'affiche de TSARA & Friends, 31 décembre 2026 au Grand Bain" fill sizes="(min-width: 768px) 36vw, 92vw" className="object-cover" />
        </motion.span>
      </motion.div>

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

        <p className="mt-7 flex min-h-16 items-center justify-center rounded-xl bg-rouge px-6 font-display text-[clamp(1.6rem,3vw,2.4rem)] uppercase leading-none text-blanc shadow-[0_4px_0_var(--color-papier)]">
          Sold out
        </p>
        <p className="mt-5 font-semibold">Pas de panique : billetterie sur place à 20&nbsp;€, dans la limite de la jauge disponible.</p>
        <a
          href={SHOTGUN}
          target="_blank"
          rel="noopener"
          onClick={() => track("clic_shotgun", { depuis: "liste-attente" })}
          className="mt-5 flex min-h-14 items-center justify-center gap-3 rounded-xl border-2 border-papier px-2 text-center font-affiche text-xl uppercase leading-tight text-papier transition-colors hover:bg-papier hover:text-nuit active:scale-[0.98] md:text-2xl"
        >
          S&apos;inscrire sur liste d&apos;attente
          <svg viewBox="0 0 24 24" className="hidden h-6 w-6 shrink-0 sm:block" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </a>
        <p className="mt-3 text-sm text-papier/75">La liste d&apos;attente, c&apos;est pour les chanceux : si quelqu&apos;un revend sa place, tu pourras peut-être la récupérer.</p>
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
