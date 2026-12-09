import { Etoile } from "./Etoile";

const VALEURS = [
  ["Rassembler", "La musique et la danse comme passion commune, sans se soucier de qui est en face."],
  ["Prendre soin", "On profite, et on veille les uns sur les autres."],
  ["Donner du sens", "La fête continue jusqu'à Madagascar."],
];

export function Manifeste() {
  return (
    <section aria-labelledby="manifeste-titre" className="bg-nuit px-4 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1240px]">
        <h2 id="manifeste-titre" className="max-w-[18ch] font-affiche text-[clamp(2.4rem,5.6vw,5.2rem)] uppercase leading-[0.95] text-papier">
          La fête <span className="text-jaune">comme elle doit l&apos;être</span>, et comme elle aurait <span className="text-rouge">toujours dû l&apos;être.</span>
        </h2>
        <dl className="mt-16 grid gap-y-10 border-t-2 border-papier/20 pt-10 md:grid-cols-3 md:gap-x-10">
          {VALEURS.map(([t, d]) => (
            <div key={t}>
              <dt className="flex items-center gap-3 font-display text-3xl text-papier">
                <Etoile className="h-6 w-6 text-etoile" /> {t}
              </dt>
              <dd className="mt-3 max-w-[36ch] text-lg text-papier/75">{d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
