import { Etoile } from "./Etoile";
import { HYMNE, lecteurSpotify } from "@/lib/sons";

// Notre hymne : « Sarah », le morceau de nos soirées, en lecteur Spotify.
export function Sons() {
  const lecteur = lecteurSpotify(HYMNE);
  if (!lecteur) return null;
  return (
    <section id="hymne" aria-labelledby="hymne-titre" className="grain relative scroll-mt-16 overflow-hidden bg-rouge px-4 py-20 text-blanc md:px-10 md:py-28">
      <div className="mx-auto grid max-w-[1240px] items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <p className="flex items-center gap-3 font-affiche text-2xl uppercase">
            <Etoile className="h-5 w-5 text-nuit" /> Notre hymne
          </p>
          <h2 id="hymne-titre" className="mt-3 font-display text-[clamp(3.4rem,10vw,8rem)] leading-[0.85]">
            « Sarah »
          </h2>
          <p className="mt-2 font-affiche text-2xl uppercase text-blanc/85">Kedjevara</p>
          <p className="mt-5 max-w-[40ch] text-lg text-blanc/90">
            Sarah, TSARA : un jeu de mots qui en a fait le morceau de nos soirées.
          </p>
          <p className="mt-4 font-affiche text-3xl uppercase text-nuit">Sarah, viens danser.</p>
        </div>
        <div className="overflow-hidden rounded-xl bg-nuit shadow-[0_18px_40px_-18px_rgb(0_0_0/0.75)]">
          <iframe
            src={lecteur}
            title="« Sarah » de Kedjevara, notre hymne, sur Spotify"
            width="100%"
            height="352"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className="block border-0"
          />
        </div>
      </div>
    </section>
  );
}
