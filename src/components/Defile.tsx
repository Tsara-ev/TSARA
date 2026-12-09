import { Etoile } from "./Etoile";

// Bandeau d'affiche qui défile. Le texte est doublé pour une boucle sans couture.
export function Defile({ mots, className = "", duree = 32, inverse = false }: { mots: string[]; className?: string; duree?: number; inverse?: boolean }) {
  const ligne = (cle: string) => (
    <div key={cle} className="flex shrink-0 items-center" aria-hidden={cle === "b"}>
      {mots.map((m, i) => (
        <span key={i} className="flex items-center">
          <span className="px-5">{m}</span>
          <Etoile className="h-[0.6em] w-[0.6em]" />
        </span>
      ))}
    </div>
  );
  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div
        className="defile flex w-max"
        style={{ ["--duree" as string]: `${duree}s`, animationDirection: inverse ? "reverse" : undefined }}
      >
        {ligne("a")}
        {ligne("b")}
      </div>
    </div>
  );
}
