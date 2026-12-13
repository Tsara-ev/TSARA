import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_TAILLE = { width: 1200, height: 630 };


// Gabarit des aperçus de partage, dans la DA TSARA : deux éléments forts (TSARA + titre), fort contraste.
// Variante « nuit » : fond noir, TSARA rouge. Variante « photo » : photo de soirée bichromie, TSARA blanc.
export async function imageOg(titre: string, variante: "nuit" | "photo" = "photo") {
  const climate = await readFile(join(process.cwd(), "src/app/fonts/ClimateCrisis-1979.otf"));
  const photo = variante === "photo" ? `data:image/jpeg;base64,${(await readFile(join(process.cwd(), "public/photos/soiree-2026-10-09-15.jpg"))).toString("base64")}` : null;
  const etoile = (taille: number, couleur: string) => (
    <svg width={taille} height={taille} viewBox="0 0 100 100"><path d="M50 0 L61 39 L100 50 L61 61 L50 100 L39 61 L0 50 L39 39 Z" fill={couleur} /></svg>
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "#0b0b0b", fontFamily: "Climate", position: "relative" }}>
        {photo && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo} alt="" width={1200} height={630} style={{ position: "absolute", top: -64, left: -64, width: 1200, height: 630, objectFit: "cover" }} />
            <div style={{ position: "absolute", top: -64, left: -64, width: 1200, height: 630, background: "#e8191f", opacity: 0.82, display: "flex" }} />
          </>
        )}
        <div style={{ display: "flex", alignItems: "center", gap: 18, width: "100%" }}>
          {etoile(44, photo ? "#0b0b0b" : "#e8191f")}
          <span style={{ fontSize: 30, color: photo ? "#0b0b0b" : "#f4d21e", textTransform: "uppercase" }}>La fête comme on l&apos;entend</span>
          <span style={{ marginLeft: "auto", fontSize: 24, color: photo ? "#0b0b0b" : "#f6f3ec", opacity: 0.75 }}>tsaraevents.com</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 150, lineHeight: 0.86, color: photo ? "#ffffff" : "#e8191f", letterSpacing: -4 }}>TSARA</span>
          <span style={{ marginTop: 26, alignSelf: "flex-start", fontSize: 56, lineHeight: 1, textTransform: "uppercase", color: photo ? "#ffffff" : "#0b0b0b", background: photo ? "#0b0b0b" : "#f6f3ec", padding: "14px 22px" }}>
            {titre}
          </span>
        </div>
      </div>
    ),
    { ...OG_TAILLE, fonts: [{ name: "Climate", data: climate, style: "normal", weight: 400 }] },
  );
}
