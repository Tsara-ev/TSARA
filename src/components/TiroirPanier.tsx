"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { usePanier, maxPour } from "@/lib/panier";
import { PRICE_EUR, RETRAITS } from "@/lib/product";
import { useRetraitRennes } from "@/lib/useRetraitRennes";

export function TiroirPanier() {
  const p = usePanier();
  const rennesOuvert = useRetraitRennes();
  const router = useRouter();
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const fermerRef = useRef<HTMLButtonElement>(null);

  const { ouvert, fermer } = p;
  useEffect(() => {
    if (!ouvert) return;
    fermerRef.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    window.addEventListener("keydown", k);
    document.documentElement.classList.add("lenis-stopped");
    return () => {
      window.removeEventListener("keydown", k);
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, [ouvert, fermer]);

  const payer = async () => {
    setErreur("");
    setChargement(true);
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ items: p.lignes, delivery: p.livraison }),
      });
      const d = await r.json().catch(() => ({}));
      if (d.demo) {
        p.fermer();
        router.push("/commande");
        return;
      }
      if (r.status === 409) p.rafraichirStock(); // quelqu'un a pris la dernière pièce entre-temps
      if (!r.ok || !d.url) throw new Error(d.error ?? "Le paiement n'a pas pu s'ouvrir. Réessaie.");
      window.location.assign(d.url);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur inattendue.");
      setChargement(false);
    }
  };

  return (
    <AnimatePresence>
      {p.ouvert && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={p.fermer}
            aria-hidden
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Ton panier"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col bg-papier text-nuit shadow-[-20px_0_60px_-20px_rgb(0_0_0/0.6)]"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 0.6 }}
            onDragEnd={(_, i) => (i.offset.x > 120 || i.velocity.x > 600) && p.fermer()}
          >
            <div className="flex items-center justify-between border-b-2 border-dashed border-nuit/30 px-5 py-4">
              <h2 className="font-display text-3xl">Panier</h2>
              <button ref={fermerRef} type="button" onClick={p.fermer} className="grid h-11 w-11 place-items-center rounded-full hover:bg-nuit/10" aria-label="Fermer le panier">
                <svg viewBox="0 0 24 24" className="h-5 w-5" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5" data-lenis-prevent>
              {p.lignes.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div>
                    <p className="font-display text-2xl">Rien pour l&apos;instant.</p>
                    <p className="mt-2 text-nuit/70">Le t-shirt t&apos;attend, 40 pièces seulement.</p>
                    <a href="#t-shirt" onClick={p.fermer} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-nuit px-5 font-semibold text-papier">Voir le t-shirt</a>
                  </div>
                </div>
              ) : (
                <>
                <MotDoux pulsation={p.pulsation} />
                <ul className="grid gap-4">
                  <AnimatePresence initial={false}>
                    {p.lignes.map((l) => (
                      <motion.li
                        key={l.size}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                        className="flex gap-4 rounded-xl bg-white p-3 shadow-[0_6px_20px_-12px_rgb(0_0_0/0.4)]"
                      >
                        <div className="grid h-24 w-20 shrink-0 place-items-center rounded-lg bg-papier">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/brand/print-dos.png" alt="" className="h-20 w-auto mix-blend-multiply" />
                        </div>
                        <div className="flex flex-1 flex-col">
                          <p className="font-semibold leading-tight">T-shirt TSARA X CLA</p>
                          <p className="text-sm text-nuit/60">Taille {l.size} · Un peu d&apos;amour</p>
                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center rounded-full border-2 border-nuit/15">
                              <button type="button" className="grid h-9 w-9 place-items-center text-lg active:scale-90" onClick={() => p.changerQte(l.size, l.qty - 1)} aria-label={`Retirer un ${l.size}`}>−</button>
                              <span className="w-6 text-center tabular-nums" aria-live="polite">{l.qty}</span>
                              <button type="button" disabled={l.qty >= maxPour(l.size)} className="grid h-9 w-9 place-items-center text-lg active:scale-90 disabled:opacity-30" onClick={() => p.changerQte(l.size, l.qty + 1)} aria-label={`Ajouter un ${l.size}`}>+</button>
                            </div>
                            <span className="font-semibold tabular-nums">{l.qty * PRICE_EUR} €</span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                </>
              )}

              {p.lignes.length > 0 && (
                <fieldset className="mt-6">
                  <legend className="mb-2 font-affiche text-lg uppercase tracking-wide">Récupération</legend>
                  <div className="grid gap-2">
                    {(rennesOuvert ? (["rennes", "retrait"] as const) : (["retrait"] as const))
                      .map((v) => [v, RETRAITS[v].titre, RETRAITS[v].detail, "0 €"] as const)
                      .map(([v, t, s, prix]) => (
                      <label key={v} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-nuit/15 bg-white px-4 py-2 has-checked:border-nuit has-focus-visible:outline-3 has-focus-visible:outline-rouge">
                        <input type="radio" name="tiroir-livraison" value={v} checked={p.livraison === v} onChange={() => p.setLivraison(v)} className="sr-only" />
                        <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${p.livraison === v ? "border-rouge" : "border-nuit/40"}`}>
                          {p.livraison === v && <span className="h-2.5 w-2.5 rounded-full bg-rouge" />}
                        </span>
                        <span className="flex-1">
                          <span className="block font-semibold">{t}</span>
                          <span className="block text-sm text-nuit/60">{s}</span>
                        </span>
                        <span className="text-sm font-semibold">{prix}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>

            {p.lignes.length > 0 && (
              <div className="border-t-2 border-dashed border-nuit/30 px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="flex items-baseline justify-between">
                  <span className="text-nuit/70">Total</span>
                  <span className="font-display text-3xl tabular-nums">{p.sousTotal} €</span>
                </div>
                <p className="mt-1 text-sm text-nuit/60">100 % des bénéfices vont aux maraudes de CLA Book.</p>
                <motion.button
                  type="button"
                  onClick={payer}
                  disabled={chargement}
                  whileTap={{ scale: 0.97 }}
                  className="mt-4 flex min-h-14 w-full items-center justify-center rounded-xl bg-rouge font-affiche text-xl uppercase tracking-wide text-white disabled:cursor-wait disabled:opacity-80"
                >
                  {chargement ? "Ouverture du paiement…" : "Passer au paiement"}
                </motion.button>
                <p className="mt-2 text-xs text-nuit/60">
                  En payant, tu acceptes nos <a href="/cgv" className="underline">conditions de vente</a>. Tes données :{" "}
                  <a href="/confidentialite" className="underline">confidentialité</a>.
                </p>
                <p role="alert" className="mt-2 min-h-5 text-sm font-semibold text-rouge-sombre">{erreur}</p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

// Le mot doux en tête du panier : merci, et où va l'amour qu'on vient d'y mettre.
function MotDoux({ pulsation }: { pulsation: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15, ease: [0.23, 1, 0.32, 1] }}
      className="mb-5 overflow-hidden rounded-2xl bg-white px-5 pt-4 pb-5 text-center shadow-[0_6px_20px_-12px_rgb(0_0_0/0.4)]"
    >
      <motion.svg
        key={pulsation}
        viewBox="0 0 24 24"
        className="mx-auto h-8 w-8 text-rouge"
        fill="currentColor"
        aria-hidden
        initial={{ scale: 0.6 }}
        animate={{ scale: [0.6, 1.25, 1, 1.12, 1] }}
        transition={{ duration: 0.9, delay: 0.25 }}
      >
        <path d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 6 3.5 4.5 7.2C19.5 16.4 12 21 12 21z" />
      </motion.svg>
      <p className="mt-2 font-display text-2xl leading-none">Merci, du fond du cœur</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/fitiavana-1.png" alt="Fitiavana Kely, un peu d'amour" className="mx-auto mt-3 aspect-[2.4] w-52 object-cover mix-blend-multiply" />
      <p className="text-xs font-semibold uppercase tracking-wide text-rouge">Fitiavana Kely : un peu d&apos;amour</p>
      <div className="mt-3 grid gap-2.5 text-left text-[0.95rem] leading-relaxed text-nuit/80">
        <p>
          Ce t-shirt, c&apos;est plus qu&apos;un vêtement. 100 % des bénéfices partent à CLA Book, marque basée à Madagascar. Avec
          cet argent, CLA Book organise des maraudes : des tournées dans les rues pour apporter des repas aux enfants dans le besoin.
        </p>
        <p>
          Ton geste devient un repas partagé. Et pour un enfant qui en manque peut-être, la preuve que quelqu&apos;un, quelque part,
          pense à lui.
        </p>
        <p className="font-semibold text-nuit">
          C&apos;est ça, la fête comme on l&apos;entend : on prend soin les uns des autres, même de loin. Porte-le fièrement, il raconte
          cette histoire.
        </p>
      </div>
    </motion.div>
  );
}
