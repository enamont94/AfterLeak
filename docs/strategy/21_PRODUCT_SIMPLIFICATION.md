# 21. Simplification

## Retiré

| Élément                                           | Pourquoi                                                                         |
| ------------------------------------------------- | -------------------------------------------------------------------------------- |
| Tableau de bord, compteurs, onglets, tri, filtres | Aucune décision n'en dépendait ; ils servaient à naviguer dans un plan trop long |
| Jauge et niveau « Élevé, 4 sur 5 »                | Lus comme une note de danger ; aucun geste associé                               |
| Carte données, risques, actions                   | Répétait le plan                                                                 |
| Barre d'avancement, « 0 sur 10 »                  | Décourageait                                                                     |
| Envoi du plan par e-mail                          | Fait sortir un plan sensible ; besoin non démontré                               |
| Question à copier dans une IA                     | Construite, mesurée, sans gain                                                   |

Code de l'application : environ 1 700 lignes retirées pour le tableau de bord et l'envoi, moins les ajouts.

## Mis en retrait

Lecteur de 40 Mo, notes et dossier chiffré, courriers, risques, méthode, date et prénom : tous repliés. Les questions qui ne changent rien au plan sont masquées.

## Le résultat qui devrait décider de la suite

Même moteur, mêmes 30 scénarios scellés. Seule l'entrée change. Deux chiffres : juge Opus / juge Sonnet. Les deux colonnes supposent une personne qui ne se trompe pas.

|                                      | Coller la lettre, réponses justes | Cocher les données |
| ------------------------------------ | --------------------------------: | -----------------: |
| Actions attendues, %                 |                           64 / 66 |        **69 / 71** |
| Actions urgentes, %                  |                           84 / 86 |        **91 / 98** |
| Première action juste, %             |                           57 / 47 |        **60 / 53** |
| Faits inventés, par cas              |                         0,5 / 0,5 |        **0 / 0,1** |
| Phrases fausses ou risquées, par cas |                         0,2 / 0,4 |      **0,1 / 0,2** |
| Clarté, sur 5                        |                         2,8 / 2,5 |      **3,2 / 2,9** |

Un audit séparé de la version 0.8.0 arrive à la même conclusion par une autre voie : « questionnaire en colonne vertébrale, règles en préremplissage ».

**Donc la lecture automatique, plus gros morceau du projet, n'améliore pas le plan.** Elle ne vaut que si elle évite des erreurs de cochage à de vraies personnes. Cela n'a jamais été mesuré.

## Prochaine coupe proposée

À décider après un test avec 10 personnes, pas avant :

1. Une liste à cocher unique comme entrée principale. La lettre collée ne fait que la préremplir.
2. Supprimer le lecteur de 40 Mo : sur un corpus neuf, il gagne 5 points de justesse mais cache un peu plus d'expositions (6,7 % contre 5,8 %).
3. Supprimer la séquence d'ouverture.
4. Sortir la recherche de fuites et la vérification de mot de passe : Have I Been Pwned le fait.

Ces coupes retireraient environ un quart du code (estimation de l'agent 06). Elles ne sont **pas faites** : elles changent la promesse du produit, et le choix vous revient.

## Évaluation de chaque ajout

| Ajout                                       | Valeur   | Risque réduit             | Effort | Entretien | Vie privée                    | Différence avec une IA | Mesurable                                                                     |
| ------------------------------------------- | -------- | ------------------------- | ------ | --------- | ----------------------------- | ---------------------- | ----------------------------------------------------------------------------- |
| Trois actions d'abord                       | Forte    | Mauvais premier geste     | Fait   | Faible    | Aucun                         | Faible                 | Oui                                                                           |
| Prudence sur les appels remontée            | Forte    | Faux conseiller           | Fait   | Faible    | Aucun                         | Aucune                 | Oui : première action juste de 37–43 % à 47–57 %, avec les autres corrections |
| Actions américaines, britanniques, fiscales | Moyenne  | Gestes manquants          | Fait   | **Élevé** | Aucun                         | Aucune                 | Oui                                                                           |
| Raison de chaque action                     | Moyenne  | Conseil suivi à l'aveugle | Fait   | Faible    | Aucun                         | Moyenne                | Avec des personnes                                                            |
| Fiche imprimable                            | Inconnue | Faux conseiller           | Fait   | Faible    | Faible                        | Faible                 | Avec des personnes                                                            |
| Rappels d'agenda                            | Inconnue | Oubli                     | Fait   | Faible    | Agenda partagé : texte neutre | Moyenne                | Avec des personnes                                                            |
