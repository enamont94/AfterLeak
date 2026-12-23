# Audit de la valeur du produit

23 décembre 2026, version 0.8.1-beta.1. Le produit n'a pas été modifié pendant cet audit.

**Aucune personne n'a été interrogée ou observée.** Les mesures viennent de textes annotés par des agents d'IA et de parcours joués par un robot. Elles montrent ce que l'outil fait, pas ce qu'une victime comprend.

## Conclusion

**Continuer, mais recentrer : le plan d'action est le produit, l'analyse automatique n'est qu'une aide.** Geler le moteur et observer dix personnes avant tout autre développement.

1. **Un plan adapté est utile.** Un même plan court pour tous oublierait 85 actions urgentes sur 193 pour 61 vraies lettres.
2. **L'analyse compte moins que nous le pensions.** Cocher les bonnes cases dans une liste de 19 données donnerait le bon plan pour 56 lettres sur 61. L'analyse seule y arrive pour 42.
3. **AfterLeak n'a pas prouvé qu'il fait mieux que l'existant.** Pour un mot de passe volé, une simple recherche web donne même un conseil essentiel que notre plan omet par défaut.

## 1. Ce que les erreurs changent dans le plan

Les 67 % publiés pour les vraies lettres mesurent la lecture. Ici, je compare le plan obtenu avec celui que donneraient les bonnes réponses.

| Situation                                      | Plan identique | Actions manquantes | Actions urgentes manquantes | Actions en trop |
| ---------------------------------------------- | -------------: | -----------------: | --------------------------: | --------------: |
| **61 vraies lettres américaines**              |                |                    |                             |                 |
| Analyse, sans répondre aux questions           |      42 sur 61 |         29 sur 565 |                  16 sur 193 |              12 |
| Analyse, avec de bonnes réponses aux questions |      48 sur 61 |                 24 |                          11 |               4 |
| … et toutes les données affichées corrigées    |      53 sur 61 |                 13 |                           5 |               0 |
| **8 vrais communiqués en français**            |                |                    |                             |                 |
| Analyse, sans répondre                         |        1 sur 8 |          13 sur 70 |                    6 sur 24 |               7 |
| Analyse, avec de bonnes réponses               |        3 sur 8 |                  9 |                           4 |               4 |
| **120 notifications fictives**                 |                |                    |                             |                 |
| Analyse, sans répondre                         |     52 sur 120 |         28 sur 657 |                  11 sur 157 |              79 |
| Analyse, avec de bonnes réponses               |     95 sur 120 |                 26 |                           9 |              21 |

« Urgente » : à faire immédiatement ou sous 24 heures, hors vérification de l'alerte et demande de précisions. Mesures faites avec le lecteur précis.

- **Beaucoup d'erreurs de lecture sont sans effet.** Sur les vraies lettres, 95 % des actions utiles sont là. Confondre « a été pris » et « a pu être pris » change rarement la liste.
- **Il reste un vrai danger.** Pour 11 lettres sur 61, au moins une action urgente manque, sans que rien ne le signale. Les plus graves : préparer un dossier d'usurpation et geler son crédit, absents pour 4 lettres.
- **En français, le résultat est mauvais,** même si huit textes ne prouvent pas grand-chose.

### La validation par la personne aide-t-elle ?

**En partie, et seulement si elle lit et comprend bien.** De bonnes réponses ramènent les actions urgentes manquantes de 16 à 11 : on ne peut pas corriger une donnée que l'écran ne montre pas. Les autres données sont rangées dans 13 familles repliées. Quelqu'un doit deviner qu'il en manque une.

## 2. A-t-on besoin de l'analyse automatique ?

Simulation : la personne lit sa lettre et coche elle-même les bonnes données.

| Méthode                                                    | 61 lettres | 51 lettres plus anciennes |     16 communiqués |
| ---------------------------------------------------------- | ---------: | ------------------------: | -----------------: |
| Liste de 12 données (celle de « Je souhaite me protéger ») |         36 |                        33 |                 12 |
| **Liste de 19 données**                                    |     **56** |                    **48** |             **14** |
| Analyse corrigée + liste de 19                             |         61 |                non mesuré | 8 sur 8 (nouveaux) |

Le tableau donne le nombre de plans identiques au bon plan. La liste de 19 ajoute aux 12 premières : coordonnées bancaires, assurance, numéro fiscal, permis, famille, évaluation et identifiant.

**Trois réserves.** Une personne parfaite n'existe pas. J'ai choisi les 19 données après avoir vu les 61 lettres et les 8 communiqués récents ; seuls les textes plus anciens sont un contrôle un peu indépendant. Sur les textes fictifs, plus riches en données rares, la liste ne suffit que pour 74 cas sur 120.

L'intérêt probable de l'analyse est de repérer les données dans une longue lettre. **Cela reste à démontrer.**

### Les 93 catégories

- Prises une à une, elles ne donnent que **26 plans différents**. En France, 34 catégories mènent exactement au même.
- Les 69 vrais textes récents en utilisent 50. Quinze d'entre elles couvrent 86 % des expositions.
- **Les garder en interne, ne plus en ajouter, en montrer moins.**

## 3. Les parcours

Cinq cas joués sur téléphone simulé (390 × 844), en français, avec l'analyse simple. Le premier est une lettre de banque : IBAN et téléphone exposés, carte et mot de passe épargnés.

| Écran        |              Mots |         Hauteur | Boutons, liens et champs |
| ------------ | ----------------: | --------------: | -----------------------: |
| Accueil      |               342 |      4,5 écrans |                       22 |
| Vérification |         247 à 390 |       3,4 à 4,8 |                  29 à 35 |
| **Plan**     | **1 002 à 1 232** | **10,7 à 13,1** |              **52 à 73** |

**Ce qui marche**

- De deux à quatre clics après avoir collé le texte pour obtenir le plan.
- La première action est visible dès l'ouverture du plan, sans défiler.
- Les données exposées sont bien lues dans les quatre messages sérieux, comme la carte et le mot de passe épargnés de la lettre de banque. L'arnaque est signalée, et le plan dit de ne pas suivre le message.
- Quand rien n'est reconnu, l'outil le dit et n'invente rien.

**Ce qui gêne**

- **Le plan est trop long.** Pour la lettre de banque, les actions occupent environ 310 mots sur 1 100. Le reste : chiffres, niveaux, risques, carte, tableau, courriers, dossier, méthode. Le PDF fait 6 pages.
- **La même information revient quatre fois** : risques, carte, tableau des données, puis tableau des preuves.
- **Six statuts à choisir** par donnée, dont « Non sélectionnée », « À préciser » et « Contradiction ». Une contradiction donne pourtant le même plan qu'une exposition possible.

Ces gênes sont mesurées en longueur et en nombre d'éléments. **Seul un test dira si elles font abandonner.**

### Un défaut concret : le mot de passe réutilisé

Quand un mot de passe a fuité, le conseil essentiel est de le changer **partout où il sert**. AfterLeak ne crée cette action que si la personne coche « J'ai réutilisé le mot de passe concerné ailleurs », dans une liste dite facultative. Sinon, le risque est classé « Vigilance », et la question se cache dans un panneau replié. C'est l'erreur dangereuse que notre propre protocole de test appelle « le changer seulement sur la boutique ».

Le cas est rare dans les lettres réelles étudiées (2 sur 61), mais probablement courant pour les fuites de sites marchands.

## 4. Face aux alternatives

|                                        | AfterLeak                              | Page officielle                                                                                                                                                                                                                   | Recherche web                              | Assistant IA généraliste                |
| -------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | --------------------------------------- |
| Lettre de banque (IBAN, téléphone)     | 7 actions datées                       | La [page de la CNIL](https://www.cnil.fr/fr/fuite-de-donnees-sur-internet-et-vol-de-votre-iban-comment-vous-proteger-si-vous-etes-concerne) couvre l'essentiel, en 1 800 mots environ                                             | Mène d'abord à cette page                  | Non testé                               |
| Mot de passe volé                      | **Oublie la réutilisation par défaut** | Page dédiée illisible par un robot                                                                                                                                                                                                | « Partout ailleurs » dès la première étape | Non testé                               |
| Numéro de sécurité sociale, États-Unis | Plan par donnée                        | [L'administration américaine](https://www.bulkorder.ftc.gov/system/files/publications/pdf-0217-idt_data-breaches-what_to_know_what_to_do.pdf) renvoie à IdentityTheft.gov/databreach, avec des étapes **selon la donnée exposée** | Mène à ces pages                           | Non testé                               |
| Lit votre notification                 | Oui, avec des erreurs                  | Non                                                                                                                                                                                                                               | Non                                        | Oui, mais elle part chez un prestataire |
| Suivi, courriers, dossier              | Oui                                    | Courriers sur d'autres pages                                                                                                                                                                                                      | Non                                        | À la demande                            |
| Aide humaine                           | Non                                    | Oui, avec 17Cyber                                                                                                                                                                                                                 | Non                                        | Non                                     |

La recherche a été faite avec l'outil de l'agent, pas avec Google. Je n'ai pas ouvert IdentityTheft.gov. L'assistant n'a pas été testé : je suis moi-même une IA qui connaît le projet, mon avis n'aurait pas de valeur.

Le problème de départ est réel : une [étude de 161 notifications](https://yixinzou.github.io/publications/pdf/chi2019-zou.pdf) les juge longues et difficiles à lire, avec une médiane de huit actions conseillées (d'après l'extrait affiché par la recherche).

### La vraie différence

**Une courte liste d'actions datées, selon vos données et votre pays, que l'on peut suivre et appuyer d'un courrier, sans compte et sans rien envoyer.** Chaque morceau existe ailleurs. Leur réunion, en français, est ce qu'AfterLeak apporte de plus crédible.

Aux États-Unis, un service public propose déjà des étapes par donnée. **La priorité devrait donc être la France et les pays francophones** : c'est aussi là que l'analyse est la plus faible.

## 5. Les conseils et leurs sources

Vérifiés pour cette version : [détail](SOURCE_VALIDATION.md).

- 45 actions : 5 entièrement appuyées par leur page, 19 en partie, 5 non, 16 dont la page n'a pas pu être lue. Aucune contredite.
- **Six actions sur les mots de passe et les accès reposent sur une seule page, que nous n'avons pas pu lire.** C'est la première à ouvrir à la main.
- Aucun professionnel n'a relu ces conseils.

## 6. Fonctionnalités

| Décision                                       | Fonctionnalité                                             | Pourquoi                                                                                                   |
| ---------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Garder**                                     | Plan par donnée et par pays, avec échéances et sources     | Un plan commun court oublie 44 % des actions urgentes                                                      |
|                                                | Confirmation par la personne                               | Divise par trois les actions en trop sur les vraies lettres                                                |
|                                                | Alerte sur les arnaques                                    | Évite de suivre un faux message ; coût faible pour la personne                                             |
|                                                | Cases à cocher, texte et PDF                               | Permettent de reprendre plus tard ; usage réel inconnu                                                     |
|                                                | Traitement local, sans compte                              | Différence nette avec un assistant IA en ligne                                                             |
| **Simplifier**                                 | Page du plan                                               | Les actions représentent moins d'un tiers du texte                                                         |
|                                                | Statuts et 13 familles                                     | Trop de choix, et des oublis invisibles                                                                    |
|                                                | Point d'entrée « Mes données ont-elles fuité ? »           | Renvoie vers d'autres sites pour l'e-mail ; seuls l'organisme et le mot de passe sont intégrés             |
| **Peut-être superflu, à trancher par le test** | Carte des risques, chiffres clés, niveaux                  | Répètent les actions sous une autre forme                                                                  |
|                                                | Lecteur de 40 Mo                                           | Meilleur que l'analyse simple : 42 plans justes contre 30 sur 61. Mais une liste à cocher pourrait suffire |
|                                                | Dossier chiffré, notes                                     | Aucune preuve qu'une victime en ait besoin                                                                 |
| **Ne pas développer**                          | Nouveau moteur, SDK, référentiel ARF, OCR, multi-incidents | Aucun besoin démontré                                                                                      |

Rien n'est à supprimer avant le test : masquer d'abord, observer, puis décider.

## 7. Risques critiques

1. **Un oubli que rien ne signale.** Une action urgente manque pour 11 lettres sur 61, 9 après de bonnes réponses.
2. **Le mot de passe réutilisé,** décrit plus haut.
3. **Une confirmation sans lecture.** L'outil dépend de réponses que personne n'a jamais observées.
4. **Des conseils jamais relus** par un professionnel de la sécurité ou un juriste.
5. **Trop d'information** pour quelqu'un de stressé. Hypothèse forte, non prouvée.

## 8. Cinq améliorations, par valeur et effort

Au moment de l'audit, aucune n'était réalisée ; les points 1 et 2 sont corrigés en [0.8.2](#après-correction-version-082). Les deux premières répondent à un défaut mesuré ; les autres réduisent une incertitude.

|   # | Action                                                                                       | Problème                                                                                                        | Effort                    |
| --: | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------- |
|   1 | Toujours afficher « changez-le partout où vous l'utilisez » quand un mot de passe est exposé | Conseil essentiel absent par défaut                                                                             | Très faible               |
|   2 | Après l'analyse, montrer les 19 données courantes à cocher, au lieu de 13 familles repliées  | Oublis invisibles. En simulation, avec de bonnes réponses, plus aucune action ne manque sur les 69 vrais textes | Faible                    |
|   3 | Observer dix personnes, avec AfterLeak et avec une autre méthode                             | Personne ne sait si l'outil aide                                                                                | Quelques jours, sans code |
|   4 | Ouvrir à la main les pages non vérifiées, celle du piratage de compte d'abord                | 16 actions sans source lue                                                                                      | Quelques heures           |
|   5 | Si le test le confirme, réduire le plan aux actions et replier le reste                      | Plus de 10 écrans sur téléphone                                                                                 | Moyen                     |

Le résultat de la ligne 2 est optimiste : la liste a été choisie en partie sur ces textes.

## 9. Ce qui demande une personne

- **Dix observations.** Le [protocole](HUMAN_VALIDATION.md) est prêt ; commencer par dix personnes au lieu de vingt suffit pour voir les gros problèmes. Chacune traite un cas avec AfterLeak et un autre avec une recherche web, une page officielle ou un assistant IA.
- **Quatre questions à trancher :** quelle action font-elles en premier ? En combien de temps ? Où s'arrêtent-elles ? Ont-elles lu la phrase avant de confirmer ?
- La relecture des conseils par un professionnel de la sécurité, et des courriers par un juriste.
- De vraies lettres françaises, avec l'accord des personnes, annotées par des humains.

## 10. Recommandation

**Ni nouveau moteur, ni abandon : corriger les points 1 et 2, puis tester.** Le test décide de la suite.

| Si le test montre que…                                             | Alors                                                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| Les personnes agissent mieux ou plus vite qu'avec les alternatives | Continuer, simplifier le plan, viser la France                            |
| Elles agissent aussi bien avec la liste à cocher seule             | Retirer le lecteur de 40 Mo et garder la liste                            |
| Une page officielle ou un assistant fait aussi bien                | Réduire AfterLeak à une courte liste d'actions avec courriers, ou arrêter |

L'objectif de 95 % de lecture exacte n'est pas le bon juge. Mieux vaut mesurer **la part de personnes qui font la bonne première action**, et la part de plans où une action urgente manque : 18 % aujourd'hui sur les vraies lettres.

## Après correction, version 0.8.2

Les points 1 et 2 sont corrigés. **Ces chiffres sont simulés : aucun utilisateur n'a été observé.** Mêmes 61 vraies lettres, même analyse. Le bon plan contient maintenant toujours le conseil sur le mot de passe réutilisé ; la ligne « avant » est donc recalculée et diffère un peu du tableau de la partie 1.

| Situation simulée                                   | Plans complets | Actions urgentes manquantes | Actions en trop | Gestes par lettre |
| --------------------------------------------------- | -------------: | --------------------------: | --------------: | ----------------: |
| Avant, sans répondre                                |      41 sur 61 |                  18 sur 195 |              12 |                 0 |
| Après, sans répondre                                |             43 |                          16 |              12 |                 0 |
| Avant, bonnes réponses aux questions                |             38 |                          13 |               4 |               1,1 |
| Après, bonnes réponses, rien coché de plus          |             40 |                          11 |               4 |               1,1 |
| Après, et tous les oublis visibles cochés           |             46 |                           5 |               4 |               1,2 |
| **Après, et tous les oublis des 19 données cochés** |         **49** |                       **2** |           **4** |           **1,7** |
| Même chose, mais la personne voit 8 oublis sur 10   |             47 |                         3,4 |              23 |               2,0 |
| Même chose, mais elle n'en voit que la moitié       |             45 |                         6,1 |              23 |               1,8 |

- « Complet » : aucune action ne manque ; il peut y en avoir en trop. « Gestes » : réponses et cases, sans les boutons pour avancer.
- Les deux dernières lignes supposent aussi 2 % de cases cochées à tort. **C'est le revers de la liste : des actions en trop,** 23 au lieu de 4, et 52 avec 5 % d'erreurs. Ces taux sont inventés ; seule l'observation donnera les vrais.
- Sur les 8 communiqués français, avec de bonnes réponses : 3 plans complets avant, 8 après ; 4 actions urgentes manquantes avant, 0 après. Huit textes ne prouvent pas grand-chose, et la liste a été choisie en partie sur eux.
- **Longueur sur téléphone, trois cas :** la vérification passe de 3,0–4,7 à 3,0–4,5 écrans, avec environ 50 mots de plus. Le plan ne change que si un mot de passe est exposé : 12,3 écrans au lieu de 11,7. Il n'a pas été raccourci, comme décidé.
- **Cohérence :** un test automatique vérifie que les ajouts et les « Je ne sais pas » arrivent bien dans le plan, le tableau de bord, le texte et la partie imprimée en PDF, et qu'une case vide n'écarte rien.

## Méthode

- **Textes :** 61 lettres, 8 communiqués et 120 textes fictifs du [benchmark 0.8.1](history/BENCHMARK_0.8.1.md), avec les réponses du premier annotateur. Contrôle de la liste sur 51 lettres et 8 communiqués plus anciens.
- **Plan de référence :** celui que produit AfterLeak avec ces réponses. L'audit suppose donc que nos règles de conseil sont bonnes, ce qu'aucun professionnel n'a confirmé.
- **Pays :** celui du texte. Pour les textes fictifs, la France en français, les États-Unis en anglais.
- **Plan commun :** les actions présentes dans au moins la moitié des bons plans. Une fiche complète n'oublierait rien, mais compterait 18 actions au lieu de 9 en moyenne.
- **Parcours :** Chromium, build identique à la version en ligne, sans appareil réel.
