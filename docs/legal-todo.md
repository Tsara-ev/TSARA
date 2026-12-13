# Pages légales : ce qui manque avant publication

Les textes sont des brouillons. **Ils doivent être relus par un professionnel du droit avant publication.**
Chaque manque est marqué `[À COMPLÉTER : …]` (surligné en jaune) sur le site.

| Où | Ce qui manque |
|---|---|
| `/mentions-legales`, `/cgv` | Numéro SIREN de la micro-entreprise de Dylan Rakotoarivony |
| `/cgv` (rétractation) | Modalités de retour du t-shirt : lieu, délai, état attendu, frais éventuels |
| `/cgv` (litiges) | Médiateur de la consommation : obligatoire pour vendre à des particuliers (adhésion à un médiateur agréé, son nom et ses coordonnées) |
| `/confidentialite` | Garanties des transferts hors UE (Vercel, Resend aux États-Unis) : vérifier dans leurs DPA (Data Privacy Framework ou clauses contractuelles types) |

À vérifier aussi :
- l'adresse de l'hébergeur Vercel Inc. (440 N Barranca Ave #4133, Covina, CA 91723, États-Unis), reprise de son site ;
- l'entité Stripe (Stripe Payments Europe, Irlande) et la région Resend (Irlande).

Après le 31 décembre 2026 : mettre à jour la section « Retrait » des CGV et retirer la soirée TSARA & Friends du JSON-LD (`src/components/DonneesStructurees.tsx`).
