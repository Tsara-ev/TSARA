import type { Metadata } from "next";
import { metaPage, SITE } from "@/lib/site";
import { Bloc, PageLegale } from "@/components/PageLegale";

export const metadata: Metadata = metaPage({
  titre: "Confidentialité",
  description: "Comment TSARA traite tes données : inscription aux infos, commande du t-shirt, durées de conservation, sous-traitants, cookies et tes droits RGPD.",
  chemin: "/confidentialite",
});

export default function Confidentialite() {
  const mail = <a href={`mailto:${SITE.email}`}>{SITE.email}</a>;
  return (
    <PageLegale surtitre="Tes données" titre="Politique de confidentialité" maj="13 décembre 2026">
      <Bloc titre="Qui est responsable de tes données">
        <p>Dylan Rakotoarivony, entrepreneur individuel (TSARA EVENTS), 25 square Fernand Labori, 35700 Rennes. Contact : {mail}.</p>
        <p>On collecte le minimum, on ne vend rien et on ne fait pas de publicité ciblée.</p>
      </Bloc>
      <Bloc titre="Inscription aux infos TSARA">
        <ul>
          <li>Données : ton adresse e-mail.</li>
          <li>Pourquoi : te prévenir des prochaines soirées et des prochains drops.</li>
          <li>Base légale : ton consentement (case à cocher, jamais pré-cochée).</li>
          <li>Durée : jusqu&apos;à ta désinscription, et au plus 3 ans après ta dernière interaction avec nos e-mails. Puis on supprime.</li>
          <li>Désinscription : un lien dans chaque e-mail, ou un message à {mail}.</li>
        </ul>
      </Bloc>
      <Bloc titre="Commande du t-shirt TSARA X CLA">
        <ul>
          <li>Données : nom, e-mail, téléphone, taille et quantité, mode de retrait choisi. Le paiement est saisi chez Stripe : on ne voit jamais ton numéro de carte.</li>
          <li>Pourquoi : traiter ta commande, te contacter pour la remise du t-shirt, t&apos;envoyer la confirmation.</li>
          <li>Base légale : l&apos;exécution du contrat de vente.</li>
          <li>Durée : le temps de la commande et du suivi, puis les pièces comptables sont gardées 10 ans (obligation légale).</li>
        </ul>
      </Bloc>
      <Bloc titre="Sous-traitants et lieux d'hébergement">
        <ul>
          <li>Vercel Inc. (États-Unis) : hébergement du site et mesure d&apos;audience.</li>
          <li>Stripe (Stripe Payments Europe, Irlande) : paiement en ligne.</li>
          <li>Resend (États-Unis) : envoi des e-mails et liste des inscrits, données hébergées en Irlande.</li>
        </ul>
        <p>
          Certains de ces prestataires sont situés aux États-Unis. Les transferts de données hors de l&apos;Union européenne sont encadrés par les garanties prévues dans leurs contrats
          (clauses contractuelles types de la Commission européenne ou Data Privacy Framework UE-États-Unis).
        </p>
      </Bloc>
      <Bloc titre="Cookies et stockage local">
        <p>
          Le site n&apos;utilise ni publicité ni cookie de suivi. Pour savoir combien de personnes passent et quelles pages sont lues,
          on utilise Vercel Web Analytics : il ne dépose aucun cookie, ne garde pas ton adresse IP et ne permet pas de t&apos;identifier
          (les visites sont comptées de façon anonyme et regroupées). Ton panier est gardé dans le stockage local de ton navigateur,
          seulement pour que tu ne le perdes pas : c&apos;est nécessaire au service et ça ne demande pas de consentement.
        </p>
        <p>
          Le lecteur Spotify de la section « Notre hymne » ne se charge que si tu cliques dessus. Spotify peut alors déposer ses propres
          cookies, selon sa politique de confidentialité.
        </p>
      </Bloc>
      <Bloc titre="Tes droits">
        <p>
          Tu peux accéder à tes données, les rectifier, les effacer, t&apos;opposer à leur traitement, en limiter l&apos;usage, les récupérer, et
          retirer ton consentement à tout moment. Écris à {mail} : on répond sous un mois.
        </p>
        <p>
          Si tu estimes que tes droits ne sont pas respectés, tu peux saisir la CNIL (cnil.fr).
        </p>
      </Bloc>
    </PageLegale>
  );
}
