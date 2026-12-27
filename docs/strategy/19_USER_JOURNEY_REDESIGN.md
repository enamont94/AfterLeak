# 19. Le nouveau parcours

Trois étapes, comme avant. Le changement est dans la quantité, l'ordre et les mots.

Mesures sur la même lettre fictive de banque, en français. « Mobile » : 390 × 844. « Ordinateur » : 1280 × 900.

|                                      | Avant (0.9) |   Après | Cible du designer |
| ------------------------------------ | ----------: | ------: | ----------------: |
| Écrans à parcourir                   |           3 |       3 |                 3 |
| Clics jusqu'au plan, sans répondre   |           2 |       2 |                 2 |
| Mots, page de vérification           |         533 | **435** |               200 |
| Longueur de la vérification, mobile  |  5,4 écrans | **4,4** |               2,5 |
| Mots visibles, plan                  |       1 300 | **541** |               300 |
| Longueur du plan, mobile             | 13,5 écrans | **5,5** |                 3 |
| Longueur du plan, ordinateur         |    8 écrans | **4,1** |         non fixée |
| Boutons et champs du plan            |          91 |  **63** |                25 |
| Boutons et champs de la vérification |         133 |     134 |                25 |
| Mots, accueil                        |         347 |     385 |               120 |

**Les cibles du designer ne sont pas atteintes.** L'accueil est même un peu plus long : il répond maintenant à « qui a fait ça ? » et « pourquoi pas ChatGPT ? ». La vérification garde toutes ses catégories, repliées.

Le temps de réalisation n'est pas mesuré : il faut des personnes.

## Ce qui n'est pas perdu

Rien d'urgent n'est caché : les actions « Maintenant » sont toujours ouvertes. Le reste est replié par moment. L'impression contient tout. « Corriger » ramène aux réponses depuis le haut du plan.

## Écran par écran

| Écran        | Compris en 5 secondes                  | À faire                                              | Encore à supprimer                               | Donne confiance                                                 | Inquiète pour rien                                |
| ------------ | -------------------------------------- | ---------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------- | ------------------------------------------------- |
| Accueil      | Fuite, aide, gratuit, sans compte      | Coller, ou essayer un exemple                        | La séquence d'ouverture ; deux des trois entrées | « Analysé sur votre appareil », à vérifier en coupant le réseau | Coller un texte sensible sur un site inconnu      |
| Vérification | On me demande de confirmer             | Répondre sous chaque phrase, puis « Créer mon plan » | La liste répétée des données bien lues           | La phrase exacte est montrée                                    | Une phrase claire qu'il faut quand même confirmer |
| Plan         | Ce qui est annoncé, puis trois actions | La première action                                   | La liste des risques                             | Raison, limites et source par action                            | « Données incertaines » si on n'a pas répondu     |

Ces réponses sont le jugement des agents 12 à 15, pas des observations.

## Accessibilité

- Aucun défaut détecté par axe (règles WCAG 2.0 à 2.2, A et AA) de 320 à 1 920 px, en français et en anglais.
- Corrigés : citation coupée à 320 px, logo mal lu, erreur de champ non reliée, quatre réponses toutes blanches, limite de 30 000 caractères silencieuse.
- Restent : pas de lien d'évitement, beaucoup de touches Tab à la vérification.
- **Non testé :** lecteurs d'écran réels, vrais téléphones, Firefox et Safari pour cette version, personnes handicapées. Aucune conformité n'est affirmée.
