import { Affiche } from "@/components/Affiche";
import { VideoTsara } from "@/components/VideoTsara";
import { ModuleAchat } from "@/components/ModuleAchat";
import { Cause } from "@/components/Cause";
import { Manifeste } from "@/components/Manifeste";
import { Soirees } from "@/components/Soirees";
import { Sons } from "@/components/Sons";
import { Charte } from "@/components/Charte";
import { PiedDePage } from "@/components/PiedDePage";
import { BarreAchatMobile } from "@/components/BarreAchatMobile";
import { DonneesStructurees } from "@/components/DonneesStructurees";
import { getStockPourPage } from "@/lib/stock";

export default async function Accueil() {
  const stockServeur = await getStockPourPage();
  return (
    <>
      <DonneesStructurees />
      <main>
        <Affiche />
        <VideoTsara />
        {/* Jusqu'au 31 déc. 2026, le t-shirt TSARA X CLA passe juste après l'affiche et la vidéo. Ensuite, remettre TSARA d'abord. */}
        <ModuleAchat stockServeur={stockServeur} />
        {/* « Où va ton argent » suit le t-shirt, puis les soirées avec le billet du 31 (16 déc. 2026). */}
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
