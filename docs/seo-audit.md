# Audit SEO et légal avant lancement — 13 déc. 2026

**Stack** : Next.js 16 (App Router, `cacheComponents`), Tailwind v4, hébergé sur Vercel (projet `tsara-site`), domaine de production `https://tsaraevents.com`. Pas de CMS. Une seule langue : français (`<html lang="fr">`).

**DA (déjà écrite dans `src/app/globals.css` et le brand book)** : noir nuit `#0b0b0b`, papier `#f6f3ec`, blanc `#ffffff`, rouge TSARA `#e8191f` (rouge sombre `#b3080d`), accents affiche jaune `#f4d21e` et vert `#1f9a45`. Polices : Climate Crisis (titres, majuscules), Anton (étiquettes), Archivo (texte). Logo : wordmark « TSARA » rouge ou blanc (`public/brand/logo-rouge.png`, `logo-blanc.png`).

## Pages
| Route | Rôle | Indexable ? |
|---|---|---|
| `/` | Accueil (affiche, t-shirt, cause, manifeste, charte, soirées, hymne) | oui |
| `/charte` | Charte de la soirée | oui |
| `/commande` | Aperçu de paiement | non (déjà `noindex`) |
| `/merci` | Après paiement Stripe | non (à passer en `noindex`) |
| `/commandes` | Suivi privé des commandes (Basic auth) | non (déjà `noindex` + `X-Robots-Tag`) |
| `/api/*` | Checkout, inscription, stock, webhook Stripe | non |

## Audit
| Point | État | Détail |
|---|---|---|
| Title / description | **À corriger** | Accueil et `/charte` en ont un, sans modèle commun. Description de l'accueil : 196 caractères (cible 140-160). `/merci` : aucune. |
| Canonical | **Manquant** | Aucun `metadataBase` ni `alternates.canonical`. |
| hreflang | OK (sans objet) | Site en français seulement. |
| robots.txt | **Manquant** | Pas de `app/robots.ts`. Rien ne bloque `/api`, `/commandes`, `/commande`, `/merci`. |
| Previews en `noindex` | **Manquant** | Les déploiements de preview Vercel (`VERCEL_ENV=preview`) sont indexables. |
| sitemap.xml | **Manquant** | Pas de `app/sitemap.ts`. |
| Données structurées | **Manquant** | Aucun JSON-LD. Candidats : `Organization` (TSARA, `sameAs` Instagram/TikTok), `Event` (TSARA & Friends, 31 déc., Grand Bain, offre Shotgun), `Product` (t-shirt TSARA X CLA, 30 €, stock vivant). |
| Un seul h1 par page | OK | Accueil : « TSARA » (affiche). `/charte` : un h1. `/commande` : un h1. |
| Hiérarchie des titres | OK | h2 par section. |
| `alt` des images | OK | Images décoratives en `alt=""` (envol du t-shirt, tirage dans le panier, affiche du billet dont le lien porte un `aria-label`). Les autres ont un alt descriptif. |
| `lang` | OK | `fr`. |
| Page 404 | **Manquant** | Page par défaut de Next.js, hors DA. |
| Image Open Graph / Twitter | **Manquant** | Aucune `og:image` : un partage WhatsApp n'affiche qu'un lien nu. |
| Favicon | **À corriger** | `src/app/favicon.ico` est le favicon par défaut de Next.js (logo N). |
| apple-touch-icon / manifest | **Manquant** | |
| Mentions légales | **Manquant** | Obligatoires (LCEN), d'autant plus avec de la vente. |
| Politique de confidentialité | **Manquant** | Données collectées : e-mail d'inscription (Resend), commandes (Stripe : nom, e-mail, téléphone, paiement), mails de commande (Resend). |
| CGV | **Manquant** | Obligatoires : vente du t-shirt en ligne (Stripe Checkout), retrait à Rennes. |
| CGU | OK (sans objet) | Pas de comptes utilisateurs. |
| Bannière cookies | **À décider** | Aucun outil de mesure (pas de GA, Pixel, Vercel Analytics). Le panier utilise `localStorage` (fonctionnel, exempté). Mais le lecteur Spotify intégré (section Hymne, `iframe` open.spotify.com) peut déposer des traceurs tiers dès le chargement. |
| Consentement près des formulaires | OK | Inscription aux infos : case non cochée, obligatoire. Paiement : formulaire hébergé par Stripe. |
| Liens légaux dans le footer | **Manquant** | Le footer a seulement « Notre charte ». |
| URL de production | **À corriger** | `NEXT_PUBLIC_SITE_URL` est lu par le checkout et le webhook, mais pas par les métadonnées. Repli codé en dur `https://tsaraevents.com` dans le webhook. |
