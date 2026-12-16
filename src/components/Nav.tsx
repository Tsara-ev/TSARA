"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, AnimatePresence, animate, useReducedMotion } from "motion/react";
import { usePanier } from "@/lib/panier";
import { HYMNE } from "@/lib/sons";

export function Nav() {
  const { nombre, ouvrir, pulsation } = usePanier();
  const sac = useRef<HTMLButtonElement>(null);
  const reduit = useReducedMotion();
  // Le panier encaisse le t-shirt qui arrive : il se tasse, puis rebondit.
  useEffect(() => {
    if (!pulsation || reduit || !sac.current) return;
    animate(sac.current, { scale: [1, 0.86, 1.12, 1], rotate: [0, -6, 4, 0] }, { duration: 0.5, ease: "easeOut" });
  }, [pulsation, reduit]);
  return (
    <header className="fixed inset-x-0 top-0 z-40 max-md:bg-nuit/80 max-md:backdrop-blur-md">
      <nav aria-label="Principal" className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:px-8">
        <Link href="/" className="font-display text-2xl text-rouge [text-shadow:0_1px_0_#000] md:text-3xl" aria-label="TSARA, accueil">
          TSARA
        </Link>
        <div className="flex items-center gap-1 rounded-full bg-nuit/85 p-1 text-sm font-semibold backdrop-blur-md md:gap-2">
          <Link href="/#t-shirt" className="flex min-h-11 items-center whitespace-nowrap rounded-full bg-rouge px-2.5 text-white hover:bg-[#f0262c] sm:px-4">
            <span className="sm:hidden">T-shirt</span>
            <span className="hidden sm:inline">Le t-shirt</span>
          </Link>
          {/* Sur téléphone, « Soirées » n'a pas la place : la prochaine date mène droit au billet. */}
          <Link href="/#prochaine-soiree" className="flex min-h-11 items-center rounded-full px-2 tabular-nums hover:bg-papier/10 sm:hidden">
            31.12<span className="sr-only">, la prochaine soirée</span>
          </Link>
          <Link href="/#soirees" className="hidden rounded-full px-4 py-2.5 hover:bg-papier/10 sm:block">Soirées</Link>
          <Link href="/#tsara" className="hidden rounded-full px-4 py-2.5 hover:bg-papier/10 md:block">TSARA</Link>
          {HYMNE && <Link href="/#hymne" className="hidden rounded-full px-4 py-2.5 hover:bg-papier/10 md:block">Hymne</Link>}
          <Link href="/charte" className="hidden rounded-full px-4 py-2.5 hover:bg-papier/10 md:block">Charte</Link>
          <button
            ref={sac}
            data-cible-panier
            type="button"
            onClick={ouvrir}
            className="relative flex min-h-11 items-center gap-2 rounded-full bg-papier px-4 text-nuit active:scale-[0.97]"
            aria-label={`Ouvrir le panier, ${nombre} article${nombre > 1 ? "s" : ""}`}
          >
            <Sac />
            {/* Sous 400 px, le mot cède sa place au lien 31.12 (le bouton garde son nom accessible). */}
            <span className="max-[399px]:hidden">Panier</span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={pulsation + "-" + nombre}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 22 }}
                className="grid h-6 min-w-6 place-items-center rounded-full bg-rouge px-1.5 text-xs tabular-nums text-white"
              >
                {nombre}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </nav>
    </header>
  );
}

function Sac() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
      <path d="M5 8h14l-1.2 12H6.2z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
