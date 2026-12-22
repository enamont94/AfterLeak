# AfterLeak

[English](README.md) · [Essayer la bêta publique](https://afterleak.vercel.app/) · [Voir un rapport](docs/media/plan-fr.pdf) · [Licence MIT](LICENSE)

![AfterLeak — Fuite de données ? Reprenez le contrôle.](public/share.png)

**Que faire après une notification de fuite de données ?** AfterLeak transforme un extrait anonymisé en plan d’action que vous pouvez vérifier, corriger et conserver. L’analyse se déroule dans le navigateur, sans compte ni API payante. L’interface existe en français et en anglais. Les démarches administratives concernent la France.

L’outil ne permet ni d’authentifier un message ni de chercher une personne dans des fichiers compromis. **Ne saisissez jamais de véritable mot de passe, de numéro personnel, de code de vérification ou de pièce d’identité.** Sur un appareil partagé, privilégiez la sélection manuelle.

## Premier essai

1. Choisissez la langue et essayez un scénario fictif **Banque**, **Compte** ou **Identité**. Vous pouvez aussi sélectionner les données connues ou demander un plan général si vous ignorez ce qui a fuité.
2. Ouvrez les explications des résultats pour comparer les extraits à la notification. Corrigez les statuts et ajoutez les oublis. Indiquez, si nécessaire, une activité suspecte, un mot de passe réutilisé ou un changement déjà effectué.
3. Consultez la prochaine action et le calendrier. Cochez les tâches réalisées puis conservez une copie avant de recharger la page. La progression mesure les tâches effectuées. Elle ne mesure pas le risque réel.

| Accueil sur ordinateur | Plan sur mobile |
| --- | --- |
| ![Accueil et formulaire d’analyse](docs/media/home-1280.png) | ![Plan sur petit écran](docs/media/plan-375.png) |

[Accueil sur mobile](docs/media/home-375.png) · [Plan sur ordinateur](docs/media/plan-1280.png) · [Rapport français](docs/media/plan-fr.pdf) · [Rapport anglais](docs/media/plan-en.pdf)

### Exemple complet

> Votre IBAN a été exposé mais les données de carte bancaire ne sont pas concernées.

Le moteur distingue les deux propositions. Il classe l’IBAN en exposition déclarée et la carte parmi les données écartées. Si vous validez cette lecture sans cocher de réponse contextuelle, le niveau de vigilance est **Modéré**. Le plan propose de vérifier la notification, examiner les opérations, revoir les réponses, contrôler le relevé suivant et déjouer les sollicitations. Aucune action propre à la carte ne découle de cet extrait. Une opération suspecte déclarée change la priorité.

## Architecture

Vercel distribue des fichiers statiques. React conserve les réponses en mémoire. Un moteur déterministe en TypeScript analyse le message et produit des recommandations sur votre appareil. Le dépôt ne contient ni serveur d’analyse, ni base de comptes, ni modèle de langage, ni serveur de messagerie.

```mermaid
flowchart TD
    H[Hébergement statique] --> B[Navigateur]
    B --> T[Extrait anonymisé ou exemple]
    T --> E[Détection locale]
    E --> R[Vérification des statuts]
    B --> M[Sélection manuelle]
    M --> R
    R --> P[Contexte et priorités]
    B --> G[Périmètre inconnu]
    G --> C[Plan général ou personnalisé]
    P --> C
    C --> F[Impression ou téléchargement]
    C --> S[Partage facultatif]
```

| Fichiers | Fonction |
| --- | --- |
| [Application](main.tsx), [identité visuelle](Brand.tsx), [accueil](Landing.tsx), [saisie](Intake.tsx) | Session, langue, animations, exemples et aperçu |
| [Taxonomie](taxonomy.ts), [moteur](engine.ts) | Identifiants stables, synonymes bilingues, normalisation, segmentation, négations, extraits et confiance qualitative |
| [Vérification](Review.tsx), [risque](risk.ts) | Corrections, contexte, combinaisons, dédoublonnage et échéances |
| [Résultats](Results.tsx), [impression](results.css) | Synthèse, incertitudes, justifications, références, progression et format A4 |
| [Partage](Delivery.tsx), [fonctions de rapport](plan.ts) | Texte, filtrage du prénom, copie, partage natif et préparation du brouillon |
| [HTML](index.html), [génération du service worker](offline.mjs), [configuration Vercel](vercel.json) | Métadonnées, cycle de vie du cache et en-têtes HTTP |

### Interprétation et priorités

La taxonomie comprend 41 catégories réparties en sept familles dans l’interface. La saisie est limitée à 30 000 unités UTF-16. Chaque résultat associe un identifiant de catégorie, une règle, un extrait, une explication et une confiance qualitative. Celle-ci ne correspond pas à une probabilité étalonnée.

| Statut | Interprétation | Effet après vérification |
| --- | --- | --- |
| `CONFIRMED_EXPOSURE` | Le texte déclare une exposition ou vous retenez la catégorie | Actions ciblées |
| `POSSIBLE_EXPOSURE` | Une exposition est plausible | Précautions conditionnelles |
| `EXPLICITLY_EXCLUDED` | La donnée est annoncée comme épargnée | Aucune action propre à cette donnée |
| `UNKNOWN` | Contexte insuffisant ou conseil générique | Demander une précision |
| `CONTRADICTORY_INFORMATION` | Passages incompatibles | Confronter les extraits |

Les mentions non résolues ne déclenchent pas à elles seules de recommandation ciblée. Le moteur peut mal lire une négation complexe, une référence implicite ou une liste éloignée de son titre. Vérifiez le périmètre auprès de l’organisme concerné.

La priorité la plus élevée parmi les scénarios applicables détermine le niveau de vigilance. Une exposition possible abaisse le niveau du scénario d’un cran, avec un minimum de Vigilance. Les combinaisons, par exemple IBAN et téléphone, peuvent entraîner des mesures complémentaires. Chaque action possède un identifiant, une justification, un critère de réalisation, une source et une date de revue. Les cinq horizons vont de l’immédiat à la surveillance continue, avec des points de suivi à 24 heures, 7 jours et 30 jours. Ces délais sont indicatifs. [Méthode](docs/RISK_METHODOLOGY.md) · [Sources](docs/RECOMMENDATION_SOURCES.md)

## Confidentialité

Seule la préférence linguistique est inscrite dans le stockage local. Le service worker met en cache des fichiers publics. Recharger la page efface les réponses courantes. L’hébergeur peut observer les requêtes de chargement et de mise à jour. Le rapport généré exclut la notification et les extraits.

Le prénom facultatif figure sur la page et l’impression. Il est omis du partage texte par défaut. Ouvrir un brouillon transmet le plan et l’adresse éventuelle à votre messagerie, qui peut synchroniser le contenu avant envoi. Relisez le message. Si le texte est tronqué, copiez-le ou téléchargez-le. La réinitialisation ne supprime pas les copies externes.

[Confidentialité](PRIVACY.md) · [Flux de données](docs/DATA_FLOW.md) · [Menaces](docs/THREAT_MODEL.md) · [Architecture de sécurité](docs/SECURITY_ARCHITECTURE.md) · [Signaler un problème](SECURITY.md)

## Installation et vérification

Utilisez Node.js 24 et npm à la racine du dépôt. Aucune clé d’API n’est nécessaire.

```sh
npm ci
npm test
npm run coverage
npm run benchmark
npm run build
npm exec vite preview
```

Utilisez `npm run dev` pour modifier le code. Pour vérifier le mode hors ligne, ouvrez la prévisualisation de production, attendez l’activation du service worker, coupez la connexion et rechargez la même adresse. Fermez les anciens onglets pour laisser une nouvelle version s’activer. Les liens externes et l’envoi de courriels nécessitent une connexion.

Dans un autre terminal, utilisez un environnement Python isolé. Adaptez le port si nécessaire.

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/browser_checks.py http://localhost:4173/
```

La variable `ARTIFACTS` désigne le dossier de sortie. `AXE_PATH` peut pointer vers une copie locale du script axe-core. [Stratégie de test](docs/TEST_STRATEGY.md) · [Scénarios navigateur](scripts/browser_checks.py)

Pour déployer, servez le contenu de `dist/` en HTTPS à la racine du domaine après `npm run build`. Conservez le service worker à l’adresse `/sw.js`. Sur un autre hébergeur, reproduisez les politiques HTTP, actualisez les URL absolues et vérifiez les mises à jour hors ligne. Le [workflow CI](.github/workflows/ci.yml) prévoit l’installation, les contrôles de types et de liens, les tests, la compilation et l’audit des dépendances.

## Évaluation et limites

Le [premier benchmark](docs/BENCHMARK.md) distingue 100 notifications synthétiques de développement et 208 réservées à l’évaluation. Au premier passage, le micro-F1 atteignait 98,98 % pour les catégories seules et 80,24 % pour les couples catégorie et statut. Ces mesures historiques illustrent l’importance de la vérification humaine. Une fois les erreurs consultées, rejouer ce corpus mesure la non-régression. Ces données synthétiques ne démontrent ni la précision en conditions réelles ni la facilité d’utilisation.

[Grille qualité](docs/QUALITY_SCORE.md) · [Protocole utilisateur](docs/USER_VALIDATION.md) · [Feuille de route technique](docs/ROADMAP.md) · [Projet](ROADMAP.md)

Projet de Mohamed Rami Kethiri. Pour contribuer, utilisez uniquement des exemples fictifs. Fournissez le résultat attendu, les formulations bilingues, un contre-exemple et les références officielles pour chaque nouveau conseil. Consultez le [guide](CONTRIBUTING.md), le [code de conduite](CODE_OF_CONDUCT.md) et le [journal des modifications](CHANGELOG.md).

[Deuxième test à l’aveugle](docs/BLIND2.md) · [Tests et corrections](docs/TEST_STRATEGY.md) · [Limites](docs/KNOWN_LIMITATIONS.md) · [Accessibilité](docs/ACCESSIBILITY.md)

Sur 80 nouvelles notifications fictives, le F1 catégorie-statut atteignait 88,37 % avant les dernières corrections. Une nouvelle évaluation indépendante reste nécessaire.
