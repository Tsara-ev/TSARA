import type { Metadata } from "next";
import { metaPage, SITE } from "@/lib/site";
import { Bloc, PageLegale } from "@/components/PageLegale";

export const metadata: Metadata = metaPage({
  titre: "Mentions légales",
  description: "Mentions légales du site TSARA : éditeur, responsable de la publication, hébergeur, propriété intellectuelle et crédits des photos, vidéos et affiches.",
  chemin: "/mentions-legales",
});

export default function MentionsLegales() {
  return (
    <PageLegale surtitre="Infos" titre="Mentions légales" maj="13 décembre 2026">
      <Bloc titre="Éditeur du site">
        <p>
          Le site tsaraevents.com est édité par Dylan Rakotoarivony, entrepreneur individuel (micro-entreprise), exerçant sous le nom TSARA EVENTS.
        </p>
        <ul>
          <li>Adresse : 25 square Fernand Labori, 35700 Rennes, France</li>
          <li>SIREN : XXX XXX XXX</li>
          <li>TVA non applicable, art. 293 B du CGI</li>
          <li>E-mail : <a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
        </ul>
        <p>Responsable de la publication : Dylan Rakotoarivony.</p>
      </Bloc>
      <Bloc titre="Hébergeur">
        <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis · vercel.com</p>
      </Bloc>
      <Bloc titre="Propriété intellectuelle">
        <p>
          Le nom et le logo TSARA, les textes, les visuels, les photos, les vidéos et les affiches de ce site sont protégés par le droit
          d&apos;auteur et le droit des marques. Toute reproduction ou réutilisation sans accord écrit est interdite. Le nom et le logo CLA Book
          appartiennent à CLA Book.
        </p>
      </Bloc>
      <Bloc titre="Crédits">
        <ul>
          <li>Direction artistique et affiches : <a href="https://www.instagram.com/neolcgi/" target="_blank" rel="noopener">@neolcgi</a></li>
          <li>Photos des soirées : <a href="https://www.instagram.com/16mbro/" target="_blank" rel="noopener">Marwan Brault (@16mbro)</a></li>
          <li>Vidéo « La fête comme on l&apos;entend » : <a href="https://www.instagram.com/33fois3/" target="_blank" rel="noopener">@33fois3</a></li>
          <li>Film du t-shirt TSARA X CLA : images <a href="https://www.instagram.com/bisskit05/" target="_blank" rel="noopener">@bisskit05</a>, montage <a href="https://www.instagram.com/33fois3/" target="_blank" rel="noopener">@33fois3</a></li>
          <li>Vidéo du 9 octobre 2026 : <a href="https://www.instagram.com/volcavisuel/" target="_blank" rel="noopener">@volcavisuel</a></li>
          <li>Vidéo du 22 août 2026 au Morex : <a href="https://www.instagram.com/rbcvision_/" target="_blank" rel="noopener">@rbcvision_</a></li>
          <li>Titres : police Climate Crisis (licence SIL Open Font License)</li>
        </ul>
      </Bloc>
      <Bloc titre="Contact">
        <p>Pour toute question sur le site : <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      </Bloc>
    </PageLegale>
  );
}
