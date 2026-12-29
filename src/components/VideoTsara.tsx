"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useAnimate, useReducedMotion } from "motion/react";
import { Etoile } from "./Etoile";
import { Compte } from "./Compte";

// Le volume réel de la bande-son, relevé 20 fois par seconde (0 à 9) : le titre danse dessus, même sans le son.
// Relevé à l'avance plutôt qu'avec Web Audio, que l'interrupteur silencieux de l'iPhone coupe.
const VOLUME = "00000001100021000100017536002345677763044343335513542022072023016623200421000011141111111178503510434636205310331000002143111111104200010011411114689975007855996311221113300011000420000115441700078535111111012410001000230584051045212566514311122010420001000041000111014100000113400111000330000101142111210104200000011520111011153110100034100022205410000031761223132558984531335333397578987693376894775745399754441109821156541963332136396355844369611152459954447872994333326599455656649821154211961000";
const MAX = 10;
const ETOILES = [[-150, -190], [-70, -240], [40, -250], [140, -200], [-180, -40], [180, -50], [-140, 120], [150, 110]];

// La vidéo de TSARA, juste sous l'affiche, dans ses couleurs. Elle reste après le 31 décembre : aucun texte de promo ici.
// Le jeu : l'image démarre en jaune et noir, comme l'affiche. Plus tu montes le son, plus les couleurs et le titre s'animent.
export function VideoTsara() {
  const reduit = useReducedMotion();
  const [zone, animer] = useAnimate<HTMLElement>();
  const video = useRef<HTMLVideoElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const [niveau, setNiveau] = useState(0);
  const niveauRef = useRef(0);

  const regler = (n: number) => {
    if (n === MAX && niveauRef.current < MAX && !reduit) {
      zone.current?.querySelectorAll("[data-eclat]").forEach((e, i) => {
        const [x, y] = ETOILES[i];
        animer(e, { x: [0, x], y: [0, y], scale: [0.4, 1.2, 0], rotate: [0, x > 0 ? 200 : -200], opacity: [1, 1, 0] }, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
      });
    }
    niveauRef.current = n;
    setNiveau(n);
  };

  // Le navigateur n'accepte le son que dans un vrai geste : au doigt, c'est quand on relâche la réglette.
  const appliquerSon = () => {
    const v = video.current;
    if (!v) return;
    const n = niveauRef.current;
    if (n === 0) {
      v.muted = true;
      return;
    }
    v.volume = n / MAX; // sans effet sur iPhone, où seuls les boutons du téléphone règlent le volume
    if (v.muted) {
      v.muted = false;
      v.currentTime = 0;
    }
    v.play().catch(() => {
      v.muted = true;
      regler(0);
      v.play().catch(() => {});
    });
  };

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let id = 0;
    let b = 0;
    const danser = () => {
      const cible = v.paused ? 0 : Number(VOLUME[Math.floor(v.currentTime * 20)] ?? 0) / 9;
      b += (cible - b) * 0.35;
      titre.current?.style.setProperty("--b", (b * (0.35 + (0.65 * niveauRef.current) / MAX)).toFixed(3));
      id = requestAnimationFrame(danser);
    };
    const obs = new IntersectionObserver(
      ([e]) => {
        cancelAnimationFrame(id);
        if (e.isIntersecting) {
          if (reduit) return;
          v.play().catch(() => {});
          id = requestAnimationFrame(danser);
          return;
        }
        // Hors de l'écran, elle se tait : jamais deux vidéos avec le son en même temps.
        v.pause();
        v.muted = true;
        niveauRef.current = 0;
        setNiveau(0);
      },
      { threshold: 0.25 },
    );
    obs.observe(v);
    return () => {
      cancelAnimationFrame(id);
      obs.disconnect();
    };
  }, [reduit]);

  const basculer = () => {
    regler(niveauRef.current ? 0 : MAX);
    appliquerSon();
  };

  return (
    <section id="video-tsara" ref={zone} aria-labelledby="video-tsara-titre" className="grain relative overflow-hidden bg-gradient-to-b from-jaune to-ocre px-4 pt-14 pb-20 md:px-10 md:pt-20 md:pb-24">
      <div className="mx-auto grid max-w-[1240px] items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <h2 ref={titre} id="video-tsara-titre" className="font-display text-[clamp(2.6rem,5.2vw,4.8rem)] leading-[0.98] text-nuit">
          <span className="sr-only">La fête comme on l&apos;entend</span>
          <span aria-hidden>
            <Ligne texte="La fête" />
            <Ligne texte="comme on" className="lettre-affiche text-vert" />
            <Ligne texte="l'entend" className="lettre-affiche text-vert" />
          </span>
        </h2>

        {/* Le poste : l'écran, puis la réglette du son */}
        <div className="relative z-[1] mx-auto w-[min(100%,calc(62svh*9/16+1.5rem))] min-w-[270px] rounded-[1.75rem] bg-nuit p-3 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.75)]">
          {ETOILES.map((_, i) => (
            <span key={i} data-eclat aria-hidden className={`pointer-events-none absolute left-1/2 top-1/2 z-10 -ml-5 -mt-5 opacity-0 ${i % 2 ? "text-rouge" : "text-etoile"}`}>
              <Etoile className="h-10 w-10" />
            </span>
          ))}
          <div className="relative aspect-[9/16] overflow-hidden rounded-[1.1rem] bg-jaune">
            <video
              ref={video}
              src="/videos/la-fete-comme-on-lentend.mp4"
              poster="/photos/video-la-fete-comme-on-lentend.jpg"
              aria-label="La fête comme on l'entend : la vidéo de TSARA"
              muted
              loop
              playsInline
              preload="none"
              onClick={basculer}
              className="absolute inset-0 h-full w-full cursor-pointer object-cover"
              style={{ filter: niveau === MAX ? undefined : `grayscale(${1 - niveau / MAX})` }}
            />
            <span aria-hidden className="pointer-events-none absolute inset-0 bg-jaune mix-blend-multiply transition-opacity duration-200" style={{ opacity: 1 - niveau / MAX }} />
            {/* Les lignes d'un vieil écran, qui s'effacent quand le son monte */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 transition-opacity duration-200"
              style={{ opacity: 0.5 - (0.4 * niveau) / MAX, backgroundImage: "repeating-linear-gradient(0deg, rgb(0 0 0 / 0.55) 0 1px, transparent 1px 4px)" }}
            />
          </div>

          <div className="px-1 pt-3 pb-1">
            <label htmlFor="monte-le-son" className="flex items-baseline justify-between font-affiche text-2xl uppercase leading-none text-papier">
              {niveau === MAX ? "À fond !" : "Monte le son"}
              <span aria-hidden className="tabular-nums text-etoile">{niveau}</span>
            </label>
            <div className="relative mt-1 rounded-lg has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-jaune">
              <div aria-hidden className="grid h-12 grid-cols-10 items-center">
                {[...Array(MAX)].map((_, i) => (
                  <Etoile
                    key={i}
                    className={`mx-auto w-[82%] transition-[color,transform] duration-150 ${i < niveau ? "scale-110 text-etoile" : "text-papier/25"} ${i === 0 && niveau === 0 ? "motion-safe:animate-pulse !text-etoile" : ""}`}
                  />
                ))}
              </div>
              <input
                id="monte-le-son"
                type="range"
                min={0}
                max={MAX}
                step={1}
                value={niveau}
                aria-valuetext={niveau ? `Son à ${niveau} sur ${MAX}` : "Son coupé"}
                onChange={(e) => {
                  regler(Number(e.target.value));
                  if (navigator.userActivation?.isActive) appliquerSon();
                }}
                onPointerUp={appliquerSon}
                onTouchEnd={appliquerSon}
                onKeyUp={appliquerSon}
                className="absolute inset-0 h-full w-full cursor-pointer touch-pan-y opacity-0"
              />
            </div>
          </div>
          <p className="absolute inset-x-0 top-full mt-3 text-center text-sm text-nuit">
            Vidéo : <Compte nom="33fois3" />
          </p>
        </div>
      </div>
    </section>
  );
}

// Chaque lettre saute à sa façon sur la bande-son (variable --b, posée sur le titre).
function Ligne({ texte, className = "" }: { texte: string; className?: string }) {
  return (
    <span className={`block whitespace-nowrap ${className}`}>
      {[...texte].map((l, i) => (
        <span
          key={i}
          className="inline-block whitespace-pre will-change-transform"
          style={{ transform: `translateY(calc(var(--b, 0) * ${[-0.3, 0.12, -0.18, 0.2][i % 4]}em)) rotate(calc(var(--b, 0) * ${[-7, 5, 8, -5][(i * 3) % 4]}deg))` } as CSSProperties}
        >
          {l}
        </span>
      ))}
    </span>
  );
}
