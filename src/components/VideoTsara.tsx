"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { Etoile } from "./Etoile";
import { Compte } from "./Compte";

// Le volume réel de la bande-son, relevé 20 fois par seconde (0 à 9) : tout le bloc bat dessus, même sans le son.
// Relevé à l'avance plutôt qu'avec Web Audio, que l'interrupteur silencieux de l'iPhone coupe.
const VOLUME = "00000001100021000100017536002345677763044343335513542022072023016623200421000011141111111178503510434636205310331000002143111111104200010011411114689975007855996311221113300011000420000115441700078535111111012410001000230584051045212566514311122010420001000041000111014100000113400111000330000101142111210104200000011520111011153110100034100022205410000031761223132558984531335333397578987693376894775745399754441109821156541963332136396355844369611152459954447872994333326599455656649821154211961000";
// Les temps du morceau : le premier à 1,117 s, puis un tous les 0,4915 s (mesuré sur la bande-son).
const numeroDuTemps = (t: number) => Math.floor((t - 1.117) / 0.4915);

// Photos du 9 octobre 2026 au Brewklyn (@16mbro), recadrées en carré dans /photos/etoiles.
const PHOTOS = "02 14 28 10 29 07 34 17 05 31 22 03 39 16 59 21 33 23".split(" ");
const COULEURS = ["var(--rouge)", "var(--vert)", "var(--papier)", "var(--nuit)"];

type Place = [x: number, y: number, taille: number, devant?: boolean];
type Ouverte = { main: boolean; fermer: () => void };

// La vidéo de TSARA, dans les couleurs de l'affiche. Elle reste après le 31 décembre : aucun texte de promo ici.
// Autour, des étoiles s'ouvrent toutes seules sur les photos de la soirée. On peut toucher, mais il n'y a rien à réussir.
export function VideoTsara() {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const poste = useRef<HTMLDivElement>(null);
  const derriere = useRef<HTMLDivElement>(null);
  const devant = useRef<HTMLDivElement>(null);
  const fermerPhoto = useRef<HTMLButtonElement>(null);
  const ecran = useRef<HTMLButtonElement>(null);
  const ouvrirIci = useRef<(x: number, y: number) => void>(() => {});
  const appui = useRef<[number, number] | null>(null);
  const dernier = useRef<[number, number] | null>(null);
  const photoRef = useRef<string | null>(null);
  const [son, setSon] = useState(false);
  const [touche, setTouche] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);

  const montrer = (p: string | null) => {
    photoRef.current = p;
    setPhoto(p);
  };

  useEffect(() => {
    const zone = section.current, v = video.current;
    if (!zone || !v) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const large = () => zone.clientWidth >= 1024;
    const auto: (Ouverte | null)[] = [];
    let mains: Ouverte[] = [];
    const minuteries = new Set<ReturnType<typeof setTimeout>>();
    let visible = false, n = 0, tour = 0, temps = -1, b = 0, id = 0;

    const plusTard = (f: () => void, ms: number) => {
      const m = setTimeout(() => {
        minuteries.delete(m);
        f();
      }, ms);
      minuteries.add(m);
    };

    const ouvrir = (x: number, y: number, taille: number, main: boolean, auDessus = false): Ouverte => {
      const p = PHOTOS[n % PHOTOS.length];
      const e = document.createElement("div");
      e.className = "etoile-photo";
      e.dataset.photo = p;
      e.style.setProperty("--t", `${taille}px`);
      e.style.setProperty("--c", COULEURS[n % COULEURS.length]);
      n++;
      e.innerHTML = `<div><b></b><img src="/photos/etoiles/${p}.jpg" alt="" draggable="false"></div>`;
      (auDessus ? devant : derriere).current?.append(e);
      const pos = `translate(${x}px, ${y}px)`, r = Math.random() * 24 - 12;
      const repos = `${pos} rotate(${r}deg) scale(1)`;
      e.animate(
        calme ? [{ transform: repos, opacity: 0 }, { transform: repos, opacity: 1 }] : [{ transform: `${pos} rotate(${r - 140}deg) scale(0)` }, { transform: repos }],
        { duration: calme ? 200 : 620, easing: "cubic-bezier(0.16, 1.25, 0.3, 1)", fill: "forwards" },
      );
      let fermee = false;
      return {
        main,
        fermer: () => {
          if (fermee) return;
          fermee = true;
          e.style.pointerEvents = "none";
          e.animate(
            calme ? [{ transform: repos, opacity: 1 }, { transform: repos, opacity: 0 }] : [{ transform: repos }, { transform: `${pos} rotate(${r + 90}deg) scale(0)` }],
            { duration: 380, easing: "cubic-bezier(0.7, 0, 0.84, 0)", fill: "forwards" },
          ).onfinish = () => e.remove();
        },
      };
    };

    ouvrirIci.current = (x, y) => {
      const o = ouvrir(x, y, large() ? 310 : 215, true);
      mains.push(o);
      if (mains.length > 4) mains.shift()?.fermer();
      plusTard(() => {
        o.fermer();
        mains = mains.filter((k) => k !== o);
      }, 4200);
    };

    // Des places choisies autour du titre et de la vidéo, toujours presque toutes occupées.
    const places = (): Place[] => {
      const W = zone.clientWidth, H = zone.clientHeight;
      if (large()) {
        const k = Math.min(1.25, W / 1280);
        return ([[0.11, 0.15, 270], [0.36, 0.13, 230], [0.56, 0.27, 250], [0.08, 0.83, 290], [0.32, 0.85, 260], [0.525, 0.73, 285], [0.975, 0.3, 270], [0.93, 0.93, 210]] as Place[]).map(([x, y, t]) => [x * W, y * H, t * k]);
      }
      const bas = (poste.current?.getBoundingClientRect().bottom ?? 0) - zone.getBoundingClientRect().top;
      return [[W - 34, 60, 165], [14, bas - 150, 165, true], [W * 0.26, bas + 188, 225], [W * 0.8, bas + 145, 190], [W * 0.62, bas + 300, 215]];
    };

    const touteSeule = () => {
      const P = places();
      const vides = P.map((_, k) => k).filter((k) => !auto[k]);
      if (vides.length <= 1) {
        const k = (tour++ * 3) % P.length; // une étoile se ferme, une autre s'ouvre ailleurs
        auto[k]?.fermer();
        auto[k] = null;
      }
      const k = vides[Math.floor(Math.random() * vides.length)];
      if (k !== undefined) auto[k] = ouvrir(P[k][0], P[k][1], P[k][2], false, P[k][3]);
    };

    const garnir = () => {
      const max = places().length - 1;
      for (let i = 0; i < max; i++) plusTard(() => visible && auto.filter(Boolean).length < max && touteSeule(), 150 * i);
    };

    const boucle = () => {
      const t = v.currentTime;
      const cible = v.paused ? 0 : Number(VOLUME[Math.floor(t * 20)] ?? 0) / 9;
      b += (cible - b) * 0.35;
      zone.style.setProperty("--b", calme ? "0" : (b * (v.muted ? 0.55 : 1)).toFixed(3));
      const actuel = numeroDuTemps(t);
      if (actuel !== temps) {
        temps = actuel;
        if (!calme && !photoRef.current && temps % (v.muted ? 4 : 2) === 0) touteSeule(); // avec le son, ça s'ouvre plus souvent
      }
      id = requestAnimationFrame(boucle);
    };

    const vider = () => {
      minuteries.forEach(clearTimeout);
      minuteries.clear();
      [...auto, ...mains].forEach((o) => o?.fermer());
      auto.length = 0;
      mains = [];
    };

    // La vidéo s'ouvre sur un fond crème : la première fois, on commence sur l'image.
    const debut = () => {
      if (v.muted && v.currentTime < 2) v.currentTime = 2;
    };
    v.addEventListener("loadedmetadata", debut, { once: true });

    const obs = new IntersectionObserver(
      (entrees) => {
        const e = entrees[entrees.length - 1]; // le plus récent, si plusieurs arrivent groupés
        if (e.isIntersecting === visible) return;
        visible = e.isIntersecting;
        cancelAnimationFrame(id);
        if (visible) {
          if (!calme) v.play().catch(() => {});
          id = requestAnimationFrame(boucle);
          garnir();
          return;
        }
        // Hors de l'écran, elle se tait : jamais deux vidéos avec le son en même temps.
        v.pause();
        v.muted = true;
        setSon(false);
        photoRef.current = null;
        setPhoto(null);
        vider();
      },
      { threshold: 0.15 },
    );
    obs.observe(zone);
    // Passer du téléphone à l'ordinateur (ou tourner l'écran) change les places : on repart de zéro.
    let largeur = zone.clientWidth;
    const taille = () => {
      if (zone.clientWidth === largeur) return;
      largeur = zone.clientWidth;
      vider();
      if (visible) garnir();
    };
    window.addEventListener("resize", taille);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(id);
      window.removeEventListener("resize", taille);
      v.removeEventListener("loadedmetadata", debut);
      vider();
    };
  }, []);

  useEffect(() => {
    if (!photo) return;
    fermerPhoto.current?.focus({ preventScroll: true });
    const echap = (e: KeyboardEvent) => e.key === "Escape" && montrer(null);
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [photo]);

  const basculerSon = () => {
    const v = video.current;
    if (!v) return;
    v.muted = son;
    if (!son) v.currentTime = 0;
    setSon(!son);
    v.play().catch(() => {
      v.muted = true;
      setSon(false);
    });
  };

  const horsJeu = (e: { target: EventTarget }) => (e.target as Element).closest("[data-poste], [role=dialog], a");
  const point = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = section.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  // En glissant (souris ou doigt), une traînée d'étoiles
  const glisser = (e: PointerEvent) => {
    if (horsJeu(e) || (e.target as Element).closest("[data-photo]") || (e.pointerType !== "mouse" && !e.buttons)) return;
    const p = point(e);
    if (!dernier.current) dernier.current = p;
    else if (Math.hypot(p[0] - dernier.current[0], p[1] - dernier.current[1]) > (section.current!.clientWidth >= 1024 ? 230 : 150)) {
      dernier.current = p;
      ouvrirIci.current(...p);
    }
  };

  const toucher = (e: MouseEvent) => {
    if (horsJeu(e)) return;
    if (appui.current && Math.hypot(e.clientX - appui.current[0], e.clientY - appui.current[1]) > 12) return;
    const etoile = (e.target as Element).closest<HTMLElement>("[data-photo]");
    if (etoile) return montrer(etoile.dataset.photo ?? null);
    setTouche(true);
    dernier.current = point(e);
    ouvrirIci.current(...dernier.current);
  };

  return (
    <section
      id="video-tsara"
      ref={section}
      aria-labelledby="video-tsara-titre"
      onPointerDown={(e) => { appui.current = [e.clientX, e.clientY]; }}
      onPointerMove={glisser}
      onClick={toucher}
      className="grain relative cursor-pointer touch-pan-y select-none overflow-hidden bg-gradient-to-b from-jaune to-ocre px-4 pt-14 pb-[420px] text-nuit [-webkit-touch-callout:none] lg:px-10 lg:py-24 lg:pb-[7.5rem]"
    >
      <div ref={derriere} aria-hidden className="absolute inset-0" />
      <div className="pointer-events-none relative mx-auto grid max-w-[1240px] items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div className="relative z-[2]">
          <h2 id="video-tsara-titre" className="font-display text-[clamp(2.6rem,5.2vw,4.8rem)] leading-[0.98]">
            <span className="sr-only">La fête comme on l&apos;entend</span>
            <span aria-hidden>
              <Ligne texte="La fête" className="[-webkit-text-stroke:0.08em_var(--jaune)] [paint-order:stroke_fill]" />
              <Ligne texte="comme on" className="lettre-affiche text-vert" />
              <Ligne texte="l'entend" className="lettre-affiche text-vert" />
            </span>
          </h2>
          <p className="mt-4 inline-block -rotate-[1.5deg] bg-nuit px-3 py-[7px] font-bold leading-[1.3] text-jaune">
            {touche ? "Une étoile te plaît ? Touche-la." : "Touche où tu veux, la soirée s'ouvre."}
          </p>
        </div>

        <div
          ref={poste}
          data-poste
          className="pointer-events-auto relative z-[2] mx-auto w-[min(84vw,calc(68svh*9/16+24px))] min-w-[270px] rounded-[1.75rem] bg-nuit p-3 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.75)] lg:w-[calc(74svh*9/16+24px)]"
        >
          <button
            ref={ecran}
            type="button"
            onClick={basculerSon}
            aria-label={son ? "Couper le son de la vidéo" : "Mettre le son de la vidéo"}
            className="relative block aspect-[9/16] w-full cursor-pointer overflow-hidden rounded-[1.1rem] bg-jaune focus-visible:outline-4 focus-visible:outline-rouge"
          >
            <video
              ref={video}
              src="/videos/la-fete-comme-on-lentend.mp4"
              poster="/photos/video-la-fete-comme-on-lentend.jpg"
              muted
              loop
              playsInline
              preload="none"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </button>
          <span
            aria-hidden
            className={`pointer-events-none absolute -bottom-[26px] -right-[22px] block transition-[width,height] duration-300 ${son ? "h-[92px] w-[92px]" : "h-[138px] w-[138px]"}`}
            style={{ transform: "rotate(-8deg) scale(calc(1 + var(--b, 0) * 0.14))" }}
          >
            <Etoile creux={0.56} className="absolute inset-0 h-full w-full text-etoile drop-shadow-[0_5px_0_var(--nuit)]" />
            <span className={`absolute inset-0 grid place-items-center pt-1.5 text-center font-affiche uppercase leading-none ${son ? "text-sm" : "text-[22px]"}`}>
              {son ? "Couper" : <>Mets<br />le son</>}
            </span>
          </span>
          <p className="absolute left-1 top-full mt-3.5 text-sm">
            Vidéo : <Compte nom="33fois3" />
            <br />
            Photos : <Compte nom="16mbro" />
          </p>
        </div>
      </div>
      <div ref={devant} aria-hidden className="pointer-events-none absolute inset-0 z-[3]" />

      {photo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo de la soirée"
          onClick={() => {
            montrer(null);
            ecran.current?.focus({ preventScroll: true });
          }}
          className="fixed inset-0 z-50 grid place-items-center bg-nuit/70"
        >
          <figure className="photo-ouverte bg-papier p-2.5 pb-0 shadow-[0_30px_60px_-20px_#000]">
            <div className="relative aspect-[2/3] w-[min(82vw,46svh)] bg-nuit">
              <Image src={`/photos/soiree-2026-10-09-${photo}.jpg`} alt="Soirée TSARA du 9 octobre 2026 au Brewklyn, à Rennes" fill sizes="(min-width: 1024px) 46vh, 82vw" className="object-cover" />
            </div>
            <figcaption className="flex items-center justify-between gap-3 px-0.5 py-2.5 text-sm font-semibold">
              <span>
                TSARA au Brewklyn, 9 oct. 2026
                <br />
                Photo : @16mbro
              </span>
              <button ref={fermerPhoto} type="button" className="min-h-11 rounded-xl bg-nuit px-3.5 font-affiche text-[17px] uppercase text-etoile">
                Fermer
              </button>
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}

// Chaque lettre saute à sa façon sur la bande-son (variable --b, posée sur la section).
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
