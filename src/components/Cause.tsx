import Image from "next/image";
import { Etoile } from "./Etoile";

const ETAPES = [
  { titre: "Tu prends ton t-shirt", texte: "30 €, une des 40 pièces de l'édition TSARA X CLA." },
  { titre: "L'argent part à Madagascar", texte: "Directement à CLA Book, marque indépendante basée là-bas." },
  { titre: "Des repas pour les enfants", texte: "CLA Book organise elle-même des maraudes et distribue les repas." },
];

// Le lambahoany : bordure imprimée, motif central, proverbe en bande basse.
export function Cause() {
  return (
    <section id="cause" aria-labelledby="cause-titre" className="relative scroll-mt-16 bg-rouge text-papier">
      <div className="lamba h-5" aria-hidden />
      <div className="mx-auto max-w-[1240px] px-4 py-20 md:px-10 md:py-28">
        <h2 id="cause-titre" className="max-w-[14ch] font-display text-[clamp(2.6rem,7vw,6rem)] leading-[0.9]">
          Où va ton argent
        </h2>
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {ETAPES.map((e, i) => (
            <li key={e.titre} className="relative flex gap-4 md:flex-col">
              <span className="flex items-center gap-3 md:w-full" aria-hidden>
                <Etoile className="h-10 w-10 shrink-0 text-nuit" />
                {i < ETAPES.length - 1 && <span className="hidden h-[3px] flex-1 bg-nuit md:block" />}
              </span>
              <span>
                <span className="block font-affiche text-[clamp(1.6rem,2.6vw,2.4rem)] uppercase leading-none">{e.titre}</span>
                <span className="mt-2 block max-w-[34ch] text-lg text-papier/90">{e.texte}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col items-center gap-4 bg-papier px-4 py-8 text-nuit md:flex-row md:justify-center md:gap-10">
        <Image src="/brand/fitiavana-1.png" alt="Fitiavana kely, en calligraphie" width={900} height={600} className="h-24 w-auto mix-blend-multiply md:h-32" />
        <p className="font-affiche text-[clamp(1.4rem,2.6vw,2.2rem)] uppercase leading-none">
          « Un peu d&apos;amour »
          <span className="mt-1 block font-sans text-base font-normal normal-case text-nuit/70">La collection 2027 de CLA Book</span>
        </p>
      </div>
      <div className="lamba h-5" aria-hidden />
    </section>
  );
}
