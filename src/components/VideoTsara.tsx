"use client";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useAnimate, useReducedMotion } from "motion/react";
import { Etoile } from "./Etoile";
import { Compte } from "./Compte";

// Le volume réel de la bande-son, relevé 20 fois par seconde (0 à 9) : le titre danse dessus, même sans le son.
// Relevé à l'avance plutôt qu'avec Web Audio, que l'interrupteur silencieux de l'iPhone coupe.
const VOLUME = "00000001100021000100017536002345677763044343335513542022072023016623200421000011141111111178503510434636205310331000002143111111104200010011411114689975007855996311221113300011000420000115441700078535111111012410001000230584051045212566514311122010420001000041000111014100000113400111000330000101142111210104200000011520111011153110100034100022205410000031761223132558984531335333397578987693376894775745399754441109821156541963332136396355844369611152459954447872994333326599455656649821154211961000";

// Les étoiles tombent sur les vrais temps du morceau : premier temps à 1,117 s, puis un tous les 0,4915 s (mesuré sur la bande-son).
// Un temps sur deux pour commencer, puis de plus en plus serré.
const TEMPS = [5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 24, 25, 27, 28, 29, 31, 32, 33, 35, 36, 37, 39, 40, 41, 42, 43, 44, 45, 46].map((k) => 1.117 + k * 0.4915);
const MARGE = 0.2; // en secondes, avant ou après le temps
const TRAJET = 2; // secondes entre le bord de la piste et la cible
const MOTS = ["La", "fête", "comme", "on", "l'entend"];
const LETTRES = MOTS.join("").replace("'", "").length;
const DEBUTS = MOTS.map((_, i) => MOTS.slice(0, i).join("").length);
const CRIS: Record<number, string> = { 5: "Ça monte !", 10: "T'as le rythme !", 15: "En feu !", 20: "À fond !" };
const DEPART = { prises: 0, finales: 0, combo: 0, meilleur: 0 };
// « La fête comme on » s'allume avec les étoiles vertes, « l'entend » avec les rouges de la fin : le slogan se joue jusqu'au bout.
const ROUGES = 18; // rang de la première étoile rouge
const lettresAllumees = (s: typeof DEPART) => Math.min(DEBUTS[4], s.prises - s.finales) + Math.min(LETTRES - DEBUTS[4], s.finales);
// Les lettres vertes manquées restent éteintes, même si la fin est réussie.
const estAllumee = (rang: number, s: typeof DEPART) => (rang < DEBUTS[4] ? rang < s.prises - s.finales : rang - DEBUTS[4] < s.finales);

type Phase = "attente" | "jeu" | "fin";

// La vidéo de TSARA, juste sous l'affiche, dans ses couleurs. Elle reste après le 31 décembre : aucun texte de promo ici.
// Le jeu : on appuie, le son et les couleurs arrivent. Chaque étoile attrapée en rythme allume une lettre du slogan.
export function VideoTsara() {
  const reduit = useReducedMotion();
  const [zone, animer] = useAnimate<HTMLElement>();
  const video = useRef<HTMLVideoElement>(null);
  const poste = useRef<HTMLDivElement>(null);
  const cible = useRef<HTMLDivElement>(null);
  const pistes = useRef<(HTMLSpanElement | null)[]>([]);
  const etats = useRef<number[]>([]); // par étoile : 0 en route, 1 attrapée, -1 passée
  const compte = useRef(DEPART);
  const eclat = useRef(0);
  const phaseRef = useRef<Phase>("attente");
  const [phase, setPhase] = useState<Phase>("attente");
  const [score, setScore] = useState(DEPART);

  const passer = (p: Phase) => {
    phaseRef.current = p;
    setPhase(p);
  };
  const noter = (s: typeof DEPART) => {
    compte.current = s;
    setScore(s);
  };

  const demarrer = () => {
    const v = video.current;
    if (!v) return;
    etats.current = TEMPS.map(() => 0);
    noter(DEPART);
    v.loop = false;
    v.muted = false;
    v.currentTime = 0;
    passer("jeu");
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(() => arreter());
    });
  };

  const arreter = () => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    v.loop = true;
    passer("attente");
    if (!reduit) v.play().catch(() => {});
    else v.pause();
  };

  const attraper = (i: number) => {
    etats.current[i] = 1;
    const c = compte.current;
    const combo = c.combo + 1;
    noter({ prises: c.prises + 1, finales: c.finales + (i >= ROUGES ? 1 : 0), combo, meilleur: Math.max(combo, c.meilleur) });
  };

  const taper = (x?: number, y?: number) => {
    const v = video.current;
    if (!v || phaseRef.current !== "jeu" || reduit) return;
    let i = -1;
    TEMPS.forEach((t, k) => {
      const ecart = Math.abs(t - v.currentTime);
      if (etats.current[k] === 0 && ecart < MARGE && (i < 0 || ecart < Math.abs(TEMPS[i] - v.currentTime))) i = k;
    });
    if (i < 0) {
      if (compte.current.combo) noter({ ...compte.current, combo: 0 });
      if (cible.current) animer(cible.current, { x: [0, -5, 5, 0] }, { duration: 0.2 });
      return;
    }
    attraper(i);
    if (cible.current) animer(cible.current, { scale: [1.25, 1] }, { duration: 0.3, ease: "easeOut" });
    if (poste.current) animer(poste.current, { scale: [1.018, 1], rotate: [i % 2 ? 0.7 : -0.7, 0] }, { duration: 0.28, ease: "easeOut" });
    // Trois étoiles sautent de là où le doigt a tapé
    const cadre = poste.current?.getBoundingClientRect();
    const eclats = zone.current?.querySelectorAll<HTMLElement>("[data-eclat]");
    if (!cadre || !eclats) return;
    const px = x ?? cadre.left + cadre.width / 2;
    const py = y ?? cadre.top + cadre.height / 2;
    for (let n = 0; n < 3; n++) {
      const e = eclats[eclat.current++ % eclats.length];
      e.style.left = `${px - cadre.left}px`;
      e.style.top = `${py - cadre.top}px`;
      const dx = [-80, 10, 85][n];
      animer(e, { x: [0, dx], y: [0, [-90, -130, -80][n]], scale: [0.5, 1.1, 0], rotate: [0, dx * 2], opacity: [1, 1, 0] }, { duration: 0.65, ease: [0.16, 1, 0.3, 1] });
    }
  };

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let id = 0;
    let b = 0;
    const image = () => {
      const t = v.currentTime;
      const enJeu = phaseRef.current === "jeu";
      const vise = v.paused ? 0 : Number(VOLUME[Math.floor(t * 20)] ?? 0) / 9;
      b += (vise - b) * 0.35;
      const ambiance = lettresAllumees(compte.current) / LETTRES;
      zone.current?.style.setProperty("--b", b.toFixed(3));
      zone.current?.style.setProperty("--d", (b * (enJeu ? 0.45 + 0.55 * ambiance : 0.35)).toFixed(3));
      if (enJeu) {
        const largeur = cible.current?.parentElement?.clientWidth ?? 300;
        TEMPS.forEach((quand, i) => {
          const reste = quand - t;
          if (etats.current[i] === 0) {
            if (reduit && reste <= 0) attraper(i); // sans animation, le slogan s'allume tout seul
            else if (reste < -MARGE) {
              etats.current[i] = -1;
              if (compte.current.combo) noter({ ...compte.current, combo: 0 });
            }
          }
          const e = pistes.current[i];
          if (!e) return;
          const visible = !reduit && etats.current[i] !== 1 && reste < TRAJET && reste > -0.4;
          e.style.opacity = visible ? (etats.current[i] < 0 ? "0.25" : "1") : "0";
          if (visible) e.style.transform = `translateX(${((reste / TRAJET) * (largeur - 40)).toFixed(1)}px) rotate(${(reste * 120).toFixed(0)}deg)`;
        });
      }
      id = requestAnimationFrame(image);
    };
    const finir = () => {
      if (phaseRef.current !== "jeu") return;
      phaseRef.current = "fin";
      setPhase("fin");
    };
    v.addEventListener("ended", finir);
    const obs = new IntersectionObserver(
      (entrees) => {
        const e = entrees[entrees.length - 1]; // le plus récent, si plusieurs arrivent groupés
        cancelAnimationFrame(id);
        if (e.isIntersecting) {
          id = requestAnimationFrame(image);
          if (!reduit && phaseRef.current !== "fin") v.play().catch(() => {});
          return;
        }
        // Hors de l'écran, elle se tait : jamais deux vidéos avec le son en même temps.
        v.pause();
        v.muted = true;
        v.loop = true;
        phaseRef.current = "attente";
        setPhase("attente");
      },
      { threshold: 0.25 },
    );
    obs.observe(v);
    return () => {
      cancelAnimationFrame(id);
      v.removeEventListener("ended", finir);
      obs.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- le reste passe par des refs
  }, [reduit]);

  const allumees = phase === "attente" ? 0 : lettresAllumees(score);
  const complet = allumees === LETTRES;
  const manque = LETTRES - allumees;
  const cri = phase === "jeu" ? CRIS[score.combo] : undefined;

  return (
    <section
      id="video-tsara"
      ref={zone}
      aria-labelledby="video-tsara-titre"
      className="grain relative overflow-hidden bg-gradient-to-b from-jaune to-ocre px-4 pt-14 pb-20 md:px-10 md:pt-20 md:pb-24"
    >
      {phase === "fin" && complet && !reduit && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {[...Array(26)].map((_, i) => (
            <span
              key={i}
              className={`pluie absolute -top-14 ${["text-vert", "text-rouge", "text-etoile", "text-papier"][i % 4]}`}
              style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.22}s`, animationDuration: `${2.2 + (i % 5) * 0.35}s` }}
            >
              <Etoile className={i % 3 ? "h-7 w-7" : "h-12 w-12"} />
            </span>
          ))}
        </div>
      )}
      <div className="mx-auto grid max-w-[1240px] items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <h2 id="video-tsara-titre" className="relative z-[2] font-display text-[clamp(2.6rem,5.2vw,4.8rem)] leading-[0.98] text-nuit">
          <span className="sr-only">La fête comme on l&apos;entend</span>
          <span aria-hidden>
            <Ligne texte="La fête" />
            <Ligne texte="comme on" className="lettre-affiche text-vert" />
            <Ligne texte="l'entend" className="lettre-affiche text-vert" />
          </span>
        </h2>

        <div className="relative z-[1] mx-auto w-[min(100%,calc(58svh*9/16+1.5rem))] min-w-[270px]">
          {/* Les rayons derrière le poste : ils s'ouvrent à chaque lettre allumée */}
          <span
            aria-hidden
            className="rayons pointer-events-none absolute left-1/2 top-1/2 -z-10 -ml-[90rem] -mt-[90rem] h-[180rem] w-[180rem] rounded-full transition-opacity duration-500"
            style={{ opacity: phase === "attente" ? 0 : 0.12 + (0.6 * allumees) / LETTRES }}
          />
          <div
            ref={poste}
            onPointerDown={(e: PointerEvent) => e.button === 0 && taper(e.clientX, e.clientY)}
            className="relative touch-manipulation select-none rounded-[1.75rem] bg-nuit p-3 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.75)] [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]"
          >
            {[...Array(12)].map((_, i) => (
              <span key={i} data-eclat aria-hidden className={`pointer-events-none absolute z-10 -ml-5 -mt-5 opacity-0 ${["text-etoile", "text-rouge", "text-jaune"][i % 3]}`}>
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
                className="absolute inset-0 h-full w-full object-cover transition-[filter] duration-700"
                style={{ filter: phase === "attente" ? "grayscale(1)" : "grayscale(0)" }}
              />
              {/* En attente : jaune et noir comme l'affiche, avec les lignes d'un vieil écran */}
              <span aria-hidden className={`pointer-events-none absolute inset-0 bg-jaune mix-blend-multiply transition-opacity duration-700 ${phase === "attente" ? "" : "opacity-0"}`} />
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${phase === "attente" ? "opacity-50" : "opacity-0"}`}
                style={{ backgroundImage: "repeating-linear-gradient(0deg, rgb(0 0 0 / 0.55) 0 1px, transparent 1px 4px)" }}
              />

              {phase !== "fin" && (
                <button
                  type="button"
                  aria-label={phase === "attente" ? "Lancer la vidéo avec le son" : "Attraper l'étoile"}
                  onClick={(e) => {
                    if (phase === "attente") demarrer();
                    else if (e.detail === 0) taper(); // au clavier ; au doigt, c'est onPointerDown
                  }}
                  className="group absolute inset-0 cursor-pointer rounded-[1.1rem] focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-rouge"
                >
                  {phase === "attente" && (
                    <span aria-hidden className="absolute inset-x-0 bottom-[3%] mx-auto block h-44 w-44" style={{ transform: "scale(calc(0.92 + var(--b, 0) * 0.16))" }}>
                      <Etoile className="onde absolute inset-0 h-full w-full text-etoile" />
                      <Etoile className="onde absolute inset-0 h-full w-full text-etoile [animation-delay:0.8s]" />
                      <Etoile creux={0.56} className="absolute inset-0 h-full w-full text-etoile drop-shadow-[0_6px_0_var(--nuit)] transition-transform duration-200 group-hover:scale-110 group-active:scale-90" />
                      <span className="absolute inset-0 flex -rotate-6 items-center justify-center pt-1 font-affiche text-[2rem] uppercase leading-none text-nuit">Appuie</span>
                    </span>
                  )}
                </button>
              )}

              {cri && (
                <span key={cri} aria-hidden className="cri pointer-events-none absolute inset-x-0 bottom-[12%] text-center font-affiche text-5xl uppercase leading-none text-etoile [paint-order:stroke_fill] [-webkit-text-stroke:0.14em_var(--nuit)]">
                  {cri}
                </span>
              )}

              {phase === "jeu" && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={arreter}
                  className="absolute right-2 top-2 min-h-11 rounded-full bg-nuit/70 px-4 text-sm font-semibold text-papier"
                >
                  Couper le son
                </button>
              )}

              {phase === "fin" && (
                <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-jaune/95 px-4 text-center text-nuit">
                  <Etoile className={`h-20 w-20 ${complet ? "text-vert" : "text-nuit"}`} />
                  <p className="font-affiche text-4xl uppercase leading-[1.05]">
                    {complet ? "La fête, tu l'entends." : `Plus que ${manque} ${manque > 1 ? "lettres" : "lettre"}`}
                  </p>
                  <p className="text-balance text-base font-semibold leading-snug">
                    {reduit
                      ? "Le slogan est allumé."
                      : complet
                        ? `Slogan allumé en entier. ${score.prises} étoiles sur ${TEMPS.length}, dont ${score.meilleur} d'affilée.`
                        : "Appuie quand l'étoile arrive dans le rond, et le slogan s'allume."}
                  </p>
                  <button type="button" onClick={demarrer} className="min-h-14 rounded-2xl bg-nuit px-7 font-affiche text-2xl uppercase text-etoile transition-transform active:scale-95">
                    {complet ? "Encore !" : "Je recommence"}
                  </button>
                </div>
              )}
            </div>

            {/* Le tableau : le slogan à allumer, puis la piste */}
            <div className="px-1 pt-3">
              <p aria-hidden className="flex justify-between font-affiche text-[1.45rem] uppercase leading-none">
                {MOTS.map((mot, m) => (
                  <span key={mot} className="flex">
                    {[...mot].map((l, i) => {
                      const rang = DEBUTS[m] + i - (m === 4 && i > 0 ? 1 : 0); // l'apostrophe s'allume avec le L
                      const on = phase !== "attente" && estAllumee(rang, score);
                      return (
                        <span key={i} className={`${on ? `lettre-on ${m === 4 ? "text-rouge" : "text-etoile"}` : "text-papier/30"} ${phase === "attente" ? "lettre-attente" : ""}`} style={{ animationDelay: phase === "attente" ? `${rang * 0.07}s` : undefined }}>
                          {l}
                        </span>
                      );
                    })}
                  </span>
                ))}
              </p>
              <div className="relative mt-2 h-12">
                {phase === "jeu" && !reduit ? (
                  <>
                    <span aria-hidden className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-papier/20" />
                    <div ref={cible} aria-hidden className="absolute left-0.5 top-0.5 grid h-11 w-11 place-items-center rounded-full border-[3px] border-jaune bg-nuit" />
                    {TEMPS.map((t, i) => (
                      <span key={t} ref={(e) => { pistes.current[i] = e; }} aria-hidden className={`absolute left-1.5 top-1.5 opacity-0 will-change-transform ${i >= ROUGES ? "text-rouge" : "text-etoile"}`}>
                        <Etoile className="h-9 w-9" />
                      </span>
                    ))}
                    {score.combo > 1 && (
                      <span key={score.combo} aria-hidden className="lettre-on absolute right-0 top-1/2 -mt-3.5 rounded bg-nuit pl-2 font-affiche text-2xl leading-7 text-jaune">
                        x{score.combo}
                      </span>
                    )}
                  </>
                ) : (
                  <p className="flex h-full items-center justify-center text-center text-[0.95rem] font-semibold leading-tight text-papier">
                    {phase === "fin" && complet ? "À fond !" : "Attrape les étoiles en rythme, allume le slogan"}
                  </p>
                )}
              </div>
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

// Chaque lettre saute à sa façon sur la bande-son (variable --d, posée sur la section).
function Ligne({ texte, className = "" }: { texte: string; className?: string }) {
  return (
    <span className={`block whitespace-nowrap ${className}`}>
      {[...texte].map((l, i) => (
        <span
          key={i}
          className="inline-block whitespace-pre will-change-transform"
          style={{ transform: `translateY(calc(var(--d, 0) * ${[-0.3, 0.12, -0.18, 0.2][i % 4]}em)) rotate(calc(var(--d, 0) * ${[-7, 5, 8, -5][(i * 3) % 4]}deg))` } as CSSProperties}
        >
          {l}
        </span>
      ))}
    </span>
  );
}
