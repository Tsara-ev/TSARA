import Link from "next/link";
import type { Metadata } from "next";
import { Etoile } from "@/components/Etoile";
import { PiedDePage } from "@/components/PiedDePage";

export const metadata: Metadata = { title: { absolute: "Page introuvable · TSARA" }, robots: { index: false, follow: false } };

export default function PageIntrouvable() {
  return (
    <>
      <main className="grain flex min-h-[80svh] flex-col items-start justify-center bg-nuit px-4 pt-24 pb-16 text-papier md:px-10">
        <p className="flex items-center gap-3 font-affiche text-2xl uppercase text-jaune">
          <Etoile className="h-5 w-5 text-rouge" /> Erreur 404
        </p>
        <h1 className="mt-4 max-w-[12ch] font-display text-[clamp(3rem,11vw,8rem)] leading-[0.88] text-rouge">Mauvaise salle</h1>
        <p className="mt-6 max-w-[44ch] text-lg text-papier/80">Cette page n&apos;existe pas, ou plus. La fête, elle, continue juste à côté.</p>
        <nav aria-label="Liens utiles" className="mt-8 flex flex-wrap gap-3 font-semibold">
          <Link href="/" className="rounded-full bg-rouge px-6 py-3 text-blanc active:scale-[0.97]">Retour à l&apos;accueil</Link>
          <Link href="/#t-shirt" className="rounded-full bg-papier px-6 py-3 text-nuit active:scale-[0.97]">Le t-shirt TSARA X CLA</Link>
          <Link href="/#soirees" className="rounded-full border-2 border-papier/40 px-6 py-3 active:scale-[0.97]">Les soirées</Link>
        </nav>
      </main>
      <PiedDePage />
    </>
  );
}
