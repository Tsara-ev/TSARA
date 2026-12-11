import "server-only";

// Envoi d'e-mails et liste d'inscrits, via Resend (https://resend.com), sans dépendance : simple fetch.
// Variables (Vercel) :
//   RESEND_API_KEY     clé Resend. Sans elle, rien n'est envoyé (le site marche quand même).
//   MAIL_FROM          expéditeur, ex. "TSARA <commandes@tsaraevents.com>" (domaine vérifié dans Resend).
//   MAIL_CREW          qui reçoit les commandes et les inscriptions. Défaut : contact@tsaraevents.com
//   RESEND_SEGMENT_ID  facultatif : segment Resend où ranger les inscrits aux infos.

const API = "https://api.resend.com";
export const MAIL_CREW = process.env.MAIL_CREW || "contact@tsaraevents.com";

export const mailActif = () => Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);

async function resend(path: string, body: unknown, idempotence?: string) {
  const r = await fetch(API + path, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(idempotence ? { "Idempotency-Key": idempotence.slice(0, 256) } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Resend ${path} ${r.status} ${await r.text().catch(() => "")}`);
  return r.json().catch(() => ({}));
}

export function envoyerMail(m: { to: string | string[]; subject: string; html: string; replyTo?: string; idempotence?: string }) {
  return resend(
    "/emails",
    { from: process.env.MAIL_FROM, to: m.to, subject: m.subject, html: m.html, ...(m.replyTo ? { reply_to: m.replyTo } : {}) },
    m.idempotence,
  );
}

export async function ajouterInscrit(email: string) {
  const segment = process.env.RESEND_SEGMENT_ID;
  try {
    await resend("/contacts", { email, unsubscribed: false, ...(segment ? { segments: [{ id: segment }] } : {}) });
  } catch (e) {
    // Déjà inscrit : ce n'est pas une erreur pour la personne.
    if (!/ 409 | 422 |already exists/i.test(String(e))) throw e;
  }
}

// Échappe le texte venu de l'extérieur avant de le mettre dans un e-mail HTML.
export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Gabarit sobre aux couleurs TSARA (les clients mail ignorent la plupart du CSS).
export const gabarit = (titre: string, corps: string) => `<!doctype html><html lang="fr"><body style="margin:0;background:#F4F1EA;font-family:Helvetica,Arial,sans-serif;color:#0B0B0B">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF">
<tr><td style="background:#0B0B0B;padding:22px 28px;color:#FFFFFF;font-size:22px;font-weight:900;letter-spacing:.04em">TSARA <span style="color:#E8191F">×</span> CLA BOOK</td></tr>
<tr><td style="padding:28px"><h1 style="margin:0 0 16px;font-size:24px;line-height:1.15;text-transform:uppercase;color:#E8191F">${titre}</h1>${corps}</td></tr>
<tr><td style="padding:18px 28px;background:#0B0B0B;color:#F4F1EA;font-size:13px">TSARA · Rennes · contact@tsaraevents.com · Instagram @tsara.events</td></tr>
</table></td></tr></table></body></html>`;
