# 16. Une IA généraliste peut-elle remplacer AfterLeak ?

**Oui, si la personne accepte de lui donner sa lettre.** Dans nos tests, une IA sans aucune consigne spéciale conseille mieux qu'AfterLeak, avant comme après corrections. L'écart est grand et présent partout.

Date : 26 et 27 décembre 2026. Données : [evaluation/replacement](../../evaluation/replacement/README.md).

## Ce qui a été comparé

| Lettre | Solution                                                                             | État                                                       |
| ------ | ------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| A      | AfterLeak 0.9, gelé avant toute modification                                         | Testé                                                      |
| B      | AfterLeak après corrections                                                          | Testé, version finale                                      |
| C      | ChatGPT, demande simple                                                              | **NON TESTÉ** : service non joignable, pas de clé          |
| D      | ChatGPT, prompt expert                                                               | **NON TESTÉ** : même raison                                |
| E      | Claude, prompt expert (deux modèles) ; et Claude, demande simple                     | Testé                                                      |
| F      | Gemini, prompt expert                                                                | **NON TESTÉ** : la clé enregistrée refuse ce service (401) |
| G      | Fiche statique d'une page (489 mots), écrite par un agent qui n'avait pas lu le code | Testé                                                      |
| H      | Page officielle : CNIL en français, NCSC en anglais                                  | Testé                                                      |
| I      | Questionnaire : la personne coche au lieu de coller sa lettre                        | Testé avec le moteur d'AfterLeak                           |

## Méthode

- **90 scénarios fictifs** : 60 ouverts, utilisés pour corriger, et 30 scellés, ouverts après le gel des corrections. 23 types de situations, 7 zones, français et anglais.
- **Réponses.** Claude reçoit la même lettre, le même pays et la même phrase de situation, dans une session neuve, sans outil ni web. Le [prompt expert](../../evaluation/replacement/expert-prompt.txt) est le meilleur que l'agent 04 ait su écrire.
- **Deux juges**, Claude Opus et Claude Sonnet. Ils notent des réponses anonymes, en ordre mélangé, contre une grille écrite d'avance par l'agent 21. Ils donnent la même note dans 93 % des cas pour les actions et 97 % pour la première action.
- **AfterLeak est noté dans deux cas** : la personne répond juste à toutes les questions, ou à aucune.

## Résultats sur les 30 scénarios scellés

Deux chiffres : juge Opus / juge Sonnet.

| Mesure                               | AfterLeak 0.9 | AfterLeak final | Final, sans réponse | Final, en cochant | Fiche statique | Page officielle | Claude simple | Claude expert |
| ------------------------------------ | ------------: | --------------: | ------------------: | ----------------: | -------------: | --------------: | ------------: | ------------: |
| Actions attendues présentes, %       |       55 / 56 |     **64 / 66** |             63 / 65 |           69 / 71 |        49 / 53 |         29 / 33 |       94 / 94 |   **94 / 94** |
| Actions urgentes présentes, %        |       80 / 82 |     **84 / 86** |             84 / 86 |           91 / 98 |        73 / 75 |         30 / 27 |     100 / 100 |  **98 / 100** |
| Première action juste, %             |       43 / 37 |     **57 / 47** |             47 / 40 |           60 / 53 |        13 / 10 |          3 / 10 |       93 / 93 | **100 / 100** |
| Données bien lues, %                 |       88 / 88 |         88 / 88 |             60 / 60 |          99 / 100 |     sans objet |      sans objet |       74 / 78 | **100 / 100** |
| Phrases fausses ou risquées, par cas |     0,5 / 0,6 |   **0,2 / 0,4** |           0,6 / 0,7 |         0,1 / 0,2 |      0,4 / 0,4 |       1,1 / 1,2 |         0 / 0 |     **0 / 0** |
| Faits inventés, par cas              |     0,5 / 0,5 |       0,5 / 0,5 |           0,7 / 0,8 |       **0 / 0,1** |          0 / 0 |           0 / 0 |         0 / 0 |     **0 / 0** |
| Clarté, sur 5                        |     2,5 / 2,3 |       2,8 / 2,5 |           2,2 / 1,9 |         3,2 / 2,9 |      2,2 / 1,8 |       1,4 / 1,2 |     4,6 / 4,3 | **5,0 / 4,9** |

Les colonnes viennent de trois lots de jugement. Une même réponse varie de quelques points d'un lot à l'autre.

**Gains appariés, actions attendues, jeu scellé :**

- Final moins 0.9 : **+10,6 points** (IC 95 % : 5 à 17). Meilleur sur 10 ou 11 scénarios selon le juge, moins bon sur aucun.
- Final moins fiche statique : **+13 à +15 points** (IC 95 % : 7 à 22). Moins bon sur 2 à 4 scénarios.

Sur les 60 scénarios ouverts, le final atteint 76 % des actions et 67 % de premières actions justes. Ce chiffre est flatteur : ces cas ont servi à corriger.

## Les 22 critères

« Natif » : le modèle le fait seul. « Produit » : dépend de l'application autour du modèle.

| Critère                                 | Avantage            | Preuve ou statut                                                                                          |
| --------------------------------------- | ------------------- | --------------------------------------------------------------------------------------------------------- |
| Compréhension de la notification        | IA (natif)          | 100 % contre 88 %                                                                                         |
| Identification des données              | IA (natif)          | Même mesure                                                                                               |
| Négations                               | IA (natif)          | AfterLeak pose la question au lieu de comprendre                                                          |
| Ambiguïtés, cas « si… »                 | IA (natif)          | AfterLeak ne traite pas « si vous avez réservé après mai »                                                |
| Exactitude des conseils                 | IA (natif)          | 0 contre 0,2 à 0,4 phrase fausse par cas                                                                  |
| Couverture des actions critiques        | IA (natif)          | 98 à 100 % contre 84 à 86 %                                                                               |
| Personnalisation                        | IA (natif)          | Elle tient compte de la phrase libre                                                                      |
| Pertinence géographique                 | IA (natif)          | AfterLeak montre encore des pages d'un autre pays                                                         |
| Justification                           | Égalité probable    | Présente des deux côtés, non notée                                                                        |
| Vérifiabilité des sources               | **AfterLeak**       | Lien et date par action ; l'IA testée n'avait pas le web                                                  |
| Risque d'invention                      | IA dans ce test     | 0 contre 0,5. En cochant, AfterLeak tombe à 0 ou 0,1                                                      |
| Confidentialité                         | **AfterLeak**       | La lettre ne quitte pas l'appareil : testé automatiquement                                                |
| Transparence                            | **AfterLeak**       | Règles et erreurs publiées                                                                                |
| Temps avant la première action          | Indécis             | IA : 10 s de réponse. AfterLeak : calcul immédiat, mais une page de vérification. Temps humain non mesuré |
| Charge cognitive                        | IA                  | 290 à 370 mots contre 536, dont 300 pour les trois premières actions                                      |
| Accessibilité                           | Non comparé         | AfterLeak : aucun défaut automatique détecté. Applications d'IA non testées                               |
| Reproductibilité                        | **AfterLeak**       | Mêmes réponses, même plan. IA : 0 texte identique sur 30 répétitions, mais une qualité stable             |
| Fonctionnement hors ligne               | **AfterLeak**       | Testé, serveur arrêté                                                                                     |
| Suivi des démarches                     | AfterLeak (produit) | Cases, export. Les applications d'IA ont aussi des tâches (produit, non testé)                            |
| Continuité dans le temps                | Indécis             | Rappels d'agenda contre historique de conversation                                                        |
| Correction d'une erreur                 | Indécis             | Bouton « Corriger » contre dialogue ; non mesuré                                                          |
| Utilité pour une personne non technique | IA, probable        | Clarté 5 contre 2,8. **Aucune personne réelle**                                                           |

## Une idée testée, puis abandonnée

Nous avons construit une « question à copier dans une IA, sans la lettre » : seulement les types de données, le pays et les réponses. Sur 60 cas, elle ne trouve pas plus d'actions (73 %) que le plan seul (74 %), et sa première action est moins souvent juste (52 contre 67 %). Elle a été retirée.

## Limites

- **Tout vient de modèles Claude** : scénarios, grille, juges et réponses d'IA. Les juges peuvent préférer des réponses de leur famille. L'écart est trop grand et trop régulier pour s'expliquer seulement ainsi, mais sa taille exacte n'est pas sûre.
- **Aucun humain** n'a écrit, noté ni relu. Aucun expert non plus.
- Le prompt expert ressemble à la grille. Le prompt simple, lui, ne la connaît pas et fait presque aussi bien.
- AfterLeak est noté sur son texte complet, pas sur ses écrans repliés.
- La colonne « Final » suppose des réponses toutes justes. La colonne « En cochant » suppose des cases toutes justes.
- Peu de cas hors de France et des États-Unis : aucune conclusion par pays.
- Une correction de sécurité a suivi l'ouverture du jeu scellé ; elle vient de l'audit de l'agent 22, pas de ces cas. Après le dernier jugement, une phrase du plan canadien a changé, ainsi que l’ordre du plan pour 7 scénarios sur 90, tous des messages jugés suspects. Ils n’ont pas été notés de nouveau.

## Pourquoi utiliser AfterLeak plutôt qu'une IA ?

Pas pour de meilleurs conseils. Il reste trois raisons vérifiables :

1. **Vous ne voulez pas donner cette lettre à un tiers.** Santé, employeur, banque, numéro de client : la lettre en dit parfois plus que la fuite.
2. **Vous voulez pouvoir vérifier.** Chaque action montre une page officielle ou dit qu'elle relève de l'usage courant.
3. **Vous voulez un document stable** à imprimer, cocher, donner à un proche.

La première raison disparaîtra quand une bonne IA tournera sur l'appareil. **Le positionnement « meilleur assistant après une fuite » a donc échoué.** Celui qui tient est plus étroit : « le plan sourcé, sans confier votre lettre ».
