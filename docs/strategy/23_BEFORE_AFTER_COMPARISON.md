# 23. Avant et après

Avant : version 0.9, gelée (étiquette locale `audit-baseline-0.9.0`). Après : version locale, non déployée.

## Écrans

À gauche la 0.9, à droite la version finale.

| Mobile                                                          | Ordinateur                                                          |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Accueil sur mobile, avant et après](media/m-1home.png)        | ![Accueil sur ordinateur, avant et après](media/d-1home.png)        |
| ![Vérification sur mobile, avant et après](media/m-2review.png) | ![Vérification sur ordinateur, avant et après](media/d-2review.png) |
| ![Plan sur mobile, avant et après](media/m-3plan.png)           | ![Plan sur ordinateur, avant et après](media/d-3plan.png)           |

## Sur la même lettre

La lettre dit : IBAN, nom, e-mail et téléphone touchés ; mot de passe et carte non concernés.

|                                              | Avant                                                         | Après                                                |
| -------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------- |
| Première action, sans répondre aux questions | Changer le mot de passe partout, bien que la lettre l'épargne | Vérifier les opérations bancaires                    |
| Prudence face aux appels                     | Dernière, « En continu »                                      | Troisième, « Maintenant » ; deuxième si on a répondu |
| Question sans réponse                        | Titre obscur                                                  | Dite en clair, avec un bouton pour répondre          |
| Longueur sur mobile                          | 13,5 écrans                                                   | 5,5 écrans                                           |

## Les cycles

| Cycle | Problème traité                                                                        | Mesure                                                                               | Décision   |
| ----- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------- |
| 1     | Plan illisible, mauvaise première action                                               | 1 300 mots → 541                                                                     | Gardé      |
| 2     | Appels en dernier ; gestes manquants hors de France                                    | Jeu scellé, juge Opus : actions 54 → 64 %, première action 40 → 60 %                 | Gardé      |
| 2 bis | Question à copier dans une IA                                                          | Pas de gain                                                                          | **Retiré** |
| 3     | L'agent 22 trouve une régression : appels avant un mot de passe incertain et réutilisé | Aucun gain de score (première action 57 % contre 60 %), danger supprimé, test ajouté | Gardé      |
| 4     | Audit technique séparé : quatre défauts encore présents                                | Voir ci-dessous                                                                      | Gardé      |

Le cycle 3 n'apporte plus de gain mesurable et la suite demande des humains : **la boucle s'arrête ici**, selon votre règle.

## Ce que l'audit technique séparé a apporté

Il porte sur la version 0.8.0. Nous avons rejoué ses reproductions sur le code actuel.

| Défaut signalé                                                                             | État actuel                                      |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| Contrôle automatique des corpus qui ne pouvait jamais échouer                              | **Corrigé** : seuils repris de cet audit         |
| « N'a pas été épargné » lu comme épargné                                                   | **Corrigé** : devient une question neutre        |
| Message suspect qui déclenche tout de suite des actions sur la carte ou le mot de passe    | **Corrigé** : vérifier d'abord, le reste ensuite |
| Texte collé coupé à 30 000 caractères sans le dire                                         | **Corrigé** : alerte                             |
| Have I Been Pwned et Mozilla appelés « services officiels »                                | **Corrigé**                                      |
| Réutilisation inconnue traitée comme absente ; perte du focus ; « Tout effacer » incomplet | Déjà réglés en 0.9 : revus ou testés             |
| Niveau de risque avec double authentification                                              | Sans objet : le niveau n'est plus affiché        |
| Mentions légales, rôle de l'hébergeur, version affichée                                    | **Ouvert** : demande vos informations            |
| Expositions cachées, relecture professionnelle, licence du lecteur                         | **Ouvert**                                       |

## Limites

Les corrections du cycle 4 sont postérieures au dernier jugement comparatif. Elles changent le plan de 7 scénarios sur 90, tous des messages jugés suspects. Leurs notes n'ont pas été recalculées.
