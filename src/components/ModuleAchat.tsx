"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { track } from "@vercel/analytics";
import { Tee3D, type TeeCommande } from "./Tee3D";
import { Coeurs } from "./Coeurs";
import { Etoile } from "./Etoile";
import { FilmTshirt } from "./FilmTshirt";
import { usePanier } from "@/lib/panier";
import { PRICE_EUR, SIZES, EDITION, type Size } from "@/lib/product";
import { useAvantNoel } from "@/lib/useAvantNoel";

export function ModuleAchat({ stockServeur }: { stockServeur: Record<Size, number> | null }) {
  const reduit = useReducedMotion();
  const { ajouter, ouvrir, stock: stockVivant, stockCharge } = usePanier();
  // Jamais de chiffre faux : le stock rendu avec la page, puis le stock frais ; rien tant qu'aucun n'est connu.
  const stockAffiche = stockCharge ? stockVivant : stockServeur;
  const restant = stockAffiche ? SIZES.reduce((a, s) => a + stockAffiche[s], 0) : null;
  const [rangee, animerRangee] = useAnimate<HTMLDivElement>();
  const avant = useAvantNoel();
  const [taille, setTaille] = useState<Size | null>(null);
  const [erreur, setErreur] = useState("");
  const tee = useRef<TeeCommande | null>(null);
  const [vol, setVol] = useState<Vol | null>(null);
  const [gerbe, setGerbe] = useState<{ rect: DOMRect; id: number } | null>(null);

  const ajouterAuPanier = () => {
    if (!taille) {
      setErreur("Choisis d'abord ta taille, juste au-dessus.");
      // Les languettes rebondissent et la première taille dispo prend le focus.
      rangee.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus();
      if (!reduit && rangee.current) animerRangee(rangee.current, { y: [0, -10, 0, -4, 0] }, { duration: 0.45, ease: "easeOut" });
      return;
    }
    if (stockAffiche?.[taille] === 0) {
      setErreur(`Le ${taille} est épuisé. Choisis une autre taille.`);
      return;
    }
    if (vol) return; // un t-shirt est déjà en l'air
    track("ajout_panier", { taille });
    const depart = reduit ? null : tee.current?.envoler();
    const cible = document.querySelector("[data-cible-panier]")?.getBoundingClientRect();
    if (!depart || !cible) {
      ajouter(taille);
      ouvrir();
      return;
    }
    // Le t-shirt quitte le mannequin et file dans le panier ; il compte à l'arrivée.
    setVol({ ...depart, cible, taille, id: Date.now() });
  };

  const atterrir = (v: Vol) => {
    ajouter(v.taille);
    setVol(null);
    // Le panier répond par une gerbe de cœurs : merci.
    const id = Date.now();
    setGerbe({ rect: v.cible, id });
    setTimeout(() => setGerbe((g) => (g?.id === id ? null : g)), 2000);
    setTimeout(() => tee.current?.poser(), 350);
    setTimeout(ouvrir, 1300);
  };

  return (
    <section id="t-shirt" className="relative scroll-mt-16 bg-nuit px-4 py-20 md:px-10 md:py-28" aria-labelledby="achat-titre">
      <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="relative">
          <Tee3D commande={tee} />
          {vol && createPortal(<Envol vol={vol} onFini={() => atterrir(vol)} />, document.body)}
          {gerbe && createPortal(<Coeurs key={gerbe.id} origine={gerbe.rect} />, document.body)}
        </div>

        {/* Sous lg (une seule colonne), le prix, les tailles et le bouton passent avant la description. */}
        <div className="flex flex-col">
          <p className="mb-4 font-affiche text-2xl uppercase text-rouge">Le projet du moment</p>
          <h2 id="achat-titre" className="font-display text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.92] text-papier">
            TSARA X CLA
            <span className="block text-rouge">Un peu d&apos;amour</span>
          </h2>
          <a
            href="https://www.instagram.com/cla.book/"
            target="_blank"
            rel="noopener"
            className="mt-5 inline-flex items-center gap-3 self-start text-sm font-semibold text-papier/70 transition-colors hover:text-papier"
          >
            En collaboration avec
            <Image src="/brand/cla-logo-blanc.png" alt="CLA Book" width={316} height={248} className="h-12 w-auto" />
          </a>
          <p className="mt-5 max-w-[46ch] text-lg text-papier/80 max-lg:order-1 max-lg:mt-8">
            Designé par TSARA pour « Un peu d&apos;amour », la collection 2027 de CLA Book, marque indépendante basée à Madagascar. Un t-shirt blanc : devant, TSARA en grand et en rouge, signé « Limited edition TSARA x CLA » ; au dos, une photo de foule en noir et blanc sous une rangée d&apos;étoiles rouges, et la calligraphie « Fitiavana Kely » : « un peu d&apos;amour » en malgache. Édition limitée à {EDITION} pièces. Et 100 % des bénéfices partent aux maraudes de CLA Book, qui vont porter des repas aux enfants dans le besoin.
          </p>
          <p className="mt-3 max-w-[46ch] text-lg font-semibold text-papier max-lg:order-1">
            {avant
              ? "Une idée de cadeau qui fait du bien : à Rennes, tu peux le récupérer en main propre avant le 25 décembre."
              : "Une idée de cadeau qui fait du bien : tu le récupères en main propre à Rennes, ou le 31 décembre au Grand Bain."}
          </p>

          <div className="mt-7 flex items-end gap-4">
            <span className="whitespace-nowrap font-display text-6xl leading-none text-papier">{PRICE_EUR} €</span>
            <span className="pb-1 text-sm text-papier/60">t-shirt blanc, tirage rouge et noir devant et dos</span>
          </div>
          {/* Compteur calculé depuis le stock réel (somme des tailles restantes). */}
          <p className="mt-3 min-h-7 font-affiche text-xl uppercase tracking-wide text-papier/85">
            {restant === null ? (
              <span aria-hidden className="block h-7 w-48 rounded bg-papier/10" />
            ) : (
              <>
                <span className="tabular-nums text-papier">{restant}</span> sur {EDITION} encore dispo
              </>
            )}
          </p>

          {/* Les languettes du flyer : on arrache sa taille */}
          <fieldset id="taille" className="mt-6 scroll-mt-24">
            <legend className="mb-3 font-affiche text-xl uppercase tracking-wide">Ta taille</legend>
            <div ref={rangee} className="grid grid-cols-4 border-t-2 border-dashed border-papier/50">
              {SIZES.map((s) => {
                const stock = stockAffiche ? stockAffiche[s] : null;
                const choisi = taille === s;
                return (
                  <label key={s} className="relative cursor-pointer border-r-2 border-dashed border-papier/50 last:border-r-0">
                    <input
                      type="radio"
                      name="taille"
                      value={s}
                      checked={choisi}
                      disabled={stock === 0}
                      onChange={() => {
                        setTaille(s);
                        setErreur("");
                        tee.current?.sauter();
                      }}
                      className="peer sr-only"
                    />
                    <motion.span
                      className="flex h-28 origin-top flex-col items-center justify-center gap-1 rounded-b-lg peer-focus-visible:outline-3 peer-focus-visible:outline-jaune"
                      animate={
                        choisi
                          ? { y: reduit ? 0 : 12, rotate: reduit ? 0 : -4, backgroundColor: "#e8191f", color: "#ffffff" }
                          : { y: 0, rotate: 0, backgroundColor: "rgba(232,25,31,0)", color: "#f6f3ec" }
                      }
                      whileHover={choisi ? undefined : { y: 4 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 420, damping: 20 }}
                    >
                      <span className="font-affiche text-4xl leading-none">{s}</span>
                      {stock === null ? (
                        <span aria-hidden className="block h-4 w-12 rounded bg-papier/15" />
                      ) : (
                        <span className="text-xs tabular-nums opacity-80">{stock === 0 ? "épuisé" : `${stock} pièces`}</span>
                      )}
                    </motion.span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <motion.button
            type="button"
            onClick={ajouterAuPanier}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="mt-9 flex min-h-16 w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-rouge px-6 font-affiche text-2xl uppercase tracking-wide text-white shadow-[0_12px_30px_-12px_rgb(232_25_31/0.8)] transition-colors duration-200 hover:bg-[#f0262c]"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={taille ?? "aucune"}
                initial={{ y: 22, opacity: 0, filter: "blur(4px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -22, opacity: 0, filter: "blur(4px)" }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                className="flex items-center gap-3"
              >
                <Etoile className="h-5 w-5 text-jaune" />
                {taille ? `Ajouter le ${taille} · ${PRICE_EUR} €` : "Choisis ta taille"}
              </motion.span>
            </AnimatePresence>
          </motion.button>
          <p role="alert" aria-live="polite" className="mt-3 min-h-6 text-sm font-semibold text-jaune">{erreur}</p>

          <ul className="mt-1 grid gap-2 text-sm text-papier/70 sm:grid-cols-3">
            <li className="flex items-center gap-2"><Cadenas /> Paiement sécurisé Stripe</li>
            <li className="flex items-center gap-2"><Coeur /> 100 % pour CLA Book</li>
            <li className="flex items-center gap-2"><Colis /> {avant ? "À Rennes avant Noël ou le 31 déc." : "À Rennes en main propre ou au Grand Bain le 31"}</li>
          </ul>
        </div>
      </div>
      <FilmTshirt />
    </section>
  );
}

type Vol = { src: string; rect: DOMRect; cible: DOMRect; taille: Size; id: number };

// Le t-shirt photographié sur le mannequin décrit un arc jusqu'au bouton Panier :
// il monte, tourne sur lui-même, rapetisse et plonge dedans.
function Envol({ vol, onFini }: { vol: Vol; onFini: () => void }) {
  const { rect, cible } = vol;
  const dx = cible.left + cible.width / 2 - (rect.left + rect.width / 2);
  const dy = cible.top + cible.height / 2 - (rect.top + rect.height / 2);
  const echelle = Math.max(28 / rect.width, 0.04);
  return (
    <motion.img
      key={vol.id}
      src={vol.src}
      alt=""
      aria-hidden
      className="pointer-events-none fixed z-[60] select-none drop-shadow-[0_18px_30px_rgba(0,0,0,0.55)]"
      style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height, transformOrigin: "50% 50%" }}
      initial={{ x: 0, y: 0, scale: 1, rotate: 0 }}
      animate={{
        x: [0, dx * 0.25, dx * 0.8, dx],
        y: [0, -Math.min(140, rect.top + 40), dy - 40, dy],
        scale: [1, 0.78, 0.22, echelle],
        rotate: [0, -10, 14, 0],
        opacity: [1, 1, 1, 0.2],
      }}
      transition={{ duration: 1.05, times: [0, 0.3, 0.82, 1], ease: [0.45, 0, 0.2, 1] }}
      onAnimationComplete={onFini}
    />
  );
}

const ic = "h-4 w-4 shrink-0 text-rouge";
function Cadenas() {
  return (<svg viewBox="0 0 24 24" className={ic} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>);
}
function Coeur() {
  return (<svg viewBox="0 0 24 24" className={ic} fill="currentColor" aria-hidden><path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 6 3.5 4.5 7.2C19.5 16.4 12 21 12 21z" /></svg>);
}
function Colis() {
  return (<svg viewBox="0 0 24 24" className={ic} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" /><path d="M3 7.5 12 12l9-4.5M12 12v9" /></svg>);
}
