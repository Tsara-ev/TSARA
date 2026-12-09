"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { usePanier } from "@/lib/panier";
import { PRICE_EUR } from "@/lib/product";

// Aperçu fidèle du passage chez Stripe, tant que les clés ne sont pas branchées.
export function ApercuPaiement() {
  const p = usePanier();
  const router = useRouter();

  return (
    <main className="min-h-dvh bg-papier px-4 pt-24 pb-16 text-nuit md:px-10">
      <div className="mx-auto max-w-[1000px]">
        <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-jaune px-4 py-2 text-sm font-semibold">
          Aperçu : le paiement sécurisé Stripe sera branché ici. Aucun paiement n&apos;est pris.
        </p>
        <div className="grid gap-10 md:grid-cols-[1fr_1.1fr]">
          <section aria-labelledby="recap">
            <h1 id="recap" className="font-display text-4xl leading-none md:text-5xl">Ta commande</h1>
            {p.lignes.length === 0 ? (
              <p className="mt-6">Ton panier est vide. <Link href="/#t-shirt" className="font-semibold underline">Retour au t-shirt</Link></p>
            ) : (
              <ul className="mt-6 grid gap-3">
                {p.lignes.map((l) => (
                  <li key={l.size} className="flex items-center justify-between rounded-xl bg-white p-4">
                    <span>T-shirt TSARA X CLA · {l.size} × {l.qty}</span>
                    <span className="font-semibold tabular-nums">{l.qty * PRICE_EUR} €</span>
                  </li>
                ))}
                <li className="flex items-center justify-between px-4 text-nuit/70">
                  <span>{p.livraison === "retrait" ? "Retrait à Rennes" : "Envoi postal"}</span>
                  <span>{p.livraison === "retrait" ? "0 €" : "tarif à venir"}</span>
                </li>
                <li className="flex items-baseline justify-between border-t-2 border-dashed border-nuit/30 px-4 pt-3">
                  <span>Total</span>
                  <span className="font-display text-3xl tabular-nums">{p.sousTotal} €</span>
                </li>
              </ul>
            )}
          </section>

          <section aria-label="Paiement" className="rounded-2xl bg-white p-6 shadow-[0_20px_50px_-30px_rgb(0_0_0/0.5)]">
            <fieldset disabled className="grid gap-4 opacity-90">
              <Champ label="E-mail" placeholder="toi@exemple.fr" />
              {p.livraison === "envoi" && <Champ label="Adresse de livraison" placeholder="Rue, code postal, ville" />}
              <Champ label="Téléphone (pour le retrait)" placeholder="06 00 00 00 00" />
              <Champ label="Carte" placeholder="Saisie sécurisée par Stripe" />
            </fieldset>
            <motion.button
              type="button"
              disabled={p.lignes.length === 0}
              whileTap={{ scale: 0.97 }}
              onClick={() => router.push("/merci?apercu=1")}
              className="mt-6 flex min-h-14 w-full items-center justify-center rounded-xl bg-rouge font-affiche text-xl uppercase tracking-wide text-white disabled:opacity-40"
            >
              Simuler le paiement · {p.sousTotal} €
            </motion.button>
            <p className="mt-3 text-center text-sm text-nuit/60">Paiement chiffré, géré par Stripe. Tes données bancaires ne passent jamais par TSARA.</p>
          </section>
        </div>
      </div>
    </main>
  );
}

function Champ({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      {label}
      <input placeholder={placeholder} className="min-h-12 rounded-lg border-2 border-nuit/15 bg-papier px-3 text-base font-normal placeholder:text-nuit/40" />
    </label>
  );
}
