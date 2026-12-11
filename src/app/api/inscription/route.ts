import { z } from "zod";
import { ajouterInscrit, envoyerMail, esc, gabarit, MAIL_CREW } from "@/lib/mail";

const Body = z.object({ email: z.string().email().max(200), consentement: z.literal(true) });

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Vérifie ton e-mail et coche la case." }, { status: 400 });
  const { email } = parsed.data;

  // Sans clé Resend : réponse d'aperçu, rien n'est stocké (affiché comme tel sur le site).
  if (!process.env.RESEND_API_KEY) return Response.json({ ok: true, apercu: true });

  try {
    // La liste des inscrits vit dans Resend (Contacts), avec désinscription en un clic.
    await ajouterInscrit(email);
  } catch (e) {
    console.error("Inscription non enregistrée", e);
    return Response.json({ error: "L'inscription n'a pas marché. Réessaie dans un instant." }, { status: 502 });
  }
  // Copie au crew, pour garder une trace dans la boîte contact@ (sans bloquer l'inscription).
  if (process.env.MAIL_FROM) {
    await envoyerMail({
      to: MAIL_CREW,
      subject: `Nouvelle inscription aux infos : ${email}`,
      html: gabarit("Nouvelle inscription", `<p style="font-size:16px">${esc(email)} veut recevoir les infos TSARA.</p>`),
    }).catch((e) => console.error("Copie d'inscription non envoyée", e));
  }
  return Response.json({ ok: true });
}
