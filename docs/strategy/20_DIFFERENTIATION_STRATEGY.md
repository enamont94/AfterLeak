# 20. Différenciation

## Avantages étudiés, et leur preuve

| Avantage                      | État       | Preuve ou manque                                                                                                                                                    |
| ----------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A. Confidentialité vérifiable | **Réel**   | Requêtes réseau testées à chaque version ; marche serveur arrêté ; test « mode avion » proposé. Limite : l'hébergeur voit la visite, et les liens restent possibles |
| B. Raisons affichées          | **Réel**   | Chaque action dit quelles données et réponses l'ont amenée, calculé en retirant chaque élément. « Quand elle devient urgente » n'est pas toujours dit               |
| C. Personnalisation           | Partiel    | Pays, données, réponses, enfant, date. Les questions sans effet sont masquées                                                                                       |
| D. Suivi dans le temps        | Partiel    | Six moments. Rappels à 30 et 90 jours, annoncés comme conseillés, pas légaux                                                                                        |
| E. Dossier personnel          | Réel       | Texte, PDF, courriers, dossier chiffré. Rien n'est gardé sans demande                                                                                               |
| F. Plusieurs fuites           | **Refusé** | 10 à 15 jours, et un danger : un « mot de passe changé » coché avant une nouvelle fuite rassurerait à tort                                                          |
| G. Base de conseils           | Fragile    | 53 fiches datées, versionnées, testées. Sans relecteur professionnel, c'est un brouillon                                                                            |

## Quinze concepts

Notes de l'agent 02. Effort en jours, estimé.

| Rang | Concept                         | Problème et parcours                                   | Face à une IA           | Risque                     |      Jours | Comment vérifier                 | Sort      |
| ---: | ------------------------------- | ------------------------------------------------------ | ----------------------- | -------------------------- | ---------: | -------------------------------- | --------- |
|    1 | Trois gestes d'abord            | Plan trop long : coller, voir 3 gestes                 | IA aussi courte         | Oublier un geste           |          5 | Premier geste juste, 5 personnes | **Fait**  |
|    2 | Fiche contre le faux conseiller | Appel crédible : lire ou imprimer ce qu'il peut savoir | IA sait l'écrire        | Faible                     |          3 | Jeu de rôle : raccroche-t-on ?   | **Fait**  |
|    3 | Ce que le courrier ne dit pas   | Avis flou : liste des manques, courrier                | IA meilleure            | Fausses absences           |          6 | Relecture juriste                | Plus tard |
|    4 | Urgence « argent parti »        | Panique : deux boutons                                 | 17Cyber meilleur        | Droit périmé               |          4 | Revue professionnelle            | Plus tard |
|    5 | Rappels d'agenda                | On oublie : fichier de rappels                         | IA sans agenda          | Agenda partagé             |        1,5 | Import dans 3 agendas            | **Fait**  |
|    6 | Lien pour aider un proche       | Aider à distance : lien avec types de données          | Avantage réel           | Le lien révèle les types   |          3 | Binômes                          | À tester  |
|    7 | Comparer une 2e lettre          | Le périmètre change                                    | IA meilleure            | Données gardées            |          4 | Paires fictives                  | Non       |
|    8 | Script d'appel à la banque      | Peur d'appeler                                         | IA meilleure            | Faible                     |          2 | Lecture à voix haute             | Plus tard |
|    9 | Partage depuis le téléphone     | Copier-coller pénible                                  | Égal                    | Texte dans une adresse     |          3 | Android réel                     | Non       |
|   10 | Ce message est-il lié ?         | SMS douteux                                            | IA meilleure            | Rassurer à tort            |          7 | Taux d'oubli publié              | Non       |
|   11 | Fiches d'incidents publics      | Rien à coller                                          | Égal                    | Erreur, péremption         | 10 + suivi | 5 fiches, 2 mois                 | Non       |
|   12 | Carte « et si ? »               | Curiosité                                              | IA meilleure            | Fausse précision           |          4 | Change-t-elle un geste ?         | Non       |
|   13 | Simulateur d'arnaque            | Risque abstrait                                        | IA meilleure            | Angoisse, modèle d'arnaque |          3 | Avant et après                   | Non       |
|   14 | IA intégrée                     | Questions libres                                       | IA meilleure            | Conseils inventés          |         15 | Banc d'erreurs                   | Non       |
|   15 | Import des mots de passe        | Réutilisation inconnue                                 | Gestionnaires meilleurs | **Très dangereux**         |          5 | Ne pas construire                | Refusé    |

**Une seizième idée a été construite, mesurée, puis retirée :** une question à copier dans une IA sans la lettre ([résultat](16_AI_REPLACEMENT_AUDIT.md#une-idée-testée-puis-abandonnée)).

L'agent 22 conteste deux de nos trois choix : la fiche imprimable et les rappels sont des gadgets tant que personne ne les a essayés. **Nous n'avons pas de preuve contraire.** Ils coûtent peu ; le test avec des personnes décidera.

## Si les IA deviennent parfaites, locales et gratuites

| Futur      | Ce qui reste d'AfterLeak                                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Optimiste  | Une base ouverte « donnée × pays → action », signée par des professionnels, reprise par des associations et par les IA elles-mêmes |
| Réaliste   | Une page simple et stable pour ceux qui ne veulent pas converser ; un bon projet personnel                                         |
| Pessimiste | Rien. Les règles vieillissent sans mainteneur                                                                                      |

**Stratégie :** la valeur durable est dans les fiches vérifiées, pas dans l'application. Ordre : test avec 10 personnes, puis une dizaine de fiches françaises urgentes relues et signées, puis seulement un format réutilisable.
