import type { ReactNode } from "react";
import { PiedDePage } from "./PiedDePage";

// Gabarit des pages légales : même typographie que la charte, sur fond blanc.
export function PageLegale({ surtitre, titre, maj, children }: { surtitre: string; titre: string; maj: string; children: ReactNode }) {
  return (
    <>
      <main className="bg-blanc pt-16 text-nuit">
        <article className="mx-auto max-w-[760px] px-4 pb-24 md:px-10">
          <header className="py-16 md:py-24">
            <p className="font-affiche text-2xl uppercase text-rouge">{surtitre}</p>
            <h1 className="mt-4 font-display text-[clamp(2.6rem,8vw,5rem)] leading-[0.9]">{titre}</h1>
            <p className="mt-4 text-sm font-semibold text-nuit/60">Dernière mise à jour : {maj}</p>
          </header>
          <div className="legal space-y-10 text-lg leading-relaxed">{children}</div>
        </article>
      </main>
      <PiedDePage />
    </>
  );
}

export function Bloc({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <section className="border-t-2 border-nuit/15 pt-8">
      <h2 className="font-affiche text-2xl uppercase text-rouge">{titre}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

// Information légale manquante : visible et repérable, à compléter avant publication.
export function AC({ children }: { children: ReactNode }) {
  return <mark className="rounded bg-jaune px-1 font-semibold text-nuit">[À COMPLÉTER : {children}]</mark>;
}
