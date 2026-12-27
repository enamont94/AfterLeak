# Comparatif de remplacement

Données et scripts de [l'audit 16](../../docs/strategy/16_AI_REPLACEMENT_AUDIT.md). Tout est fictif. Tout a été produit et noté par des IA : aucune validation humaine.

| Élément | Contenu |
| --- | --- |
| `scenarios-main.jsonl` | 60 scénarios ouverts, utilisés pour corriger |
| `scenarios-sealed.jsonl` | 30 scénarios scellés ; ouverts une fois, ne plus s'en servir comme test neuf |
| `answers/` | Réponses brutes. `A` : 0.9 gelée. `B` : après deux cycles. `C` : finale. `handoff` : idée abandonnée |
| `grades/` | Notes brutes de chaque juge |
| `agents/` | Rapports des 22 agents, tels que rendus. L'agent 15 est une victime **simulée** |
| `al2.mjs`, `llm.py`, `judge.py`, `score.py` | Rendu d'AfterLeak, appels aux IA, jugement, calcul |

Suffixes d'AfterLeak : `answers`, réponses toutes justes ; `none`, aucune réponse ; `questionnaire`, données cochées à la main.

Refaire un tableau : `python3 score.py scenarios-sealed.jsonl grades/final-sealed-opus.jsonl`

Les réponses et les notes des IA changent d'un essai à l'autre. Les liens cités dans `agents/` n'ont pas tous pu être ouverts : chaque rapport le précise.
