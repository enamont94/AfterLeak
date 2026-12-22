# AfterLeak

**Découvrez si vos données sont exposées, comprenez les risques et reprenez le contrôle.**

[Ouvrir AfterLeak](https://afterleak.vercel.app/) · [English](README.md) · [Exemple de plan (PDF)](docs/media/plan-fr.pdf) · [MIT](LICENSE)

![AfterLeak — Fuite de données ? Reprenez le contrôle.](public/share.png)

Vous avez reçu un avis de fuite, ou vous vous demandez si vos données circulent ? AfterLeak vous aide à comprendre ce qui s’est passé, ce que vous risquez et quoi faire en premier. C’est gratuit, sans compte, et tout se passe dans votre navigateur, en français ou en anglais.

> **Bêta publique.** La lecture automatique se trompe sur environ un statut sur cinq. Vérifiez toujours le résultat. Aucun test utilisateur ni avis de professionnel n’a encore eu lieu. [Résultats réels](docs/VALIDATION_REPORT.md)

## Ce que vous pouvez faire

| Votre situation                   | Ce que fait AfterLeak                                                                                                                                                                          |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **J’ai reçu une notification**    | Il lit un texte collé ou un fichier TXT, PDF ou EML sur votre appareil. Il montre les données déclarées, possibles ou écartées, avec la phrase qui l’explique. Il relève les signes d’arnaque. |
| **Mes données ont-elles fuité ?** | Il renvoie vers les recherches officielles par e-mail. Il cherche un organisme dans la liste publique de Have I Been Pwned. Il vérifie un mot de passe sans l’envoyer.                         |
| **Je souhaite me protéger**       | Il prépare un plan selon les données que vous cochez.                                                                                                                                          |

Vous obtenez ensuite des actions prioritaires avec leurs sources, des risques expliqués, des modèles de courriers, des notes et, si vous le voulez, un dossier chiffré.

| Accueil                                                          | Plan sur mobile                                         |
| ---------------------------------------------------------------- | ------------------------------------------------------- |
| ![Accueil avec trois points de départ](docs/media/home-1280.png) | ![Plan d’action sur téléphone](docs/media/plan-375.png) |

## Ce qu’il ne peut pas faire

- Confirmer une fuite ou prouver qu’un message est authentique.
- Prouver que vos données sont en sécurité. « Aucun résultat » ne veut jamais dire « aucune fuite ».
- Remplacer votre banque, la police, un avocat ou l’organisme concerné.

Les démarches concernent surtout la France. En cas de fraude, contactez votre banque et [17Cyber](https://17cyber.gouv.fr/). Voir les [limites connues](docs/KNOWN_LIMITATIONS.md) (en anglais).

## Vie privée

Votre notification reste sur votre appareil. Rien n’est enregistré sans votre demande, et les dossiers enregistrés sont chiffrés. Deux vérifications facultatives contactent Have I Been Pwned, seulement si vous cliquez. [Confidentialité](PRIVACY.md#confidentialité) · [Flux de données](docs/DATA_FLOW.md) · [Sécurité](SECURITY.md)

## Installer

Node 22.18 ou plus récent.

```sh
git clone https://github.com/enamont94/AfterLeak.git
cd AfterLeak
npm ci --ignore-scripts
npm run dev
```

Lancez `npm run build`, puis servez `dist/` en HTTPS à la racine d’un domaine. Sur un autre hébergeur, reprenez les en-têtes de [vercel.json](vercel.json).

## En savoir plus

La documentation détaillée est en anglais.

- **Fonctionnement :** [architecture](docs/ARCHITECTURE.md), [moteurs](docs/ENGINES.md), [services externes](docs/API_REGISTRY.md), [dossiers chiffrés](docs/CASE_STORAGE.md)
- **Fiabilité :** [validation](docs/VALIDATION_REPORT.md), [défauts restants](docs/REMAINING_DEFECTS.md), [note](docs/QUALITY_SCORE.md), [décision](docs/GO_NO_GO.md)
- **Raison d’être :** [comparaison](docs/COMPETITIVE_ANALYSIS.md), [audit produit](docs/PRODUCT_AUDIT.md), [feuille de route](ROADMAP.md)
- **Participer :** [contribuer](CONTRIBUTING.md), [tester avec des personnes](docs/USER_VALIDATION.md), [relire en tant que professionnel](docs/PROFESSIONAL_REVIEW.md)

Créé par Mohamed Rami Kethiri. Données de fuites : [Have I Been Pwned](https://haveibeenpwned.com/), CC BY 4.0.
