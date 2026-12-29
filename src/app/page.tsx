import { Affiche } from "@/components/Affiche";
import { VideoTsara } from "@/components/VideoTsara";
import { ModuleAchat } from "@/components/ModuleAchat";
import { Cause } from "@/components/Cause";
import { Manifeste } from "@/components/Manifeste";
import { ProchaineSoiree } from "@/components/ProchaineSoiree";
import { Soirees } from "@/components/Soirees";
import { Sons } from "@/components/Sons";
import { Charte } from "@/components/Charte";
import { PiedDePage } from "@/components/PiedDePage";
import { BarreAchatMobile } from "@/components/BarreAchatMobile";
import { Elan } from "@/components/Elan";
import { DonneesStructurees } from "@/components/DonneesStructurees";
import { getStockPourPage } from "@/lib/stock";

export default async function Accueil() {
  const stockServeur = await getStockPourPage();
  return (
    <>
      <DonneesStructurees />
      <Elan />
      <main>
        <Affiche />
        {/* Les places d'abord (29 déc. 2026) : la prochaine soirée passe juste après l'affiche, avant la vidéo et la collection. */}
        <section aria-label="Prochaine soirée" className="grain relative bg-papier px-4 py-12 text-nuit md:px-10 md:py-20">
          <div className="relative z-[1] mx-auto max-w-[1240px]">
            <ProchaineSoiree />
          </div>
        </section>
        <VideoTsara />
        {/* Jusqu'au 31 déc. 2026, le t-shirt TSARA X CLA passe avant le reste. Ensuite, remettre TSARA d'abord. */}
        <ModuleAchat stockServeur={stockServeur} />
        {/* « Où va ton argent » suit toujours le t-shirt. */}
        <Cause />
        <Soirees />
        <Manifeste />
        <Charte />
        <Sons />
      </main>
      <PiedDePage />
      <BarreAchatMobile />
    </>
  );
}
