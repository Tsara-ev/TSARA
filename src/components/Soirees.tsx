import { Galerie } from "./Galerie";
import { Inscription } from "./Inscription";

const PHOTOS = [15, 16, 10, 20, 14, 3, 7, 12, 18, 21].map((n) => `/photos/soiree-2026-10-09-${String(n).padStart(2, "0")}.jpg`);

export function Soirees() {
  return (
    <section id="soirees" aria-labelledby="soirees-titre" className="grain relative scroll-mt-16 bg-papier text-nuit">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-4 pt-24 md:grid-cols-[1.1fr_1fr] md:px-10 md:pt-32">
        <div>
          <h2 id="soirees-titre" className="font-display text-[clamp(2.8rem,7vw,6rem)] leading-[0.88]">Les soirées</h2>
          <p className="mt-6 max-w-[44ch] text-lg">
            Afro, shatta, bouyon, dancehall, salegy, zouk, konpa. Des DJs, un MC, une foule qui danse ensemble. La prochaine date est en préparation.
          </p>
        </div>
        <div className="relative rounded-2xl bg-nuit p-6 text-papier md:p-8">
          <p className="font-affiche text-2xl uppercase text-jaune">Prochaine soirée</p>
          <p className="mt-1 font-display text-4xl leading-none">Bientôt annoncée</p>
          <p className="mt-3 text-papier/75">Sois prévenu en premier : date, lieu, line-up, et les prochains drops.</p>
          <Inscription />
        </div>
      </div>

      <div className="mt-20 px-4 md:px-10">
        <div className="mx-auto flex max-w-[1240px] items-end justify-between gap-4">
          <p className="font-affiche text-2xl uppercase leading-none">
            Dernière soirée <span className="text-rouge">· 9 octobre 2026 · Rennes</span>
          </p>
        </div>
      </div>
      <Galerie photos={PHOTOS} />
    </section>
  );
}
