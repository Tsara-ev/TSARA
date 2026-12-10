import Image from "next/image";
import { Etoile } from "./Etoile";

const ETAPES = [
  {
    titre: "Tu choisis ton t-shirt",
    texte: "Une des 40 pièces de l'édition TSARA X CLA. À partir de là, ton argent ne prend qu'une seule direction.",
  },
  {
    titre: "Tout part à Madagascar",
    texte: "100 % des bénéfices vont à CLA Book, marque indépendante basée à Madagascar. TSARA n'en garde rien.",
  },
  {
    titre: "Un repas tendu à un enfant",
    texte: "Avec cet argent, CLA Book organise ses maraudes et va elle-même à la rencontre des enfants, un repas après l'autre. La prochaine : le 25 décembre 2026, jour de Noël, à Antananarivo.",
  },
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
        <p className="mt-6 max-w-[52ch] text-lg text-papier/90">
          Ce t-shirt, tu le porteras à nos soirées, en ville, chez toi. Mais il compte surtout loin d&apos;ici, pour des enfants qui ne te
          croiseront jamais et qui recevront quand même un repas grâce à toi. CLA Book met dans sa marque le même amour qu&apos;on met dans
          nos soirées. Leur film « Un peu d&apos;amour », tourné à Madagascar, le dit mieux que nous.
        </p>
        <a
          href="https://www.instagram.com/reel/DewsANusGNy/"
          target="_blank"
          rel="noopener"
          className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-full bg-nuit px-6 font-semibold text-papier transition-transform duration-150 ease-out hover:bg-papier hover:text-nuit active:scale-[0.97]"
        >
          Voir le film de la campagne
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </a>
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
        <p className="mt-16 max-w-[30ch] font-affiche text-[clamp(1.8rem,3.6vw,3rem)] uppercase leading-[1.2]">
          Ici, tu portes un t-shirt. Là-bas, des enfants reçoivent un repas. C&apos;est le même geste.
        </p>
      </div>
      <div className="flex flex-col items-center gap-6 bg-papier px-4 py-10 text-nuit md:flex-row md:justify-center md:gap-12">
        <a href="https://clabook.com" target="_blank" rel="noopener" aria-label="CLA Book, le site de la marque" className="transition-transform duration-200 ease-out hover:-rotate-3 hover:scale-105">
          <Image src="/brand/cla-logo-noir.png" alt="Logo CLA" width={316} height={248} className="h-28 w-auto md:h-36" />
        </a>
        <span className="hidden h-24 w-[3px] bg-nuit md:block" aria-hidden />
        <Image src="/brand/fitiavana-1.png" alt="Fitiavana kely, en calligraphie" width={900} height={600} className="h-24 w-auto mix-blend-multiply md:h-32" />
        <p className="font-affiche text-[clamp(1.4rem,2.6vw,2.2rem)] uppercase leading-none">
          « Un peu d&apos;amour »
          <span className="mt-1 block font-sans text-base font-normal normal-case text-nuit/70">
            La collection 2027 de CLA Book ·{" "}
            <a href="https://www.instagram.com/cla.book/" target="_blank" rel="noopener" className="font-semibold text-nuit underline hover:text-rouge">
              @cla.book
            </a>
          </span>
        </p>
      </div>
      <div className="lamba h-5" aria-hidden />
    </section>
  );
}
