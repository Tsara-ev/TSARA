import Image from "next/image";
import Link from "next/link";
import { Defile } from "./Defile";

// Bandeau rouge + défilé « TSARA », repris du carrousel « Consentement » (Instagram, 4 octobre 2026).
export function BandeauCharte({ bas = false }: { bas?: boolean }) {
  return (
    <div aria-hidden className={`flex flex-col ${bas ? "flex-col-reverse" : ""}`}>
      <div className="h-8 bg-rouge md:h-12" />
      <Defile mots={["TSARA", "TSARA", "TSARA", "TSARA"]} inverse={bas} duree={28} className="py-2 font-display text-2xl text-rouge md:text-3xl" />
    </div>
  );
}

export function Signature({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/brand/avec-sincerite.png"
      alt="Avec sincérité"
      width={900}
      height={355}
      className={className}
    />
  );
}

// Bloc d'accueil : la charte en une phrase, lien vers la page complète.
export function Charte() {
  return (
    <section id="charte" aria-labelledby="charte-titre" className="scroll-mt-16 bg-blanc text-nuit">
      <BandeauCharte />
      <div className="mx-auto grid max-w-[1240px] gap-10 px-4 py-20 md:grid-cols-[1.4fr_1fr] md:items-end md:px-10 md:py-28">
        <div>
          <p className="font-affiche text-2xl uppercase text-rouge">Notre charte</p>
          <h2 id="charte-titre" className="mt-4 max-w-[20ch] text-[clamp(1.8rem,4vw,3rem)] font-semibold leading-[1.1]">
            Racisme, homophobie, transphobie, violences sexistes et sexuelles : rien de tout ça n&apos;a sa place dans nos soirées.
          </h2>
          <p className="mt-6 font-display text-[clamp(3rem,9vw,7rem)] leading-[0.9] text-rouge">Ça dégage.</p>
        </div>
        <div className="flex flex-col items-start gap-8">
          <p className="max-w-[38ch] text-lg">
            TSARA rassemble la danse, l&apos;amusement et la rencontre avec l&apos;autre, dans le respect de chacun. C&apos;est la base, et elle ne se négocie pas.
          </p>
          <Link
            href="/charte"
            className="inline-flex min-h-12 items-center gap-3 rounded-full bg-nuit px-6 font-semibold text-blanc transition-transform duration-150 ease-out hover:bg-rouge active:scale-[0.97]"
          >
            Lire la charte
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
          <Signature className="h-auto w-56 md:w-64" />
        </div>
      </div>
      <BandeauCharte bas />
    </section>
  );
}
