import { getStripe } from "@/lib/stripe";
import { lireCommande, resumeTailles } from "@/lib/commande";
import { envoyerMail, esc, gabarit, mailActif, MAIL_CREW } from "@/lib/mail";
import { avantNoel, retrait } from "@/lib/product";

// Stripe appelle cette route après un paiement. La signature prouve que l'appel vient bien de Stripe.
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) return new Response("Signature manquante", { status: 400 });

  let event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return new Response("Signature invalide", { status: 400 });
  }

  if (event.type === "checkout.session.completed" && event.data.object.payment_status === "paid") {
    const c = lireCommande(event.data.object);
    console.log("Commande payée", c.id, resumeTailles(c), c.livraison, c.montant);

    if (mailActif()) {
      const site = process.env.NEXT_PUBLIC_SITE_URL || "https://tsaraevents.com";
      const ligne = (k: string, v: string) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#666;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:600">${v}</td></tr>`;
      try {
        // Au crew : tout ce qu'il faut pour remettre le t-shirt.
        await envoyerMail({
          to: MAIL_CREW,
          replyTo: c.email || undefined,
          subject: `Nouvelle commande : ${resumeTailles(c)} · ${c.retrait}`,
          idempotence: `${event.id}-crew`,
          html: gabarit(
            "Nouvelle commande",
            `<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:15px">
              ${ligne("Tailles", esc(resumeTailles(c)))}
              ${ligne("Montant", esc(c.montant))}
              ${ligne("Retrait", esc(c.retrait))}
              ${ligne("Nom", esc(c.nom || "—"))}
              ${ligne("E-mail", c.email ? `<a href="mailto:${esc(c.email)}" style="color:#E8191F">${esc(c.email)}</a>` : "—")}
              ${ligne("Téléphone", c.tel ? `<a href="tel:${esc(c.tel)}" style="color:#E8191F">${esc(c.tel)}</a>` : "—")}
            </table>
            ${c.livraison === "rennes" ? `<p style="margin:18px 0 0;padding:12px;background:#F4F1EA">À faire : contacter l'acheteur pour fixer le lieu de remise à Rennes${avantNoel() ? ", avant le 25 décembre" : ""}. Réponds simplement à ce mail pour lui écrire.</p>` : ""}
            <p style="margin:20px 0 0"><a href="${site}/commandes" style="display:inline-block;background:#E8191F;color:#fff;padding:12px 18px;text-decoration:none;font-weight:700">Voir toutes les commandes</a></p>`,
          ),
        });
        // À l'acheteur : la confirmation, et comment il récupère son t-shirt.
        if (c.email) {
          const r = c.livraison ? retrait(c.livraison) : null;
          await envoyerMail({
            to: c.email,
            replyTo: MAIL_CREW,
            subject: "Ton t-shirt TSARA X CLA est réservé",
            idempotence: `${event.id}-client`,
            html: gabarit(
              "Merci, c'est réservé",
              `<p style="font-size:16px;line-height:1.5;margin:0 0 14px">${c.nom ? `Salut ${esc(c.nom.split(" ")[0])}, m` : "M"}erci pour ta commande : <b>${esc(resumeTailles(c))}</b>, pour ${esc(c.montant)}.</p>
              <p style="font-size:16px;line-height:1.5;margin:0 0 14px"><b>Retrait : ${esc(c.retrait)}.</b> ${r ? esc(r.detail) : ""}</p>
              <p style="font-size:16px;line-height:1.5;margin:0 0 14px">100 % des bénéfices vont à CLA Book, pour ses maraudes : des repas pour des enfants à Madagascar. Un peu d'amour, ça se partage.</p>
              <p style="font-size:14px;line-height:1.5;margin:0;color:#666">Une question ? Réponds simplement à ce mail.</p>`,
            ),
          });
        }
      } catch (e) {
        // Stripe renverra l'événement plus tard ; la clé d'idempotence évite les doublons.
        console.error("Mail de commande non envoyé", c.id, e);
        return new Response("Mail non envoyé", { status: 500 });
      }
    }
  }

  return new Response(null, { status: 200 });
}
