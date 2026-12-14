import type { Metadata, Viewport } from "next";
import { SITE, indexable, metaPage } from "@/lib/site";
import localFont from "next/font/local";
import { Anton, Archivo } from "next/font/google";
import "./globals.css";
import { PanierProvider } from "@/lib/panier";
import { Nav } from "@/components/Nav";
import { TiroirPanier } from "@/components/TiroirPanier";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Analytics } from "@vercel/analytics/next";

const climate = localFont({
  src: "./fonts/ClimateCrisis-Variable.woff2",
  variable: "--font-climate",
  display: "swap",
});
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  applicationName: SITE.nom,
  ...metaPage({
    description: "Des soirées afro, shatta, bouyon, dancehall, salegy, zouk et konpa à Rennes, où l'on danse comme en famille. Prochaine date : le 31 décembre.",
    chemin: "/",
  }),
  ...(indexable ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = { themeColor: "#0b0b0b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${climate.variable} ${anton.variable} ${archivo.variable} h-full antialiased`}>
      <body className="min-h-full">
        <PanierProvider>
          <SmoothScroll />
          <Nav />
          {children}
          <TiroirPanier />
        </PanierProvider>
        <Analytics />
      </body>
    </html>
  );
}
