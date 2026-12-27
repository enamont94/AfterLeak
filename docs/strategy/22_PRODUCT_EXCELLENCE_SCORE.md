# 22. Notes

## Note produit : 53 sur 100

Donnée par l'agent 22, l'auditeur chargé de contester tous les autres. Nous ne l'avons pas relevée après nos corrections. Objectif de 95 : **loin d'être atteint**.

| Critère                     |     Max |    0.9 |  Final | Pourquoi pas plus                                                |
| --------------------------- | ------: | -----: | -----: | ---------------------------------------------------------------- |
| Utilité réelle              |      20 |      8 | **11** | Mieux qu'une fiche fixe, moins bien qu'une IA. Aucun utilisateur |
| Différenciation face aux IA |      15 |      4 |  **5** | Confidentialité et sources seulement                             |
| Qualité des décisions       |      15 |      6 |  **8** | Première action juste une fois sur deux                          |
| Expérience                  |      10 |      4 |  **6** | Deux fois plus court, encore loin des cibles                     |
| Confiance et transparence   |      10 |      6 |  **6** | Échecs publiés ; aucune relecture professionnelle                |
| Simplicité                  |      10 |      3 |  **5** | 134 boutons et champs à la vérification                          |
| Valeur dans le temps        |       5 |      2 |  **3** | Rappels non essayés                                              |
| Différenciation durable     |       5 |      2 |  **3** | Copiable en un week-end                                          |
| Accessibilité               |       5 |      3 |  **3** | Contrôles automatiques seulement                                 |
| Démonstration               |       5 |      2 |  **3** | Quatre exemples ; pas de vidéo                                   |
| **Total**                   | **100** | **40** | **53** |                                                                  |

## Note technique : de 56 à 67, selon la grille

| Source                            | Version notée                                          |            Note |
| --------------------------------- | ------------------------------------------------------ | --------------: |
| Audit technique séparé, 19 agents | 0.8.0 corrigée                                         |          **56** |
| Notation du projet                | 0.9                                                    |              65 |
| Agent 22                          | 0.9, puis version finale avant ses propres corrections | 65, puis **67** |

Les grilles diffèrent : ces notes ne se comparent pas directement. À l'extérieur, citez la plus basse, ou aucune.

## Le moteur, sur des textes jamais vus

L'audit séparé a fourni 945 textes fictifs qui n'ont jamais servi au moteur actuel. Son corpus frais, 380 textes scellés, donne :

|                                                              | 0.8.0 corrigée |    **Version finale** |
| ------------------------------------------------------------ | -------------: | --------------------: |
| Bonne donnée et bon statut, sans téléchargement              |         64,4 % |            **72,9 %** |
| Avec le lecteur de 40 Mo                                     |         78,2 % |                78,2 % |
| Lues « épargnée » à tort, avec question, sur 565 expositions |              7 |                 **0** |
| Expositions jamais montrées, sans téléchargement             |     32 (5,7 %) |        **33 (5,8 %)** |
| Données critiques retrouvées, sans téléchargement            |         93,2 % | 94,1 % (IC : 90 à 97) |

Sur les 565 autres textes, la justesse baisse de 2 à 3 points : le moteur pose une question au lieu de conclure « épargnée ». Aucune fausse exclusion n'est acceptée sans question, sur les 945 textes.

Ses 44 scénarios de plan : **40 plans suffisants** (37 avant) et **0 action critique manquante sur 56** (4 avant), en comptant le blocage de carte comme une sécurisation de carte et sans leur critère de niveau, que l'écran n'affiche plus.

**Les expositions jamais montrées ne baissent pas depuis trois versions.** C'est le plafond d'une détection par mots.

## Ce que valent ces notes

| Statut                               | Éléments                                                                                                  |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| **Observé**                          | 188 tests, 52 parcours dans un vrai navigateur, 90 scénarios comparés, tailles d'écran, requêtes réseau   |
| **Supposé**                          | Clarté, confiance, utilité de la fiche et des rappels, charge mentale                                     |
| **Validé par de vrais utilisateurs** | **Rien**                                                                                                  |
| **Non testé**                        | ChatGPT, Gemini, lecteurs d'écran, vrais téléphones, lettres personnelles françaises, relecture juridique |

Environ 30 des 47 points manquants demandent des personnes. Notre estimation, pas une mesure.
