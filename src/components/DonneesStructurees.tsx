import { SITE } from "@/lib/site";
import { PRICE_EUR } from "@/lib/product";

// JSON-LD de l'accueil : l'organisation, la prochaine soirée et le t-shirt.
// La soirée est à retirer (ou remplacer) après le 1er janvier 2027.
export function DonneesStructurees() {
  const org = {
    "@type": "Organization",
    "@id": `${SITE.url}/#tsara`,
    name: SITE.nom,
    slogan: SITE.slogan,
    url: SITE.url,
    logo: `${SITE.url}/brand/logo-rouge.png`,
    email: SITE.email,
    address: { "@type": "PostalAddress", addressLocality: "Rennes", addressCountry: "FR" },
    sameAs: SITE.reseaux,
  };
  const soiree = {
    "@type": "Event",
    name: "TSARA & Friends",
    description: "Une édition spéciale de TSARA : le crew partage les platines avec deux amis proches, Soas et Heatfool. Afro, shatta, bouyon, dancehall, salegy, zouk, konpa.",
    startDate: "2026-12-31T22:00:00+01:00",
    endDate: "2027-01-01T06:00:00+01:00",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: "Grand Bain", address: { "@type": "PostalAddress", addressLocality: "Rennes", addressCountry: "FR" } },
    image: [`${SITE.url}/brand/affiche-v.jpg`],
    organizer: { "@id": `${SITE.url}/#tsara` },
    offers: { "@type": "Offer", url: "https://shotgun.live/events/tsara-friends", availability: "https://schema.org/SoldOut" },
  };
  const tshirt = {
    "@type": "Product",
    name: "T-shirt TSARA X CLA",
    description: "T-shirt blanc designé par TSARA pour « Un peu d'amour », la collection 2027 de CLA Book. Édition limitée à 40 pièces, 100 % des bénéfices pour CLA Book.",
    image: [`${SITE.url}/brand/tshirt-devant.png`, `${SITE.url}/brand/tshirt-dos.png`],
    brand: { "@id": `${SITE.url}/#tsara` },
    offers: { "@type": "Offer", url: `${SITE.url}/#t-shirt`, price: PRICE_EUR.toFixed(2), priceCurrency: "EUR", availability: "https://schema.org/LimitedAvailability" },
  };
  const graphe = { "@context": "https://schema.org", "@graph": [org, soiree, tshirt] };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graphe).replace(/</g, "\\u003c") }} />;
}
