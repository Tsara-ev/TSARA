"use client";
import Link from "next/link";
import { useEffect } from "react";
import { motion } from "motion/react";
import { usePanier, CLE_PANIER } from "@/lib/panier";
import { Etoile } from "@/components/Etoile";

export function Merci({ apercu }: { apercu: boolean }) {
  const { vider } = usePanier();
  useEffect(() => {
    // Après un retour de Stripe la page est rechargée : on vide aussi la sauvegarde avant sa restauration.
    try { localStorage.removeItem(CLE_PANIER); } catch {}
    vider();
  }, [vider]);

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-jaune px-6 text-center text-nuit">
      {[...Array(7)].map((_, i) => (
        <motion.span
          key={i}
          className="absolute text-rouge"
          style={{ left: `${8 + i * 13}%`, top: `${15 + ((i * 37) % 70)}%` }}
          initial={{ scale: 0.6, opacity: 0, rotate: -30 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ delay: 0.15 + i * 0.06, type: "spring", stiffness: 300, damping: 16 }}
        >
          <Etoile className={i % 2 ? "h-10 w-10" : "h-16 w-16 text-vert"} />
        </motion.span>
      ))}
      <div className="relative max-w-xl">
        {apercu && <p className="mb-4 inline-block rounded-full bg-nuit px-4 py-1.5 text-sm font-semibold text-jaune">Aperçu : aucun paiement n&apos;a été pris</p>}
        <motion.h1
          className="font-display text-[clamp(3.5rem,12vw,8rem)] leading-[0.85] text-rouge"
          initial={{ scale: 1.3, opacity: 0, rotate: -6 }}
          animate={{ scale: 1, opacity: 1, rotate: -3 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
        >
          Merci
        </motion.h1>
        <p className="mt-6 text-xl">Merci d&apos;en être. Avec ce t-shirt, tu soutiens les maraudes de CLA Book, qui portent des repas aux enfants.</p>
        <p className="mt-2 text-nuit/70">Tu récupères ton t-shirt le 31 décembre, à la soirée TSARA &amp; Friends au Grand Bain (Rennes). Le billet de la soirée est vendu à part. On te recontacte par e-mail ou par téléphone avec les détails.</p>
        <Link href="/" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-nuit px-6 font-semibold text-papier">Retour au site</Link>
      </div>
    </main>
  );
}
