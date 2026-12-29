import { VideoEnGrand } from "./VideoEnGrand";

// Le film du t-shirt TSARA X CLA, dans la section t-shirt, avant « Où va ton argent ».
export function FilmTshirt() {
  return (
    <div className="mx-auto mt-20 grid max-w-[1240px] items-center gap-8 md:mt-28 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
      <VideoEnGrand
        src="/videos/film-tsara-x-cla.mp4"
        poster="/photos/video-film-tsara-x-cla.jpg"
        label="Le film du t-shirt TSARA X CLA"
        className="mx-auto w-full max-w-[480px] lg:max-w-[min(480px,46svh)] max-lg:order-1"
      />
      <div>
        <p className="font-display text-[clamp(2.4rem,4.8vw,4.4rem)] leading-[0.92] text-papier">
          Ce n&apos;est qu&apos;un <span className="whitespace-nowrap">t-shirt.</span> <span className="block text-rouge">Jusqu&apos;à ce qu&apos;on le porte.</span>
        </p>
        <p className="mt-5 text-sm text-papier/70">
          Vidéo :{" "}
          <a href="https://www.instagram.com/bisskit05/" target="_blank" rel="noopener" className="font-semibold underline hover:text-papier">
            @bisskit05
          </a>
        </p>
      </div>
    </div>
  );
}
