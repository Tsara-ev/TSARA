import Link from "next/link";
import { Lettres } from "./Lettres";
import { Reseaux } from "./Reseaux";

export function PiedDePage() {
  return (
    <footer className="bg-rouge text-nuit">
      <div className="lamba h-4" aria-hidden />
      <div className="px-4 pt-10 md:px-10">
        <p className="font-display text-[clamp(4rem,21vw,20rem)] leading-[0.78] tracking-[-0.02em]"><Lettres texte="TSARA" /></p>
      </div>
      <div className="flex flex-col gap-4 px-4 pt-8 md:flex-row md:items-center md:gap-6 md:px-10">
        <p className="font-affiche text-2xl uppercase leading-none">Suis-nous</p>
        <Reseaux />
      </div>
      <div className="flex flex-col gap-2 px-4 pt-6 pb-28 text-sm md:pb-10 font-semibold md:flex-row md:justify-between md:px-10">
        <p>La fête comme on l&apos;entend · Rennes · <Link href="/charte" className="underline">Notre charte</Link></p>
        <p>T-shirt TSARA X CLA · Collection 2027 « Un peu d&apos;amour » de CLA Book</p>
        <p>
          © 2026 TSARA · <Link href="/mentions-legales" className="underline">Mentions légales</Link> ·{" "}
          <Link href="/confidentialite" className="underline">Confidentialité</Link> · <Link href="/cgv" className="underline">CGV</Link>
        </p>
      </div>
    </footer>
  );
}
