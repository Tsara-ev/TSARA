import { Affiche } from "@/components/Affiche";
import { ModuleAchat } from "@/components/ModuleAchat";
import { Cause } from "@/components/Cause";
import { Manifeste } from "@/components/Manifeste";
import { Soirees } from "@/components/Soirees";
import { Sons } from "@/components/Sons";
import { Charte } from "@/components/Charte";
import { PiedDePage } from "@/components/PiedDePage";
import { BarreAchatMobile } from "@/components/BarreAchatMobile";

export default function Accueil() {
  return (
    <>
      <main>
        <Affiche />
        <Manifeste />
        <Charte />
        <Soirees />
        <Sons />
        <ModuleAchat />
        <Cause />
      </main>
      <PiedDePage />
      <BarreAchatMobile />
    </>
  );
}
