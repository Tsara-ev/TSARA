import Image from "next/image";
import { Eclat, Etoile } from "./Etoile";
import { Defile } from "./Defile";
import { EntreeAffiche } from "./EntreeAffiche";
import { FenetreCouleur } from "./FenetreCouleur";
import { Lettres } from "./Lettres";

const GENRES = ["Afro", "Shatta", "Bouyon", "Dancehall", "Salegy", "Zouk", "Konpa"];

// Premier écran : l'affiche Grand Bain, en vrai site.
export function Affiche() {
  return (
    <section aria-labelledby="titre-tsara" className="relative flex min-h-[100svh] flex-col bg-nuit">
      <div className="grid flex-1 grid-rows-[auto_1fr] md:grid-cols-[minmax(0,19%)_minmax(0,1fr)_64px] md:grid-rows-1">
        {/* Colonne verticale de l'affiche */}
        <div className="grain relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-jaune to-ocre px-4 pt-20 pb-3 md:px-0 md:pt-0 md:pb-0">
          <p className="font-affiche text-[clamp(1.6rem,7vw,2.4rem)] leading-[0.9] uppercase text-nuit md:rotate-180 md:text-[clamp(2.6rem,6.2vh,5.4rem)] md:[writing-mode:vertical-rl]">
            La fête <Etoile className="inline h-[0.6em] w-[0.6em] align-middle text-rouge" /> comme on l&apos;entend
          </p>
        </div>

        {/* La photo de foule, bichromie, avec TSARA en surimpression */}
        <div className="relative min-h-[62svh] overflow-hidden md:min-h-0">
          <div className="bichromie grain absolute inset-0">
            <Image
              src="/photos/soiree-2026-10-09-15.jpg"
              alt="Le DJ bras ouverts sous la banderole TSARA, soirée du 9 octobre 2026 à Rennes"
              fill
              priority
              sizes="(min-width: 768px) 78vw, 100vw"
              className="object-cover object-[50%_30%]"
            />
          </div>
          <div className="trame pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply" aria-hidden />

          <EntreeAffiche>
            <Eclat className="pointer-events-none absolute left-[2%] top-[18%] w-[78%] max-w-[760px] text-rouge/90 mix-blend-multiply" />
            <FenetreCouleur src="/photos/soiree-2026-10-09-15.jpg" sizes="(min-width: 768px) 78vw, 100vw" className="object-cover object-[50%_30%]" />
            <h1 id="titre-tsara" className="absolute left-[4%] top-[30%] font-display text-[clamp(3.4rem,12.5vw,12rem)] leading-[0.8] text-vert lettre-affiche">
              <Lettres texte="TSARA" />
            </h1>
            <p className="absolute left-[5%] top-[calc(30%+clamp(3.1rem,10.5vw,10.5rem))] max-w-[28ch] rounded-md bg-nuit px-3 py-2 font-affiche text-[clamp(1rem,1.8vw,1.5rem)] uppercase leading-tight text-papier">
              La fête comme on l&apos;entend
            </p>
          </EntreeAffiche>

          {/* Sticker d'affiche : l'offre du moment, cliquable */}
          <a
            href="#t-shirt"
            className="group absolute right-[5%] bottom-[8%] grid aspect-[1.35] w-[clamp(12.5rem,24vw,19rem)] -rotate-8 place-items-center rounded-[50%] border-[3px] border-nuit bg-etoile text-center text-nuit shadow-[0_14px_30px_-12px_rgb(0_0_0/0.7)] transition-transform duration-200 ease-out hover:-rotate-4 hover:scale-[1.03] active:scale-[0.97]"
          >
            <span className="px-4">
              <span className="block font-affiche text-[clamp(1.3rem,2.3vw,2rem)] uppercase leading-none">Nouveau !</span>
              <span className="mt-1 block text-sm font-bold leading-tight">Le t-shirt TSARA X CLA</span>
              <span className="mt-1 block font-display text-[clamp(1.4rem,2.4vw,2rem)] leading-none">30 €</span>
              <span className="mt-1.5 block text-xs font-bold uppercase leading-tight">40 pièces · 100 % pour CLA Book</span>
            </span>
          </a>
        </div>

        {/* Colonne d'étoiles vertes */}
        <div className="hidden flex-col items-center justify-around bg-nuit py-24 md:flex" aria-hidden>
          {[...Array(9)].map((_, i) => (
            <Etoile key={i} className="h-7 w-7 text-etoile" />
          ))}
        </div>
      </div>

      <div className="bg-nuit py-3 font-affiche text-[clamp(1.2rem,2.4vw,2rem)] uppercase text-jaune">
        <Defile mots={GENRES} duree={40} />
      </div>
      <div className="bg-rouge py-2 font-display text-[clamp(1.6rem,3.6vw,3rem)] text-nuit">
        <Defile mots={["Avec sincérité", "Comme en famille", "Sans frontières", "On prend soin les uns des autres"]} duree={36} inverse />
      </div>
    </section>
  );
}
