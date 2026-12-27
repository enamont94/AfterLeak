# 24. Vidéo de 60 secondes et objections

Aucune vidéo n'a été tournée, aucun public testé. Avis de l'agent 18.

## Ce qu'on comprend

| Moment | Version 0.9                               | Version finale, avec le scénario ci-dessous              |
| ------ | ----------------------------------------- | -------------------------------------------------------- |
| 10 s   | « Encore un vérificateur de fuites »      | Problème clair ; lettre analysée réseau coupé            |
| 30 s   | « Il ne sait pas lire une phrase simple » | Chaque donnée a sa phrase, une question par doute        |
| 60 s   | « Une liste trop longue »                 | Trois actions, une raison, une source, des limites dites |

## Scénario

| Secondes | Image                                                          | Voix                                                                                                                |
| -------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 0–7      | Lettre fictive de la « Banque Solenne »                        | « Votre banque signale une fuite. Que faites-vous en premier ? »                                                    |
| 7–15     | Site chargé, mode avion, lettre collée                         | « J'ai coupé le réseau. La lecture se fait ici. »                                                                   |
| 15–28    | Données et phrase du mot de passe ; clic « Elle est épargnée » | « Il montre la phrase et me laisse trancher. »                                                                      |
| 28–42    | Trois premières actions, raison et source ouvertes             | « Trois gestes, avec leur raison et leur source. »                                                                  |
| 42–50    | « Je raccroche. Je rappelle moi-même le numéro officiel. »     | « Et la phrase à dire si quelqu'un appelle. »                                                                       |
| 50–60    | Bêta, limites, adresse                                         | « Une IA lit mieux cette lettre. Ici, vous n'avez pas à la lui donner. Je cherche des testeurs et des relecteurs. » |

**Publiez pour trouver des testeurs, pas des victimes.** Et seulement une fois cette version en ligne : la production montre encore l'ancienne.

## Dix objections

**« ChatGPT fait déjà ça. »**
ChatGPT n'a pas été testé. Claude, si : il fait mieux. Sur 30 cas scellés, il donne 94 % des actions attendues, AfterLeak 64 à 66 %. La différence est ailleurs : la lettre ne quitte pas l'appareil, et chaque action montre une source ou dit qu'elle n'en a pas.

**« J'ai pu reproduire ton produit en cinq minutes. »**
Pour l'écran, c'est plausible. Le projet ajoute des tests scellés, 945 textes d'un audit séparé rejoués, et la liste publique de ses échecs. Le code est libre : reprenez-le.

**« Pourquoi devrais-je coller mes données ici ? »**
Vous n'y êtes pas obligé : cochez seulement les types de données, ou essayez un exemple fictif. Pour vérifier, chargez la page, coupez le réseau, puis collez. L'hébergeur voit votre visite, pas votre texte.

**« Ce n'est qu'une succession de conditions. »**
Pour le plan, oui, et c'est voulu : mêmes réponses, même plan, et chaque règle se lit. La lecture ajoute une petite table apprise. Le prix : elle comprend moins bien qu'une IA.

**« Pourquoi ne pas utiliser Cybermalveillance.gouv.fr ? »**
Utilisez-le, surtout en cas de fraude : le 17Cyber a des humains. AfterLeak y renvoie. Il adapte seulement la liste à vos données. Dans nos tests, il couvre 64 à 66 % des actions attendues ; une page officielle générale, 29 à 33 %. Cette page était celle de la CNIL ou du NCSC, pas celle de Cybermalveillance.

**« Pourquoi faire confiance à ton scoring ? »**
Il n'y en a plus. Le niveau a été retiré : il ne reposait sur aucune probabilité et ne menait à aucun geste.

**« Quel est ton taux d'erreur sur de vrais documents ? »**
Sur 18 vraies lettres américaines, version 0.9 : 65 % de données bien lues avec le bon statut, et 36 % des réponses données sans question diffèrent de l'attendu. Étiquettes posées par des IA. Aucune lettre personnelle française testée. Sur 380 textes fictifs neufs, 5,8 % des données exposées ne sont jamais montrées. Relisez votre lettre.

**« Qui a validé tes recommandations ? »**
Aucun professionnel. Des agents d'IA les ont comparées à des pages officielles : 31 actions sur 53 sont couvertes en entier, 13 en partie, 9 n'ont pas de source directe et le disent.

**« Quelle est ta véritable innovation ? »**
Aucune technique nouvelle. L'originalité est une combinaison : lire l'avis sur l'appareil, montrer la phrase, ne pas conclure « épargné » tout seul, et publier ses erreurs. Nous n'avons trouvé aucun outil identique, dans une recherche limitée.

**« En quoi ton produit protège-t-il réellement une victime ? »**
Ce n'est pas démontré. Il rappelle des gestes utiles, dont le refus des appels qui citent vos données. Personne n'a mesuré si les gens les font. C'est le prochain test.

## À ne pas dire

« Découvrez si vos données sont exposées », « validé », « fiable », « recommandé par », « rien ne sort jamais », « mieux que ChatGPT », « services officiels » pour Have I Been Pwned, et toute note auto-attribuée.
