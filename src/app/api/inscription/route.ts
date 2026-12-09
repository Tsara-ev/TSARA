import { z } from "zod";

const Body = z.object({ email: z.string().email().max(200), consentement: z.literal(true) });

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Vérifie ton e-mail et coche la case." }, { status: 400 });
  // shortcut: pas encore de base (Supabase) ni d'outil d'envoi (Brevo/Resend) : réponse d'aperçu, rien n'est stocké.
  return Response.json({ ok: true, apercu: true });
}
