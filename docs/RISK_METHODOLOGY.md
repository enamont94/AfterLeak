# Priorisation locale · version 2.0.0

[Implémentation](../risk.ts) · [Tests](../risk.test.mjs) · [Références](RECOMMENDATION_SOURCES.md)

AfterLeak aide à ordonner les précautions après une notification. Il ne consulte aucun fichier de personnes compromises et ne mesure aucune probabilité. La grille est une convention éditoriale propre au projet. Elle ne constitue ni une évaluation réglementaire, ni un diagnostic certifié.

## De la sélection à la décision

Le moteur reçoit uniquement des identifiants de catégories retenues ou possibles, le choix de langue et trois réponses. Les données exclues ou non résolues doivent rester en dehors de ces entrées. Une sélection ne prouve pas une fuite. Le texte brut et le prénom ne participent pas au calcul.

Le niveau affiché correspond à la priorité la plus haute parmi les scénarios applicables. Il n'y a pas d'addition de points. Des indices de même nature ne s'accumulent pas.

| Niveau | Situation de référence | Motif |
| --- | --- | --- |
| Information | Périmètre inconnu, sans anomalie déclarée | Demander une clarification avant d'interpréter le message |
| Vigilance | Nom, coordonnées ou identifiant seuls | Messages trompeurs personnalisés |
| Modéré | IBAN, adresse, informations privées ou professionnelles | Examen des opérations ou de la diffusion |
| Élevé | Carte, pièce officielle, santé, mot de passe non remplacé | Conséquences sensibles ou informations difficiles à remplacer |
| Prioritaire | Anomalie déclarée, session ou jeton, secret réutilisé ou couple adresse électronique et secret non remplacé | Intervenir rapidement sur les accès et les opérations |

Pour une catégorie possible, la priorité du scénario descend d'un niveau, sans passer sous Vigilance. Les mesures de protection restent proposées. Pour une combinaison, chaque côté doit contenir au moins une catégorie retenue pour que la combinaison soit tenue pour établie dans la sélection. Sinon le risque porte la mention « À vérifier ». En cas de doublon, la catégorie retenue prévaut.

## Combinaisons

| Cas | Scénario | Priorité de référence |
| --- | --- | --- |
| Adresse électronique et secret | Connexion si les deux correspondent au même compte | Prioritaire |
| Téléphone et IBAN | Faux conseiller connaissant le compte | Élevé |
| Téléphone et autre donnée bancaire | Usurpation de la banque | Élevé |
| Téléphone et identité, document ou donnée bancaire | Détournement de ligne | Élevé |
| Identité et justificatif de domicile | Dossier frauduleux | Élevé |
| Identité et document officiel | Réemploi de justificatifs | Élevé |
| Adresse et date de naissance | Usurpation d’identité | Élevé |
| Santé et identité | Atteinte à la confidentialité médicale | Élevé |

## Contexte et limites

- Une activité suspecte déclarée déclenche une démarche prioritaire même si la notification ne précise rien.
- Un mot de passe déjà remplacé retire l'action correspondante et ramène à Modéré le risque résiduel associé à ce secret. Le contrôle des sessions reste conseillé. La réutilisation déclarée conserve sa propre priorité sur les autres comptes.
- Une empreinte de mot de passe suit par précaution la règle des secrets. Le moteur ne connaît ni la robustesse de son stockage ni son exploitabilité.
- Une date d'expiration sans contexte peut concerner un autre document que la carte. Vérifier la catégorie avant validation.
- Les fenêtres « sous 24 h », « sous 7 jours » et « sous 30 jours » sont des repères de suivi proposés par AfterLeak. Ne pas attendre ces échéances pour signaler une anomalie. Un horizon sans action est omis.
- Les actions sont uniques par identifiant stable. Une case cochée suit le travail accompli. Elle ne modifie pas le risque ni la réalité de l'incident.
- Le français et l'anglais utilisent les mêmes règles et le même ordre de priorité. Les démarches administratives ciblent la France.

Exécuter `node --test risk.test.mjs` depuis la racine pour vérifier les priorités, le contexte, la déduplication et la parité des langues.
