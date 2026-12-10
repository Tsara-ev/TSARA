import type { Metadata } from "next";
import localFont from "next/font/local";
import { Anton, Archivo } from "next/font/google";
import "./globals.css";
import { PanierProvider } from "@/lib/panier";
import { Nav } from "@/components/Nav";
import { TiroirPanier } from "@/components/TiroirPanier";
import { SmoothScroll } from "@/components/SmoothScroll";

const climate = localFont({
  src: "./fonts/ClimateCrisis-Variable.woff2",
  variable: "--font-climate",
  display: "swap",
});
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

export const metadata: Metadata = {
  title: "TSARA · La fête comme on l'entend",
  description:
    "TSARA, ce sont des soirées à Rennes où l'on danse comme en famille, sans discrimination, en prenant soin les uns des autres. Prochaines dates, photos, charte et le t-shirt solidaire TSARA X CLA.",
};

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
      </body>
    </html>
  );
}
