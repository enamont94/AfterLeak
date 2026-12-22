# AfterLeak · Kit de lancement LinkedIn

**Usage proposé** — annoncer la bêta publique et recueillir des retours sur le parcours. Aucune publication ou prise de contact n’est automatisée.

## Publication principale

« Votre IBAN a été exposé. Vos mots de passe restent protégés. »

Si vous receviez ce message, quelle serait votre première action ?

C’est à cette question que j’ai voulu répondre en créant AfterLeak. L’outil aide à transformer une notification de fuite en un plan d’action que vous pouvez vérifier, corriger et conserver.

Un choix technique a guidé le projet dès le départ. Le texte est analysé dans votre navigateur, sans compte ni envoi à un serveur d’analyse. Le code est ouvert.

L’outil ne peut pas confirmer une fuite à lui seul. Vous gardez la main sur les données retenues. Et si vous choisissez l’e-mail, vous relisez le brouillon avant de l’envoyer depuis votre messagerie.

La bêta est accessible en français et en anglais. Essayez le scénario bancaire fictif. Une fois sur la page du résultat, quelle action vous paraît la plus urgente ? Qu’est-ce qui manque pour la réaliser ?

Merci de ne partager aucune donnée personnelle ni notification réelle dans les commentaires.

[Essayer AfterLeak](https://afterleak.vercel.app/) · [Voir le code](https://github.com/enamont94/AfterLeak)

#Cybersécurité #OpenSource #ProtectionDesDonnées

## Variante pour un public technique

J’ai construit AfterLeak autour d’une contrainte simple. Comment aider quelqu’un à comprendre une fuite sans lui demander d’envoyer sa notification à un autre service ?

Le navigateur exécute les règles de détection. La personne revoit les suggestions, puis le plan est généré localement. Les exports restent sous son contrôle. Le défi est de rendre les ambiguïtés visibles quand une notification mélange ce qui est exposé, exclu ou encore incertain.

Je cherche des contre-exemples fictifs en français et en anglais, notamment des formulations qui changent de sens avec un seul mot. Ajoutez le résultat attendu dans une [issue GitHub](https://github.com/enamont94/AfterLeak/issues/new/choose). Aucun extrait de message réel, même partiellement masqué.

[Tester la bêta](https://afterleak.vercel.app/) · [Examiner le dépôt](https://github.com/enamont94/AfterLeak)

## Démonstration vidéo de 30 secondes

| Temps | Écran | Voix |
| --- | --- | --- |
| 0–4 s | Notification inventée, texte seul | « Une fuite de données. Votre IBAN est concerné. Que faire maintenant ? » |
| 4–10 s | Choisir le scénario Banque | « Avec AfterLeak, vous pouvez commencer par un exemple, sans saisir vos coordonnées. » |
| 10–16 s | Examiner la sélection | « Le navigateur repère les catégories mentionnées. Vous vérifiez ce qui vous concerne. » |
| 16–24 s | Montrer le plan et cocher une action | « Vous obtenez un plan à suivre, avec des actions à traiter en priorité. » |
| 24–30 s | Aperçu avant impression, adresse du site | « Gardez une copie en PDF. Essayez la bêta et dites-moi quelle étape mérite d’être clarifiée. » |

**Texte alternatif proposé** — Écran noir et blanc d’AfterLeak montrant un scénario bancaire fictif, les catégories de données à vérifier puis une liste d’actions.

## Vérification éditoriale

1. Rejouer le parcours sur le site en production et relever le commit. Masquer les favoris, notifications, identifiants et suggestions de saisie automatique. Utiliser uniquement des données fictives.
2. Tester les deux liens et l’aperçu de partage. Ajouter les sous-titres et le texte alternatif. Distinguer une priorité proposée d’une probabilité de fraude.
3. Ne pas annoncer de note de maturité, d’exactitude universelle, d’envoi automatique, de certification ou de restitution de données dérobées.
4. Après le lancement, regrouper les retours anonymisés par étape et gravité. Ne pas utiliser les réactions LinkedIn comme preuve de [validation indépendante](USER_VALIDATION.md).
