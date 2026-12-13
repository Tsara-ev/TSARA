import type { Metadata } from "next";
import { metaPage, SITE } from "@/lib/site";
import { Bloc, PageLegale } from "@/components/PageLegale";
import { PRICE_EUR } from "@/lib/product";

export const metadata: Metadata = metaPage({
  titre: "Conditions générales de vente",
  description: "Conditions de vente du t-shirt TSARA X CLA : prix, commande, paiement Stripe, retrait à Rennes, droit de rétractation, garanties et litiges.",
  chemin: "/cgv",
});

export default function Cgv() {
  const mail = <a href={`mailto:${SITE.email}`}>{SITE.email}</a>;
  return (
    <PageLegale surtitre="Boutique" titre="Conditions générales de vente" maj="13 décembre 2026">
      <Bloc titre="Le vendeur">
        <p>
          Dylan Rakotoarivony, entrepreneur individuel exerçant sous le nom TSARA EVENTS, 25 square Fernand Labori, 35700 Rennes. SIREN :{" "}
          XXX XXX XXX. Contact : {mail}.
        </p>
        <p>
          Ces conditions s&apos;appliquent à la vente en ligne du t-shirt TSARA X CLA sur tsaraevents.com, à des particuliers. Les billets des
          soirées sont vendus par Shotgun, selon ses propres conditions.
        </p>
      </Bloc>
      <Bloc titre="Le produit et le prix">
        <p>
          T-shirt TSARA X CLA, édition limitée à 40 pièces (tailles S, M, L, XL), dans la limite du stock affiché en direct sur le site. Prix :{" "}
          {PRICE_EUR} € l&apos;unité, TVA non applicable (art. 293 B du CGI). Pas de frais de livraison : le t-shirt se récupère à Rennes. 100 %
          des bénéfices de la vente sont reversés à CLA Book.
        </p>
      </Bloc>
      <Bloc titre="Commande et paiement">
        <p>
          Tu choisis ta taille, ta quantité et ton mode de retrait, puis tu paies en ligne par carte sur la page sécurisée de Stripe. La commande
          est ferme une fois le paiement accepté ; tu reçois alors une confirmation par e-mail.
        </p>
      </Bloc>
      <Bloc titre="Retrait du t-shirt">
        <ul>
          <li>En main propre à Rennes avant le 25 décembre 2026, à un lieu fixé ensemble par e-mail ou par téléphone ;</li>
          <li>ou le 31 décembre 2026, à la soirée TSARA &amp; Friends au Grand Bain (Rennes). Le billet de la soirée n&apos;est pas compris.</li>
        </ul>
        <p>Pas d&apos;envoi postal pour l&apos;instant. Si tu ne peux pas venir à la date prévue, ton t-shirt reste réservé : on convient ensemble d&apos;un autre moment pour te le remettre.</p>
      </Bloc>
      <Bloc titre="Droit de rétractation">
        <p>
          Tu disposes de 14 jours à compter du jour où tu récupères le t-shirt pour te rétracter, sans avoir à te justifier. Préviens-nous par
          e-mail à {mail} en indiquant ta commande.
        </p>
        <p>
          Retour du t-shirt : écris-nous, et on se retrouve à Rennes pour le récupérer, sans frais pour toi. Le t-shirt doit être rendu non porté, dans son état d&apos;origine. On te rembourse avec le même moyen de
          paiement, au plus tard 14 jours après ta demande ; on peut attendre d&apos;avoir récupéré le t-shirt pour rembourser.
        </p>
      </Bloc>
      <Bloc titre="Garanties">
        <p>
          Le t-shirt bénéficie de la garantie légale de conformité (articles L217-3 et suivants du Code de la consommation, 2 ans à compter de la
          remise) et de la garantie des vices cachés (articles 1641 et suivants du Code civil). Écris-nous à {mail} en cas de problème.
        </p>
      </Bloc>
      <Bloc titre="Litiges et droit applicable">
        <p>
          Ces conditions sont soumises au droit français. En cas de désaccord, écris-nous d&apos;abord : on cherchera une solution ensemble. Tu peux
          aussi recourir gratuitement à un médiateur de la consommation (désignation en cours ; ses coordonnées seront indiquées ici).
        </p>
      </Bloc>
    </PageLegale>
  );
}
