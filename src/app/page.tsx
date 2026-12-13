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

export default function Accueil() {
  return (
    <>
      <DonneesStructurees />
      <main>
        <Affiche />
        {/* Jusqu'au 31 déc. 2026, le t-shirt TSARA X CLA passe juste après l'affiche. Ensuite, remettre TSARA d'abord. */}
        <ModuleAchat />
        <Cause />
        <Manifeste />
        <Charte />
        <Soirees />
        <Sons />
      </main>
      <PiedDePage />
      <BarreAchatMobile />
    </>
  );
}
