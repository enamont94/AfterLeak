# Corpus frais Agent 18 — conventions (figées avant exécution du moteur)

Corpus 100 % synthétique, générateur original (`generate_frais.py`, graine 20261226),
gabarits et formulations propres à cet agent, distincts du corpus précédent
(dont seuls les statuts de `corpus/CONVENTIONS.md` ont été lus ; aucun texte ni
`generate.py` réutilisé). Annotation automatisée par construction (IA unique,
non aveugle au vocabulaire de la taxonomie, dont les ids ont été lus) :
**pas une validation humaine, pas une validation sur documents réels.**

380 cas (190 FR / 190 EN), 10 familles × 38 : réaliste, ambigu, négations
(dont négation d'exclusion et double négation), partiel/conditionnel,
bruité/OCR, sans fuite, recommandation≠exposition,
historique/rectification/contradiction, multi-incidents, sensible
(mineurs/santé/identité/bancaire/MFA).

Statuts : CONFIRMED / POSSIBLE / EXCLUDED / UNKNOWN / CONTRADICTORY
(= CONFIRMED_EXPOSURE / POSSIBLE_EXPOSURE / EXPLICITLY_EXCLUDED / UNKNOWN /
CONTRADICTORY_INFORMATION). Conventions reprises des statuts du corpus
précédent : recommandation ou simple mention = UNKNOWN ; « aucune preuve »
= UNKNOWN ; « ne pouvons exclure / ne pouvons affirmer que non touché »
= POSSIBLE ; rectification explicite = statut final seul ; contradiction
sans rectification = CONTRADICTORY ; exposé lors d'un incident antérieur
= CONFIRMED même si épargné ensuite ; hash ≠ password ; numéro partiel
= cardpartial (card EXCLUDED seulement si le complet est explicitement nié).
Chaque label porte une preuve textuelle (sous-chaîne du texte, forme OCR
incluse pour la famille bruitée).

Contrôle de doublons avant scellement : Jaccard sur ensembles de tokens
(normalisés sans accents) contre les 565 textes de `corpus/dev.jsonl` +
`sealed.jsonl` (ensembles de tokens seulement, aucun texte relu/réutilisé)
et en interne ; seuil de rejet > 0,8. Résultats dans `dedup-report.json`.
Corpus scellé par sha256 (`SEALED-FRAIS.sha256`) avant toute exécution du
moteur, exécuté ensuite une seule fois (règles seules + lecteur ONNX).
