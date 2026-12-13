import type { Metadata } from "next";
import Link from "next/link";
import { metaPage } from "@/lib/site";
import { BandeauCharte, Signature } from "@/components/Charte";
import { PiedDePage } from "@/components/PiedDePage";

export const metadata: Metadata = metaPage({
  titre: "Notre charte",
  description: "Chez TSARA, le respect de chacun ne se négocie pas. Racisme, homophobie, transphobie, violences sexistes et sexuelles : pas de place dans nos soirées.",
  chemin: "/charte",
});

// Texte du carrousel « Consentement » publié par TSARA (octobre 2026), coquilles corrigées, sens inchangé.
export default function PageCharte() {
  return (
    <>
      <main className="bg-blanc pt-16 text-nuit">
        <BandeauCharte />

        <article className="mx-auto max-w-[760px] px-4 md:px-10">
          <header className="py-20 md:py-28">
            <p className="font-affiche text-2xl uppercase text-rouge">Notre charte</p>
            <h1 className="mt-4 font-display text-[clamp(3rem,10vw,6.5rem)] leading-[0.88]">
              Avec <span className="text-rouge">sincérité</span>
            </h1>
          </header>

          <section aria-labelledby="c-rassembler" className="border-t-2 border-nuit/15 py-14">
            <h2 id="c-rassembler" className="font-affiche text-xl uppercase text-rouge">Rassembler</h2>
            <p className="mt-4 text-[clamp(1.35rem,2.6vw,1.9rem)] font-semibold leading-snug">
              Dans ce sentiment de nostalgie, <span className="text-rouge">TSARA</span> a pour but de rassembler la danse, l&apos;amusement, la
              rencontre avec l&apos;autre, dans le respect mutuel des personnes qui nous entourent au quotidien.
            </p>
            <p className="mt-6 text-lg">Et en parlant de respect…</p>
          </section>

          <section aria-labelledby="c-consentement" className="border-t-2 border-nuit/15 py-14">
            <h2 id="c-consentement" className="font-affiche text-xl uppercase text-rouge">Consentement</h2>
            <div className="mt-4 space-y-6 text-[clamp(1.2rem,2.2vw,1.6rem)] leading-snug">
              <p>
                <span className="font-semibold text-rouge">TSARA</span> met un point d&apos;honneur à sa politique de consentement.
              </p>
              <p>Le respect des personnes, contre toute forme de discrimination, n&apos;est en aucun cas à contester.</p>
              <p>
                <strong className="font-bold uppercase text-rouge underline decoration-2 underline-offset-4">
                  Racisme, homophobie, transphobie, VSS*
                </strong>{" "}
                et toute autre forme de violence n&apos;ont pas leur place dans nos soirées.
              </p>
              <p>Aucun comportement de ce genre ne sera toléré ni accepté. Et si ça dérange qui que ce soit…</p>
            </div>
            <p className="mt-10 font-display text-[clamp(3.2rem,11vw,7rem)] leading-[0.88] text-rouge">Ça dégage.</p>
            <p className="mt-6 text-sm font-semibold uppercase tracking-wide">*Violences sexistes et sexuelles</p>
          </section>

          <section aria-labelledby="c-chez-nous" className="border-t-2 border-nuit/15 py-14">
            <h2 id="c-chez-nous" className="font-affiche text-xl uppercase text-rouge">Comme chez nous</h2>
            <div className="mt-4 space-y-6 text-[clamp(1.2rem,2.2vw,1.6rem)] leading-snug">
              <p>
                <span className="font-semibold text-rouge">TSARA</span>, là où la convivialité et l&apos;inclusivité ont une place importante et
                primordiale dans nos événements.
              </p>
              <p>
                Un espace sans frontières, qui retranscrit avec sincérité l&apos;ambiance comme on la connaît, ou comme on l&apos;a connue, chez
                nous.
              </p>
            </div>
            <p className="mt-10 font-display text-[clamp(2.2rem,6vw,4rem)] leading-[0.95]">
              C&apos;est la fête comme on <span className="text-rouge">l&apos;entend.</span>
            </p>
          </section>

          <footer className="flex flex-col items-start gap-10 border-t-2 border-nuit/15 py-16 md:flex-row md:items-center md:justify-between">
            <Signature className="h-auto w-64" />
            <Link
              href="/#soirees"
              className="inline-flex min-h-12 items-center rounded-full bg-nuit px-6 font-semibold text-blanc transition-transform duration-150 ease-out hover:bg-rouge active:scale-[0.97]"
            >
              Voir les soirées
            </Link>
          </footer>
        </article>

        <BandeauCharte bas />
      </main>
      <PiedDePage />
    </>
  );
}
