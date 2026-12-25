import { timingSafeEqual } from "node:crypto";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { lireCommande, resumeTailles, type Commande } from "@/lib/commande";
import { esc } from "@/lib/mail";
import { INITIAL_STOCK, SIZES, VENTES_HORS_SITE } from "@/lib/product";

// Suivi des commandes, réservé au crew : https://tsaraevents.com/commandes
// Identifiant « tsara », mot de passe = variable COMMANDES_MOT_DE_PASSE (Vercel).
// « Remis » est noté sur le paiement Stripe (metadata), donc sans base de données.

function autorise(request: Request) {
  const attendu = process.env.COMMANDES_MOT_DE_PASSE;
  if (!attendu) return false;
  const [type, valeur] = (request.headers.get("authorization") ?? "").split(" ");
  if (type !== "Basic" || !valeur) return false;
  const [id, ...reste] = Buffer.from(valeur, "base64").toString().split(":");
  const a = Buffer.from(reste.join(":")), b = Buffer.from(attendu);
  return id === "tsara" && a.length === b.length && timingSafeEqual(a, b);
}

const refus = () =>
  new Response(process.env.COMMANDES_MOT_DE_PASSE ? "Accès réservé au crew TSARA." : "Page désactivée : COMMANDES_MOT_DE_PASSE n'est pas configuré.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Commandes TSARA", charset="UTF-8"', "Content-Type": "text/plain; charset=utf-8" },
  });

type Ligne = Commande & { remis: string | null; rembourse: boolean };

async function lister(): Promise<Ligne[]> {
  const lignes: Ligne[] = [];
  for await (const s of getStripe().checkout.sessions.list({ status: "complete", limit: 100, expand: ["data.payment_intent.latest_charge"] })) {
    if (s.payment_status !== "paid") continue;
    const pi = s.payment_intent as Stripe.PaymentIntent | null;
    const charge = pi?.latest_charge as Stripe.Charge | null | undefined;
    lignes.push({ ...lireCommande(s), remis: pi?.metadata?.remis ?? null, rembourse: Boolean(charge?.refunded) });
  }
  return lignes;
}

const date = (d: Date) => d.toLocaleString("fr-FR", { timeZone: "Europe/Paris", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

export async function GET(request: Request) {
  if (!autorise(request)) return refus();
  const lignes = await lister();
  const actives = lignes.filter((l) => !l.rembourse);

  if (new URL(request.url).searchParams.get("format") === "csv") {
    const cel = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const csv = [
      "date;nom;email;telephone;tailles;montant;retrait;remis;rembourse",
      ...lignes.map((l) => [l.date.toISOString(), l.nom, l.email, l.tel, resumeTailles(l), l.montant, l.retrait, l.remis ?? "", l.rembourse ? "oui" : ""].map(cel).join(";")),
    ].join("\n");
    return new Response("﻿" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="commandes-tsara.csv"' } });
  }

  const vendus = Object.fromEntries(SIZES.map((s) => [s, 0])) as Record<string, number>;
  for (const l of actives) for (const t of l.tailles) vendus[t.taille] = (vendus[t.taille] ?? 0) + t.qte;
  for (const v of VENTES_HORS_SITE) vendus[v.taille] += v.qte;
  const total = Object.values(vendus).reduce((a, b) => a + b, 0);
  const aRemettre = actives.filter((l) => !l.remis);

  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Commandes TSARA X CLA</title><style>
body{margin:0;background:#0B0B0B;color:#F4F1EA;font:15px/1.45 Helvetica,Arial,sans-serif}
main{max-width:1100px;margin:0 auto;padding:28px 18px}
h1{font-size:28px;margin:0 0 4px;text-transform:uppercase}h1 b{color:#E8191F}
.chiffres{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}
.chiffres div{background:#1a1a1a;padding:12px 16px;min-width:120px}.chiffres strong{display:block;font-size:26px;color:#fff}
.carte{background:#F4F1EA;color:#0B0B0B;padding:16px;margin:0 0 10px;display:grid;grid-template-columns:1fr auto;gap:6px 16px;align-items:center}
.carte.remis{opacity:.55}.carte.rembourse{opacity:.4;text-decoration:line-through}
.carte h2{margin:0;font-size:18px}.carte p{margin:0;font-size:14px}.carte a{color:#E8191F}
.tag{display:inline-block;font-size:12px;font-weight:700;padding:2px 8px;margin-left:6px;background:#E8191F;color:#fff;text-transform:uppercase}
.tag.ok{background:#1F9A45}
button{font:inherit;font-weight:700;border:0;padding:10px 14px;cursor:pointer;background:#0B0B0B;color:#fff}
.remis button{background:#fff;color:#0B0B0B;border:1px solid #0B0B0B}
.liens a{color:#F4F1EA;margin-right:14px}
</style></head><body><main>
<h1>Commandes <b>TSARA X CLA</b></h1>
<p class="liens"><a href="/commandes">Actualiser</a><a href="/commandes?format=csv">Télécharger en CSV</a><a href="https://dashboard.stripe.com/payments" target="_blank" rel="noopener">Ouvrir Stripe</a></p>
<div class="chiffres">
<div>Vendus<strong>${total} / ${Object.values(INITIAL_STOCK).reduce((a, b) => a + b, 0)}</strong></div>
${SIZES.map((s) => `<div>${s}<strong>${vendus[s]} / ${INITIAL_STOCK[s]}</strong></div>`).join("")}
<div>À remettre<strong>${aRemettre.length}</strong></div>
</div>
${lignes.length === 0 ? "<p>Aucune commande pour l'instant.</p>" : ""}
${lignes
  .map(
    (l) => `<div class="carte${l.remis ? " remis" : ""}${l.rembourse ? " rembourse" : ""}">
<div><h2>${esc(resumeTailles(l))} · ${esc(l.montant)}${l.rembourse ? '<span class="tag">Remboursé</span>' : l.remis ? '<span class="tag ok">Remis</span>' : `<span class="tag">${esc(l.livraison === "rennes" ? "Avant Noël" : "31 déc.")}</span>`}</h2>
<p><b>${esc(l.nom || "Sans nom")}</b> · <a href="mailto:${esc(l.email)}">${esc(l.email)}</a>${l.tel ? ` · <a href="tel:${esc(l.tel)}">${esc(l.tel)}</a>` : ""}</p>
<p>${esc(l.retrait)} · commandé le ${esc(date(l.date))}${l.remis ? ` · remis le ${esc(date(new Date(l.remis)))}` : ""}</p></div>
${l.paiement && !l.rembourse ? `<form method="post"><input type="hidden" name="paiement" value="${esc(l.paiement)}"><input type="hidden" name="remis" value="${l.remis ? "non" : "oui"}"><button>${l.remis ? "Annuler « remis »" : "Marquer remis"}</button></form>` : "<span></span>"}
</div>`,
  )
  .join("")}
${VENTES_HORS_SITE.map((v) => `<div class="carte"><div><h2>${esc(`${v.qte} × ${v.taille}`)}<span class="tag ok">Hors site</span></h2><p>Vendu en main propre, sans passer par le site · ${esc(v.note)}</p></div><span></span></div>`).join("")}
</main></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}

export async function POST(request: Request) {
  if (!autorise(request)) return refus();
  // Le formulaire doit venir de cette page.
  const origine = request.headers.get("origin");
  if (origine && origine !== new URL(request.url).origin) return new Response("Origine refusée", { status: 403 });
  const fd = await request.formData();
  const paiement = String(fd.get("paiement") ?? "");
  if (!/^pi_[A-Za-z0-9]+$/.test(paiement)) return new Response("Paiement invalide", { status: 400 });
  await getStripe().paymentIntents.update(paiement, { metadata: { remis: fd.get("remis") === "oui" ? new Date().toISOString() : "" } });
  return Response.redirect(new URL("/commandes", request.url), 303);
}
