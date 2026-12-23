# AfterLeak

**Découvrez si vos données sont exposées, comprenez les risques et reprenez le contrôle.**

[Ouvrir AfterLeak](https://afterleak.vercel.app/) · [English](README.md) · [Exemple de plan (PDF)](docs/media/plan-fr.pdf) · [MIT](LICENSE)

![AfterLeak — Fuite de données ? Reprenez le contrôle.](public/share.png)

Vous avez reçu un avis de fuite, ou vous vous demandez si vos données circulent ? AfterLeak vous aide à comprendre ce qui s’est passé, ce que vous risquez et quoi faire en premier. C’est gratuit, sans compte, et tout se passe dans votre navigateur, en français ou en anglais.

> **Bêta publique, version 0.8.0-beta.1.** La lecture n’est pas toujours exacte : AfterLeak vous demande donc de confirmer ce dont il doute. Aucun test utilisateur ni avis de professionnel n’a encore eu lieu.

## Ce que vous pouvez faire

| Votre situation                   | Ce que fait AfterLeak                                                                                                                                                                          |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **J’ai reçu une notification**    | Il lit un texte collé ou un fichier TXT, PDF ou EML sur votre appareil. Il montre les données déclarées, possibles ou écartées, avec la phrase qui l’explique. Vous confirmez les cas douteux. |
| **Mes données ont-elles fuité ?** | Il renvoie vers les recherches officielles par e-mail. Il cherche un organisme dans la liste publique de Have I Been Pwned. Il vérifie un mot de passe sans l’envoyer.                         |
| **Je souhaite me protéger**       | Il prépare un plan selon les données que vous cochez.                                                                                                                                          |

Vous obtenez ensuite un tableau de bord : quoi faire en premier, pourquoi, et où vous en êtes. Il relie chaque donnée à ses risques et aux actions qui les limitent. S’y ajoutent un PDF, des modèles de courriers, des notes et, si vous le voulez, un dossier chiffré.

Un organisme présent dans la liste ne signifie pas que vos données ont été prises. Les recherches par e-mail ouvrent d’autres sites : AfterLeak ne reçoit jamais votre adresse.

| Accueil                                                          | Questions                                                                    | Plan sur mobile                                         |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------- |
| ![Accueil avec trois points de départ](docs/media/home-1280.png) | ![Page de vérification avec un point à confirmer](docs/media/review-375.png) | ![Plan d’action sur téléphone](docs/media/plan-375.png) |

![Tableau de bord sur ordinateur, en anglais : première action, chiffres clés, niveau de priorité](docs/media/plan-1280.png)

![Carte qui relie un mot de passe aux menaces, aux conséquences et aux actions](docs/media/map-1280.png)

**Expérimental :** le lecteur précis et l’alerte sur les arnaques.

## La lecture est-elle fiable ?

Sur des textes que le moteur n’avait jamais vus, scellés avant le test et ouverts une seule fois :

| Test                                   | Avec le lecteur précis | Sans lui |
| -------------------------------------- | ---------------------: | -------: |
| 200 notifications fictives             |             **91,1 %** |   76,0 % |
| 120 notifications conçues pour tromper |             **77,0 %** |   67,0 % |

Ce chiffre est le micro-F1 : le type de donnée et son statut doivent tous deux être justes. Notre objectif est de 95 %. **Il n’est pas atteint.** Sur les mêmes textes, la version 0.7 obtenait un peu plus (91,9 % et 81,7 %), mais commettait davantage des erreurs dangereuses décrites ci-dessous. Nous avons choisi la prudence.

- **Les vraies lettres sont plus difficiles :** 76,8 % sur 35 lettres américaines déjà utilisées pour les versions précédentes, sur les 46 types de données qui y sont annotés. Un résultat sur quatre retenu sans question y était faux.
- **Premiers vrais textes en français : 51 %.** Seulement huit communiqués publics, donc entre 27 % et 71 %. Il a montré 30 des 36 expositions, dont les 5 plus sensibles, et n’a proposé aucune exclusion à tort. Il a aussi signalé ou mis en question 14 données que les textes ne disent pas exposées.
- **La pire erreur est de dire « écartée » pour une donnée exposée.** AfterLeak ne le fait donc jamais seul : il montre la phrase et vous interroge. Il l’a proposé à tort pour 1 exposition sur 869, contre 5 avec la version 0.7.
- **Il peut aussi ne pas voir une donnée exposée :** 39 sur 869, contre 53 avec la version 0.7. Les mots qu’il ne reconnaît pas sont listés, et vous pouvez toujours ajouter une donnée.
- **Alerte sur les arnaques :** 91 arnaques fictives sur 100 signalées, mais aussi 4 vrais messages sur 100 (mesure de la version 0.7, inchangée depuis).
- **Le lecteur précis est facultatif :** 40 Mo, téléchargés une fois si vous cliquez, puis utilisables hors ligne. Sans lui, des règles plus simples lisent le texte et posent plus de questions.
- **Les textes et les réponses attendues viennent d’agents d’IA**, pas de personnes.

[Résultats, erreurs et méthode](docs/BENCHMARK_REPORT.md) (en anglais)

## Ce qu’il ne peut pas faire

- Confirmer une fuite ou prouver qu’un message est authentique.
- Prouver que vos données sont en sécurité. « Aucun résultat » ne veut jamais dire « aucune fuite ».
- Garantir qu’un risque a disparu parce qu’une action est cochée.
- Remplacer votre banque, la police, un avocat ou l’organisme concerné.

Les démarches concernent surtout la France. En cas de fraude, contactez votre banque et [17Cyber](https://17cyber.gouv.fr/). Voir les [limites connues](docs/KNOWN_LIMITATIONS.md) et les [défauts restants](docs/REMAINING_DEFECTS.md) (en anglais).

## Vie privée

Votre notification reste sur votre appareil. Rien n’est enregistré sans votre demande, et les dossiers enregistrés sont chiffrés. [Confidentialité](PRIVACY.md#confidentialité) · [Flux de données](docs/DATA_FLOW.md) · [Sécurité](SECURITY.md)

| Service extérieur                                                | Quand                                      | Ce qu’il reçoit                                    |
| ---------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------- |
| [Have I Been Pwned](https://haveibeenpwned.com/), liste publique | Vous cliquez pour la télécharger           | Une demande de toute la liste, pas votre recherche |
| Pwned Passwords                                                  | Vous cliquez pour vérifier un mot de passe | 5 des 40 caractères d’une empreinte                |
| Vercel, qui héberge le site                                      | Vous l’ouvrez ou téléchargez le lecteur    | Les données de connexion habituelles               |

## Fonctionnement

```mermaid
flowchart LR
  A[Notification] --> B[Séparer les faits des conseils] --> C[Trouver les données citées] --> D[Lire : modèle local ou règles]
  D --> E[Retenir ou demander] --> F[Vous confirmez] --> G[Risques, plan, courriers]
```

Tout s’exécute dans le navigateur, sans serveur. [Architecture](docs/ARCHITECTURE.md) · [Moteur 4](docs/ENGINE_V4_ARCHITECTURE.md) · [Règles de sûreté](docs/CLASSIFICATION_SAFETY.md) · [Services externes](docs/API_REGISTRY.md) · [Dossiers chiffrés](docs/CASE_STORAGE.md) (en anglais)

## Installer

Node 22.18 ou plus récent.

```sh
git clone https://github.com/enamont94/AfterLeak.git
cd AfterLeak
npm ci --ignore-scripts
npm run dev
```

Vérifiez avec `npm test`, puis `npm run build && npm run e2e`. Servez `dist/` en HTTPS à la racine d’un domaine. Sur un autre hébergeur, reprenez les en-têtes de [vercel.json](vercel.json).

## En savoir plus

- **État du projet :** [vers la 1.0](docs/V1_READINESS.md), [décision](docs/FINAL_GO_NO_GO.md), [note](docs/QUALITY_SCORE.md), [navigateurs](docs/BROWSER_COMPATIBILITY.md), [feuille de route](ROADMAP.md)
- **Raison d’être :** [comparaison](docs/COMPETITIVE_ANALYSIS.md), [audit produit](docs/history/PRODUCT_AUDIT.md)
- **Participer :** [contribuer](CONTRIBUTING.md), [tester avec des personnes](docs/USER_VALIDATION.md), [relire en tant que professionnel](docs/PROFESSIONAL_REVIEW.md)

Le code est sous licence MIT. Le lecteur dérive d’un [modèle publié sous MIT](docs/ENGINE_V4_ARCHITECTURE.md#licence-caution) ; lisez l’avertissement avant tout usage commercial.

Créé par Mohamed Rami Kethiri. Données de fuites : [Have I Been Pwned](https://haveibeenpwned.com/), CC BY 4.0.
