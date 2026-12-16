import { Affiche } from "@/components/Affiche";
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
        {/* Jusqu'au 31 déc. 2026, le t-shirt TSARA X CLA passe juste après l'affiche. Ensuite, remettre TSARA d'abord. */}
        <ModuleAchat stockServeur={stockServeur} />
        {/* Les gens viennent d'abord voir la prochaine soirée : les soirées juste après le t-shirt (14 déc. 2026). */}
        <Soirees />
        <Cause />
        <Manifeste />
        <Charte />
        <Sons />
      </main>
      <PiedDePage />
      <BarreAchatMobile />
    </>
  );
}
