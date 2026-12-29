import { Etoile } from "./Etoile";
import { Lettres } from "./Lettres";
import { PhotosVivantes } from "./PhotosVivantes";

const VALEURS = [
  ["Rassembler", "La danse, l'amusement, la rencontre avec l'autre. La musique comme langue commune, sans se soucier de qui est en face."],
  ["Comme en famille", "Les habitués, les nouveaux, les amis des amis : chacun est accueilli comme chez soi."],
  ["Prendre soin", "On profite, et on veille les uns sur les autres, du début à la fin de la nuit."],
];

// Qui est TSARA : la vision, avant tout le reste.
export function Manifeste() {
  return (
    <section id="tsara" aria-labelledby="manifeste-titre" className="scroll-mt-16 bg-nuit px-4 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1240px]">
        <p className="font-affiche text-2xl uppercase text-rouge">Qui on est</p>
        <h2 id="manifeste-titre" className="mt-4 max-w-[16ch] font-display text-[clamp(2.6rem,7vw,6rem)] leading-[0.9] text-papier">
          <Lettres texte="Bien plus qu'une soirée." />
        </h2>

        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          <div className="space-y-6">
            <p className="text-[clamp(1.3rem,2.2vw,1.7rem)] font-semibold leading-snug text-papier">
              TSARA est née d&apos;une nostalgie : celle des fêtes de chez nous, où l&apos;on danse en famille, entre amis, avec des inconnus qui
              n&apos;en sont plus à la fin de la nuit.
            </p>
            <p className="max-w-[52ch] text-lg text-papier/80">
              À Rennes, on recrée cette ambiance comme on la connaît, ou comme on l&apos;a connue. On vient pour la musique, pour la danse, et pour
              les gens.
            </p>
            <p className="max-w-[52ch] text-lg text-papier/80">
              TSARA, c&apos;est un crew : nos DJs aux platines, et notre propre équipe de com, avec notre directrice artistique et notre photographe. On
              organise nos soirées de A à Z, la musique, les images, l&apos;ambiance. Et toi, on t&apos;accueille comme en famille.
            </p>
            <p className="max-w-[24ch] font-affiche text-[clamp(1.5rem,2.6vw,2.2rem)] uppercase leading-tight text-papier">
              La fête comme elle doit l&apos;être, et comme elle aurait <span className="text-rouge">toujours dû l&apos;être.</span>
            </p>
          </div>
          <PhotosVivantes />
        </div>

        <dl className="mt-20 grid gap-y-10 border-t-2 border-papier/20 pt-10 md:grid-cols-3 md:gap-x-10">
          {VALEURS.map(([t, d]) => (
            <div key={t}>
              <dt className="flex items-center gap-3 font-display text-3xl text-papier">
                <Etoile className="h-6 w-6 shrink-0 text-rouge" /> {t}
              </dt>
              <dd className="mt-3 max-w-[36ch] text-lg text-papier/75">{d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
