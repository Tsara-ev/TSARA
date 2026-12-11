import Image from "next/image";
import { Galerie } from "./Galerie";
import { Inscription } from "./Inscription";
import { Reseaux } from "./Reseaux";
import { VideoSoiree } from "./VideoSoiree";

const PHOTOS = [15, 29, 16, 33, 10, 28, 20, 59, 14, 31, 3, 34, 7, 39, 12, 23, 18, 21].map((n) => `/photos/soiree-2026-10-09-${String(n).padStart(2, "0")}.jpg`);

// credit : qui a filmé la vidéo (pseudo Instagram, sans @). invites : les guests de la soirée.
type Invite = { nom: string; insta: string; role: string };
const SUPERHERO: Invite = { nom: "Superhero", insta: "superhero_944", role: "en live kompa gouyad au clavier" };
const PASSEES: { date: string; titre: string; src: string; video?: string; credit?: string; invites?: Invite[]; alt: string }[] = [
  { date: "22 août 2026", titre: "TSARA au Morex", src: "/photos/soiree-2026-08-22-plein-air.jpg", video: "/videos/soiree-2026-08-22-plein-air.mp4", credit: "rbcvision_", invites: [SUPERHERO], alt: "Une grande foule danse en plein air sous des guirlandes lumineuses" },
  { date: "22 août 2026", titre: "L'after : TSARA au Sketch", src: "/photos/soiree-2026-08-22-after.jpg", video: "/videos/soiree-2026-08-22-after.mp4", alt: "Aux platines, devant la banderole noire TSARA" },
  { date: "9 octobre 2026", titre: "TSARA au Brewklyn", src: "/photos/soiree-2026-10-09-10.jpg", video: "/videos/soiree-2026-10-09-recap.mp4", credit: "volcavisuel", invites: [{ nom: "Sugar Tantine", insta: "sugartantine", role: "en invitée" }, SUPERHERO], alt: "Récap vidéo de la soirée : la foule danse sous les lumières rouges" },
];

export function Soirees() {
  return (
    <section id="soirees" aria-labelledby="soirees-titre" className="grain relative scroll-mt-16 bg-papier text-nuit">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-4 pt-24 md:grid-cols-[1.1fr_1fr] md:px-10 md:pt-32">
        <div>
          <h2 id="soirees-titre" className="font-display text-[clamp(2.8rem,7vw,6rem)] leading-[0.88]">Les soirées</h2>
          <p className="mt-6 max-w-[44ch] text-lg">
            Afro, shatta, bouyon, dancehall, salegy, zouk, konpa. Les DJs de TSARA aux platines, du live, et une foule qui danse ensemble. Toutes nos soirées ont affiché complet.
          </p>
        </div>
        <div className="relative rounded-2xl bg-nuit p-6 text-papier md:p-8">
          <p className="font-affiche text-2xl uppercase text-jaune">Prochaine soirée</p>
          <p className="mt-1 font-display text-4xl leading-none">31 décembre 2026</p>
          <p className="mt-2 font-affiche text-3xl uppercase leading-none text-rouge">TSARA &amp; Friends</p>
          <p className="mt-2 font-semibold text-papier">Au Grand Bain, Rennes · de 22h à 6h</p>
          <p className="mt-3 text-papier/75">Une édition spéciale : le crew partage les platines avec deux amis proches, Soas et Heatfool.</p>
          <a
            href="https://shotgun.live/events/tsara-friends"
            target="_blank"
            rel="noopener"
            className="mt-5 flex min-h-14 items-center justify-center gap-3 rounded-full bg-rouge px-6 font-affiche text-2xl uppercase text-blanc shadow-[0_4px_0_var(--color-papier)] transition-transform duration-150 ease-out hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
          >
            Prendre ma place
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
          <p className="mt-2 text-center text-sm text-papier/60">Billetterie sur Shotgun · places limitées</p>
          <p className="mt-6 text-papier/75">Sois prévenu en premier des prochaines soirées et des prochains drops :</p>
          <Inscription />
          <p className="mt-6 text-sm font-semibold text-papier/75">Et toutes les nouvelles au quotidien :</p>
          <Reseaux className="mt-3 text-sm text-papier" />
        </div>
      </div>

      <div className="mx-auto mt-20 max-w-[1240px] px-4 md:px-10">
        <p className="font-affiche text-2xl uppercase leading-none">Nos dernières soirées</p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3 md:gap-6">
          {PASSEES.map((s) => (
            <li key={s.src} className="flex flex-col gap-3">
              <figure className="relative aspect-[4/5] overflow-hidden rounded-md bg-nuit">
                <span className="absolute right-3 top-3 z-10 rotate-6 rounded-sm bg-rouge px-2.5 py-1 font-affiche text-lg uppercase leading-none text-blanc shadow-[0_3px_0_var(--color-nuit)]">Sold out</span>
                {s.video ? (
                  <VideoSoiree src={s.video} poster={s.src} label={s.alt} />
                ) : (
                  <Image src={s.src} alt={s.alt} fill sizes="(min-width: 640px) 30vw, 92vw" className="object-cover" />
                )}
              </figure>
              <p className="font-display text-2xl leading-none">{s.titre}</p>
              <p className="-mt-1 font-semibold text-rouge">{s.date}</p>
              {s.invites && (
                <p className="-mt-2 text-nuit/80">
                  Avec{" "}
                  {s.invites.map((i, n) => (
                    <span key={i.insta}>
                      {n > 0 && (n === s.invites!.length - 1 ? ", et " : ", ")}
                      <a href={`https://www.instagram.com/${i.insta}/`} target="_blank" rel="noopener" className="font-semibold underline hover:text-rouge">
                        {i.nom}
                      </a>{" "}
                      {i.role}
                    </span>
                  ))}
                </p>
              )}
              {s.credit && (
                <p className="-mt-2 text-sm text-nuit/60">
                  Vidéo :{" "}
                  <a href={`https://www.instagram.com/${s.credit}/`} target="_blank" rel="noopener" className="font-semibold underline hover:text-rouge">
                    @{s.credit}
                  </a>
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-20 px-4 md:px-10">
        <div className="mx-auto flex max-w-[1240px] items-end justify-between gap-4">
          <p className="font-affiche text-2xl uppercase leading-none">
            Le 9 octobre en images <span className="text-rouge">· TSARA au Brewklyn, Rennes</span>
          </p>
        </div>
      </div>
      <Galerie photos={PHOTOS} />
      <p className="mx-auto -mt-16 max-w-[1240px] px-4 pb-16 text-sm font-semibold text-nuit/70 md:-mt-24 md:px-10 md:pb-24">
        Photos :{" "}
        <a href="https://www.instagram.com/16mbro/" target="_blank" rel="noopener" className="underline hover:text-rouge">
          Marwan Brault (@16mbro)
        </a>
      </p>
    </section>
  );
}
