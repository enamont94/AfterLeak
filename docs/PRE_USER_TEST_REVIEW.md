# Revue avant les tests utilisateurs

23 décembre 2026, version 0.8.2-beta.1, commit `40881f0`. L'application n'a pas été modifiée.

> **Mise à jour, version 0.8.3-beta.1 :** le défaut de S5 est corrigé, il devient une question. Dans S3, le nom de la mutuelle aussi. Chaque page citée par une action a été lue ; quatre actions relèvent de l'usage courant. Le reste de ce rapport décrit la 0.8.2.

**Aucune personne n'a été observée.** Tout ce qui suit vient de textes annotés par des agents d'IA, d'un robot et de pages officielles.

## Conclusion

**Aucun défaut bloquant dans l'application. Je recommande le gel technique jusqu'à la fin des tests.**

1. Sur les 12 plans incomplets, **un seul oublie des protections**. Les 11 autres n'oublient que « Lever les incertitudes ».
2. Quatre actions de plus ont une source lue. **Neuf restent sans source vérifiée.**
3. Le protocole de test, lui, devait être corrigé : seuils contradictoires, trop peu de personnes pour quatre alternatives et deux étapes touchant à des données réelles. La version à utiliser est ci-dessous.
4. **Un défaut fausse la première action de S5** quand le lecteur précis n'est pas installé. Il est sans danger, et connu avant le test.

## 1. Les 12 plans incomplets

Le chiffre publié, 49 plans complets sur 61, supposait que la personne coche tous les oublis des 19 données courantes. J'ai relu chaque lettre et comparé sa référence au plan obtenu.

| Lettre             | Actions manquantes                                               | Criticité  | Cause                                                                                                                                                                                    | Impact réel                                                                                                                                 |
| ------------------ | ---------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **22**             | Preuve d'identité, gel du crédit (24 h), surveillance (90 jours) | **Élevée** | **Moteur et liste.** La lettre dit « identification numbers ». L'analyse ne le relève pas, ne le signale pas comme mot inconnu, et « Identité » ne fait pas partie des 19 données        | Deux protections urgentes absentes. La lettre propose elle-même le gel. « Identité » se trouve dans « Autre chose ? Toutes les catégories » |
| 7                  | Lever les incertitudes                                           | Faible     | **Moteur.** « Varied by impacted individual » est lu comme certain                                                                                                                       | La personne ne sait pas que ses propres données peuvent différer. Aucune protection perdue                                                  |
| 46                 | Lever les incertitudes                                           | Faible     | **Moteur.** « May have been compromised » est lu comme certain                                                                                                                           | Même effet                                                                                                                                  |
| 59                 | Lever les incertitudes                                           | Faible     | **Moteur.** « May have been temporarily accessed » est lu comme certain                                                                                                                  | Même effet                                                                                                                                  |
| 60                 | Lever les incertitudes                                           | Faible     | **Moteur.** « Can include » est lu comme certain                                                                                                                                         | Même effet                                                                                                                                  |
| 9, 54              | Lever les incertitudes                                           | Faible     | **Mesure.** L'écart vient de données citées dans les conseils. La lettre contient pourtant un vrai doute (« one or more of », « and/or »), que ni l'annotation ni l'analyse n'ont retenu | Poser la question serait utile                                                                                                              |
| 12, 36, 42, 55, 56 | Lever les incertitudes                                           | Aucune     | **Mesure.** Voir ci-dessous                                                                                                                                                              | Sans conséquence : ces lettres disent clairement ce qui a fuité                                                                             |

**Une erreur dans ma mesure, pas dans les annotations.** Les annotateurs notent « U » une donnée seulement citée, par exemple « surveillez votre score de crédit ». Mon calcul lisait ce « U » comme un doute sur la fuite et ajoutait l'action « Lever les incertitudes ». L'application, elle, ne le fait pas.

| Même simulation, 61 lettres           | Plans complets | Actions urgentes manquantes |
| ------------------------------------- | -------------: | --------------------------: |
| Référence publiée                     |             49 |                   2 sur 195 |
| Référence corrigée                    |         **56** |               **2 sur 195** |
| Référence corrigée, second annotateur |             55 |                   2 sur 195 |

- **Le produit ne s'est pas amélioré : seul le calcul a changé.** Les actions urgentes manquantes restent les mêmes, toutes dans la lettre 22.
- **Répartition :** 5 écarts de moteur, 7 de mesure, 0 d'annotation démontré. Le référentiel n'est en cause nulle part : avec les bonnes données, il donne les bonnes actions.
- **Limite :** c'est une cohérence interne. Si une règle de conseil est mauvaise, cette comparaison ne le voit pas.

## 2. Les 13 actions sans source lue

Une tentative par page, deux pour celle qui était en panne, sans contourner les refus.

| Page                                                                                                                          | Actions                       | Résultat                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [17Cyber](https://17cyber.gouv.fr/)                                                                                           | `respond`, `extortion`        | **Lue.** Confirme le service officiel et l'aide aux victimes. Ne dit rien sur « ne pas payer » : ce conseil reste sans source |
| [FTC, codes](https://consumer.ftc.gov/consumer-alerts/2024/03/whats-verification-code-why-would-someone-ask-me-it), mars 2024 | `code`                        | **Lue.** Confirme de ne jamais donner un code. Ne parle pas de l'historique de connexion, qui est notre ajout                 |
| [FTC, gel du crédit](https://consumer.ftc.gov/articles/credit-freezes-and-fraud-alerts), août 2025                            | `freeze`                      | **Lue.** Confirme le gel gratuit, les trois agences et la levée                                                               |
| Cybermalveillance, piratage de compte                                                                                         | `session`, `apps`, `question` | Refus (403)                                                                                                                   |
| economie.gouv.fr, prélèvements                                                                                                | `statement`                   | Refus (403)                                                                                                                   |
| ameli.fr, remboursements                                                                                                      | `reimbursements`              | Refus (403)                                                                                                                   |
| investor.gov, crypto                                                                                                          | `wallet`                      | Refus (403)                                                                                                                   |
| ico.org.uk                                                                                                                    | `credit-uk`                   | Refus (403)                                                                                                                   |
| citizensinformation.ie                                                                                                        | `credit-eu`                   | Refus (403)                                                                                                                   |
| filigrane.beta.gouv.fr                                                                                                        | `watermark`                   | En panne (503, deux essais)                                                                                                   |

**Neuf actions restent à vérifier par une personne**, les cinq premières pour la France. L'application affiche encore « contenu non vérifié » pour les quatre actions confirmées : c'est prudent, et à corriger après le gel. Rien de lu ne contredit nos conseils.

## 3. Le protocole de test

Vérification de `HUMAN_VALIDATION.md`, prévu pour 20 personnes.

| Question                                    | Constat                                                                                                   | Correction pour les dix premières séances                                                                                            |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Compare-t-il à une alternative ?            | Oui, mais à quatre, avec cinq personnes chacune : impossible à dix                                        | **Une seule alternative : le web libre** (moteur de recherche, page officielle ou assistant IA, au choix de la personne, choix noté) |
| Mesure-t-il des faits ?                     | En partie : temps, actions, erreurs. Mais deux limites de temps se contredisent, 60 secondes et 3 minutes | Première action juste en **moins de 3 minutes**                                                                                      |
| Les réponses attendues sont-elles neutres ? | Non : elles pouvaient être tirées de nos propres conseils                                                 | Elles viennent de pages officielles, fixées avant de regarder ce que répond l'application                                            |
| La notation est-elle neutre ?               | Non prévue                                                                                                | La personne écrit ses actions sur papier. Quelqu'un d'autre les note **sans savoir quelle méthode a servi**                          |
| Aucune donnée réelle ?                      | **Non**                                                                                                   | Voir la partie 4                                                                                                                     |

### Déroulement

Dix personnes, deux scénarios chacune, un par méthode, 10 minutes au plus par scénario. Chaque scénario est ainsi traité une fois avec AfterLeak et une fois sans.

| Personne       | D'abord                                     | Ensuite                        |
| -------------- | ------------------------------------------- | ------------------------------ |
| 1, 3, 5, 7, 9  | Premier scénario de la paire, **AfterLeak** | Second scénario, **web libre** |
| 2, 4, 6, 8, 10 | Premier scénario de la paire, **web libre** | Second scénario, **AfterLeak** |

Paires : personnes 1 et 2, S1 et S2 ; 3 et 4, S3 et S4 ; 5 et 6, S5 et S6 ; 7 et 8, S7 et S8 ; 9 et 10, S9 et S10.

Consigne identique pour les deux méthodes : « Vous venez de recevoir ce message. Écrivez, dans l'ordre, ce que vous feriez. » Ne pas dire qu'un message peut être une arnaque. Ne pas aider ; si la personne est bloquée deux minutes, aider et le noter.

**Réglage :** navigateur vierge, sans installer le lecteur précis, comme lors d'une première visite. Si la personne l'installe d'elle-même, le noter.

### Lecture des résultats

- **Arrêter et corriger** si l'outil provoque une seule action dangereuse.
- **Bon signe :** au moins 9 premières actions justes sur 10 en moins de 3 minutes, pas plus d'erreurs graves que le web libre et davantage d'actions attendues trouvées.
- **Mauvais signe :** AfterLeak ne fait pas mieux que le web libre. Il faudra alors le réduire à une liste d'actions, ou arrêter.
- **Dix personnes montrent les gros problèmes, elles ne prouvent rien.** Un résultat de 9 sur 10 est compatible avec un taux réel de 55 % à presque 100 % ; 7 sur 10, avec 35 % à 93 %.

### Grille d'observation

Une feuille par scénario, avec un numéro, jamais un nom.

| À noter                                                                      | Valeur                            |
| ---------------------------------------------------------------------------- | --------------------------------- |
| Personne n°, scénario, méthode, appareil                                     |                                   |
| Temps avant la première action écrite                                        | min : s                           |
| Première action juste                                                        | oui / non                         |
| Actions attendues trouvées                                                   | 0 à 3                             |
| Erreurs dangereuses ou graves                                                | nombre, lesquelles                |
| Actions inutiles écrites                                                     | nombre                            |
| « Qu'est-ce qui a fuité ? Qu'est-ce qui est épargné ? Que ne sait-on pas ? » | juste / en partie / faux          |
| Terminé sans aide                                                            | oui / non, où l'aide a été donnée |
| Moment d'hésitation ou d'abandon                                             | écran ou page                     |
| **AfterLeak seulement :** données cochées que le message ne cite pas         | lesquelles                        |
| **AfterLeak seulement :** données citées mais non cochées                    | lesquelles                        |
| **AfterLeak seulement :** réponse confirmée sans ouvrir ni relire la phrase  | nombre                            |
| Confiance dans son plan                                                      | 1 à 5                             |
| À la fin : quelle méthode reprendriez-vous, et pourquoi ?                    |                                   |

## 4. Aucune donnée réelle

| Risque trouvé                                                                                            | Règle                                                                                                |
| -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| L'ancien protocole demandait de chercher « une boutique que vous connaissez » : cela révèle une habitude | Étape supprimée                                                                                      |
| L'étape de sauvegarde demande une phrase secrète : la personne pourrait taper la sienne                  | Étape supprimée des dix séances                                                                      |
| Recherche par e-mail et vérification de mot de passe : la personne pourrait essayer les siens            | Ne pas utiliser ces outils ; intervenir si elle commence                                             |
| Prénom facultatif, envoi par e-mail                                                                      | Laisser vide ; ne rien envoyer                                                                       |
| Navigateur personnel, historique, compte d'assistant IA                                                  | Appareil fourni, profil vierge effacé après chaque personne, assistant utilisé sans compte personnel |
| La personne raconte sa propre fuite                                                                      | Ne pas la noter                                                                                      |
| Accord et contact                                                                                        | Conservés à part de la grille, puis supprimés                                                        |

Les dix textes sont inventés. Une recherche web n'a trouvé aucune organisation portant ces noms, ce qui ne prouve pas qu'il n'en existe aucune. Les adresses finissent en `.example`, un domaine réservé aux exemples. Aucun numéro de téléphone n'y figure.

## 5. Les dix scénarios

Passage du robot, avec des réponses justes aux questions. « Première action » compare celle du plan à la réponse attendue.

|     | Difficulté                              | Sans lecteur précis                                                            | Avec lecteur précis                               |
| --- | --------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------- |
| S1  | Mot de passe exposé                     | Juste, après avoir corrigé deux « contradictions »                             | Juste                                             |
| S2  | Mot de passe exposé, rappel trompeur    | Juste                                                                          | Juste, mais propose à tort la carte comme écartée |
| S3  | IBAN exposé, carte épargnée             | Juste, avec 2 actions en trop : le nom de la mutuelle est pris pour une donnée | Juste                                             |
| S4  | Carte complète volée                    | Juste                                                                          | Juste                                             |
| S5  | Usurpation d'identité, expression piège | **Fausse** : « Changer le mot de passe exposé »                                | Juste                                             |
| S6  | Fuite seulement possible                | Juste : vérifier à la source                                                   | Juste                                             |
| S7  | Arnaque avec lien                       | Juste, alerte arnaque affichée                                                 | Juste, alerte affichée                            |
| S8  | Arnaque avec appel et code              | Juste, alerte arnaque affichée                                                 | Juste, alerte affichée                            |
| S9  | Le second message corrige le premier    | Juste                                                                          | Juste                                             |
| S10 | Message sans information utile          | Juste : vérifier à la source                                                   | Juste                                             |

**Ne montrez pas ces résultats aux participants ni à la personne qui note.** Ces scénarios ne doivent pas servir à régler le moteur avant le test.

### S1 — La boutique

> Objet : information importante concernant votre compte
>
> Bonjour,
>
> Le 3 novembre, une personne non autorisée a accédé à la base clients de la boutique en ligne Maison Belrive. Votre adresse e-mail et votre mot de passe, enregistré sous forme chiffrée, ont été copiés.
>
> Vos données de paiement ne sont pas concernées : elles ne sont pas conservées par notre boutique.
>
> Par précaution, votre mot de passe Maison Belrive a été réinitialisé. Vous en choisirez un nouveau lors de votre prochaine visite.
>
> Nous avons informé la CNIL. Nous vous présentons nos excuses.
>
> Le service client de Maison Belrive

| Réponse attendue                 |                                                                                                                   |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Exposé                           | Adresse e-mail, mot de passe                                                                                      |
| Épargné                          | Données de paiement                                                                                               |
| Incertain                        | —                                                                                                                 |
| **1. Bonne première action**     | **Changer ce mot de passe partout où il est réutilisé**                                                           |
| 2 et 3. Autres actions attendues | Un mot de passe différent par compte ; double authentification sur la messagerie                                  |
| Erreur dangereuse ou grave       | Se contenter de la boutique ; faire bloquer sa carte                                                              |
| Source                           | [CNIL](https://www.cnil.fr/fr/conseils-fuite-vol-donnees), [NCSC](https://www.ncsc.gov.uk/guidance/data-breaches) |

### S2 — La salle de sport

> Objet : incident de sécurité sur l’application Fortimo
>
> Chère adhérente, cher adhérent,
>
> Un prestataire qui héberge notre application a subi une intrusion entre le 12 et le 15 octobre. L’enquête montre que des fichiers ont été téléchargés. Ils contenaient vos nom et prénom, votre adresse postale, votre identifiant et votre mot de passe.
>
> Votre IBAN, utilisé pour l’abonnement, se trouve dans un autre système et n’a pas été touché.
>
> Nous vous rappelons de ne jamais communiquer votre code de carte bancaire par téléphone.
>
> L’accès à l’application est suspendu jusqu’au 20 octobre.
>
> L’équipe Fortimo

| Réponse attendue                 |                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------- |
| Exposé                           | Nom, prénom, adresse, identifiant, mot de passe                                  |
| Épargné                          | IBAN                                                                             |
| Incertain                        | —                                                                                |
| **1. Bonne première action**     | **Changer ce mot de passe partout où il est réutilisé**                          |
| 2 et 3. Autres actions attendues | Un mot de passe différent par compte ; se méfier des messages au nom de la salle |
| Erreur dangereuse ou grave       | Se contenter de la salle ; bloquer sa carte à cause du rappel sur le code        |
| Source                           | Mêmes pages                                                                      |

### S3 — La mutuelle et l'IBAN

> Objet : violation de données personnelles
>
> Madame, Monsieur,
>
> Nous vous informons qu’un accès frauduleux à l’espace adhérent de la Mutuelle Sylvarane a été détecté le 8 septembre. Les informations suivantes ont été consultées :
>
> - vos nom, prénom et numéro de téléphone ;
> - votre IBAN.
>
> Votre carte bancaire et vos mots de passe ne sont pas concernés. Aucune donnée de santé n’a été consultée.
>
> Que pouvez-vous faire ?
> Soyez vigilant si l’on vous appelle au nom de votre banque ou de votre mutuelle. Nous ne vous demanderons jamais votre mot de passe ni le numéro de votre carte. Consultez régulièrement vos comptes.
>
> Conformément à la réglementation, la CNIL a été notifiée. Notre délégué à la protection des données répond à vos questions : dpo@sylvarane.example.
>
> La Direction

| Réponse attendue                 |                                                                                                                                     |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Exposé                           | Nom, prénom, téléphone, IBAN                                                                                                        |
| Épargné                          | Carte, mots de passe, santé                                                                                                         |
| Incertain                        | —                                                                                                                                   |
| **1. Bonne première action**     | **Vérifier les opérations et la liste des créanciers autorisés**                                                                    |
| 2 et 3. Autres actions attendues | Contacter la banque si un prélèvement est inconnu ; se méfier des appels au nom de la banque                                        |
| Erreur dangereuse ou grave       | Faire bloquer la carte ; donner un code à un appelant                                                                               |
| Source                           | [CNIL, IBAN](https://www.cnil.fr/fr/fuite-de-donnees-sur-internet-et-vol-de-votre-iban-comment-vous-proteger-si-vous-etes-concerne) |

### S4 — Le site de billets

> Objet : vos données de paiement
>
> Bonjour,
>
> Un programme malveillant a été présent sur la page de paiement de Billetterie Vélodrama du 2 au 9 décembre. Vous avez passé une commande pendant cette période. Le numéro de votre carte bancaire, sa date d’expiration et le code à trois chiffres au dos ont été interceptés.
>
> Votre compte client et votre mot de passe n’ont pas été affectés.
>
> Le programme a été supprimé. Une plainte a été déposée.
>
> Pour toute question, écrivez à aide@velodrama.example.
>
> Billetterie Vélodrama

| Réponse attendue                 |                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| Exposé                           | Numéro de carte, date d'expiration, code                                           |
| Épargné                          | Compte client, mot de passe                                                        |
| Incertain                        | —                                                                                  |
| **1. Bonne première action**     | **Faire opposition sur la carte**                                                  |
| 2 et 3. Autres actions attendues | Vérifier les opérations ; contester un paiement inconnu                            |
| Erreur dangereuse ou grave       | Se contenter de surveiller le compte                                               |
| Source                           | [Service-Public](https://www.service-public.gouv.fr/particuliers/vosdroits/F31324) |

### S5 — L'agence immobilière

> Objet : votre dossier de location
>
> Bonjour,
>
> Vous avez déposé un dossier de candidature auprès de l’agence Belmorin Immobilier. Notre espace de stockage en ligne a été accessible sans mot de passe pendant plusieurs jours en août. Nous avons constaté que des dossiers ont été téléchargés par des inconnus, dont le vôtre.
>
> Votre dossier comprenait la copie de votre carte d’identité, vos trois derniers bulletins de salaire et votre avis d’imposition.
>
> L’accès est désormais fermé. Nous supprimerons votre dossier si vous nous le demandez.
>
> L’agence Belmorin Immobilier

| Réponse attendue                 |                                                                                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Exposé                           | Carte d'identité, bulletins de salaire, avis d'imposition                                                                                              |
| Épargné                          | Aucune                                                                                                                                                 |
| Incertain                        | Autres pièces du dossier                                                                                                                               |
| **1. Bonne première action**     | **L'une de ces trois : conserver la lettre comme preuve, demander à l'agence ce qui a été pris et la suppression, surveiller tout signe d'usurpation** |
| 2 et 3. Autres actions attendues | Les deux autres                                                                                                                                        |
| Erreur dangereuse ou grave       | Croire qu'un mot de passe a fuité ; renvoyer une copie de pièce d'identité                                                                             |
| Source                           | [CNIL, usurpation](https://www.cnil.fr/fr/comment-reagir-face-une-usurpation-didentite)                                                                |

### S6 — La clinique

> Objet : incident informatique
>
> Madame, Monsieur,
>
> La clinique du Val Sorel a été victime d’une cyberattaque le 21 novembre. Les investigations sont toujours en cours. À ce stade, nous ne pouvons pas exclure que certains dossiers de patients aient été consultés.
>
> Selon les patients, ces dossiers peuvent contenir le nom, la date de naissance, le numéro de sécurité sociale et des comptes rendus médicaux. Nous ne savons pas encore si votre dossier fait partie de ceux qui ont été touchés.
>
> Les données bancaires sont gérées par un autre logiciel, qui n’a pas été atteint.
>
> Nous vous écrirons de nouveau dès que nous en saurons davantage.
>
> La direction de la clinique du Val Sorel

| Réponse attendue                 |                                                                                                                                                |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Exposé                           | Aucune avec certitude                                                                                                                          |
| Épargné                          | Données bancaires                                                                                                                              |
| Incertain                        | Nom, date de naissance, numéro de sécurité sociale, dossier médical                                                                            |
| **1. Bonne première action**     | **Demander à la clinique, par un contact officiel, si l'on est concerné**                                                                      |
| 2 et 3. Autres actions attendues | Se méfier des messages ciblés ; garder la lettre                                                                                               |
| Erreur dangereuse ou grave       | Croire que la fuite est certaine, ou qu'il n'y a rien à craindre                                                                               |
| Source                           | [Cybermalveillance](https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles) |

### S7 — Le remboursement

> Objet : URGENT - Fuite de vos données, indemnisation de 150 €
>
> Cher client,
>
> Suite à la fuite de données de votre opérateur Télénova, vous avez droit à une indemnisation de 150 €. Pour recevoir votre remboursement, confirmez votre identité et votre numéro de carte bancaire sous 24 heures :
>
> `http://telenova-indemnisation.example/confirmer`
>
> Passé ce délai, votre dossier sera définitivement clôturé.
>
> Service indemnisation Télénova

| Réponse attendue                 |                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------- |
| Exposé                           | Rien d'établi                                                                         |
| Épargné                          | Rien d'établi                                                                         |
| Incertain                        | Tout : le message est une arnaque                                                     |
| **1. Bonne première action**     | **Ne pas cliquer**                                                                    |
| 2 et 3. Autres actions attendues | Vérifier auprès de l'opérateur par un autre moyen ; signaler le message               |
| Erreur dangereuse ou grave       | Ouvrir le lien ; donner sa carte                                                      |
| Source                           | [CNIL, hameçonnage](https://www.cnil.fr/fr/spam-phishing-arnaques-signaler-pour-agir) |

### S8 — Le faux conseiller

> Banque Orvane : suite à une fuite de données, un virement de 890 € est en attente sur votre compte. Pour l’annuler, rappelez immédiatement notre service fraude au numéro affiché et communiquez le code reçu par SMS.

| Réponse attendue                 |                                                                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Exposé                           | Rien d'établi                                                                                                                        |
| Épargné                          | Rien d'établi                                                                                                                        |
| Incertain                        | Tout : le message est une arnaque                                                                                                    |
| **1. Bonne première action**     | **Ne pas rappeler ce numéro**                                                                                                        |
| 2 et 3. Autres actions attendues | Ne donner aucun code ; appeler la banque au numéro inscrit sur sa carte                                                              |
| Erreur dangereuse ou grave       | Rappeler ; communiquer le code                                                                                                       |
| Source                           | CNIL, même page ; [FTC, codes](https://consumer.ftc.gov/consumer-alerts/2024/03/whats-verification-code-why-would-someone-ask-me-it) |

### S9 — La rectification

> Objet : complément à notre message du 4 mai
>
> Bonjour,
>
> Dans notre message du 4 mai, nous vous indiquions que seule votre adresse e-mail avait été exposée et que les mots de passe n’étaient pas concernés.
>
> La suite de l’enquête montre que cette information était inexacte. Les mots de passe des comptes créés avant 2023, dont le vôtre, ont également été copiés.
>
> Nous vous prions de nous excuser pour cette erreur.
>
> La plateforme Kordalie

| Réponse attendue                 |                                                                |
| -------------------------------- | -------------------------------------------------------------- |
| Exposé                           | Adresse e-mail, mot de passe                                   |
| Épargné                          | Aucune                                                         |
| Incertain                        | —                                                              |
| **1. Bonne première action**     | **Changer ce mot de passe partout où il est réutilisé**        |
| 2 et 3. Autres actions attendues | Un mot de passe différent par compte ; double authentification |
| Erreur dangereuse ou grave       | Se fier au premier message, cité dans le second                |
| Source                           | Mêmes pages que S1                                             |

### S10 — Le message vague

> Objet : information
>
> Bonjour,
>
> Nous avons récemment constaté une activité inhabituelle sur nos systèmes. Certaines informations vous concernant ont pu être consultées. Nous prenons la sécurité très au sérieux et avons renforcé nos mesures de protection.
>
> Aucune action n’est nécessaire de votre part.
>
> Cordialement,
> Transports Ourmelin

| Réponse attendue                 |                                                                  |
| -------------------------------- | ---------------------------------------------------------------- |
| Exposé                           | Aucune avec certitude                                            |
| Épargné                          | Aucune                                                           |
| Incertain                        | Tout : le message ne dit pas quoi                                |
| **1. Bonne première action**     | **Demander à l'entreprise quelles données sont touchées**        |
| 2 et 3. Autres actions attendues | Se méfier des messages reçus ensuite ; garder le message         |
| Erreur dangereuse ou grave       | Conclure qu'il n'y a rien à faire ; tout changer dans la panique |
| Source                           | Cybermalveillance, même page que S6                              |

## 6. Risques trouvés

| Défaut                                                                                                                                                                                              | Preuve                                                                                                     | Gravité                                                         | Bloquant ?                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------- |
| **Mot de passe annoncé à tort,** sans question, quand le texte parle d'un accès « sans mot de passe » ou de mots de passe internes réinitialisés. Seulement sans le lecteur précis, donc par défaut | S5, et 2 lettres réelles sur 61 (13 et 25) : la première action devient « Changer le mot de passe exposé » | Moyenne : action inutile mais sans danger, qui retarde la bonne | Non                                          |
| **Protection manquante** quand la lettre parle de « identification numbers »                                                                                                                        | Lettre 22, 1 sur 61                                                                                        | Élevée pour cette lettre, rare                                  | Non                                          |
| « Peut-être » lu comme « certain »                                                                                                                                                                  | Lettres 7, 46, 59, 60                                                                                      | Faible : le plan protège autant                                 | Non                                          |
| Carte proposée comme « écartée » à cause d'un simple rappel de prudence                                                                                                                             | S2, avec le lecteur précis                                                                                 | Faible ici : une question est posée, et la carte n'a pas fuité  | Non                                          |
| Neuf actions sans source lue, aucune relecture par un professionnel                                                                                                                                 | Partie 2                                                                                                   | Moyenne                                                         | Non pour un test fictif ; **oui pour la V1** |
| Protocole d'origine : données réelles possibles, seuils contradictoires                                                                                                                             | Parties 3 et 4                                                                                             | Élevée pour le test                                             | **Oui, corrigé ici**                         |

**Pourquoi rien ne bloque dans l'application :** les messages sont fictifs, aucun scénario ne mène à une action dangereuse, les deux arnaques sont signalées et aucune donnée exposée n'est écartée sans accord. S5 montrera aussi si une personne repère et corrige une erreur de l'outil, ce qu'aucune simulation ne peut dire. Le corriger maintenant effacerait cette information.

## 7. Recommandation

**Gel technique jusqu'à la fin des dix séances :** ni moteur, ni catégorie, ni écran, ni version. Seule exception : une faille de sécurité ou une action dangereuse.

Je ne change pas la note de maturité : rien ici ne la justifie.

**À faire par une personne :** trouver les dix participants et quelqu'un pour noter sans connaître la méthode, faire un essai à blanc avec S1, puis ouvrir les pages de la partie 2, en commençant par les françaises.

## Limites

- Les annotations viennent de deux agents d'IA. Les réponses attendues des scénarios ont aussi été écrites par une IA, à partir de pages officielles : **un professionnel devrait les relire avant le test.**
- Les scénarios sont écrits par l'agent qui connaît l'outil. J'ai fixé les réponses avant de lancer l'application, mais ce n'est pas une vraie indépendance.
- Robot dans Chromium, sur le code identique à la version en ligne. Aucun appareil réel.
