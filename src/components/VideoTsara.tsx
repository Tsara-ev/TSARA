import { VideoEnGrand } from "./VideoEnGrand";

// La vidéo de TSARA, juste sous l'affiche. Elle reste après le 31 décembre : aucun texte de promo de la soirée ici.
export function VideoTsara() {
  return (
    <section aria-labelledby="video-tsara-titre" className="bg-nuit px-4 pt-16 pb-6 md:px-10 md:pt-24">
      <div className="mx-auto grid max-w-[1240px] items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <h2 id="video-tsara-titre" className="font-display text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[0.9] text-papier">
          La fête <span className="block text-rouge">comme on l&apos;entend</span>
        </h2>
        <VideoEnGrand
          src="/videos/la-fete-comme-on-lentend.mp4"
          poster="/photos/video-la-fete-comme-on-lentend.jpg"
          label="La fête comme on l'entend : la vidéo de TSARA"
          className="mx-auto w-full max-w-[480px] lg:max-w-[min(480px,46svh)]"
        />
      </div>
    </section>
  );
}
