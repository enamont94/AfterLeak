import { taxonomy, type Finding, type Status } from "./engine";
import type { Selections } from "./lib/case";
import type { Context } from "./risk";
import { category, groupNames, labels, translate } from "./ui";
import "./review.css";
const level = (f: Finding) =>
  f.status === "EXPLICITLY_EXCLUDED"
    ? 0
    : ["low", "medium", "high"].indexOf(f.confidence);
export function Review({
  en,
  findings,
  choices,
  setChoices,
  context,
  setContext,
  first,
  setFirst,
  back,
  next,
}: {
  en: boolean;
  findings: Finding[];
  choices: Selections;
  setChoices: (v: Selections) => void;
  context: Context;
  setContext: (c: Context) => void;
  first: string;
  setFirst: (s: string) => void;
  back: () => void;
  next: () => void;
}) {
  const t = translate(en);
  const update = (id: string, v: string) => {
    const updated = { ...choices };
    if (!v) delete updated[id];
    else updated[id] = v as Status;
    setChoices(updated);
  };
  function control(id: string) {
    return (
      <label className="scope">
        {category(id, en)}
        <select
          value={choices[id] ?? ""}
          onChange={(event) => update(id, event.target.value)}
        >
          <option value="">{t("Non sélectionnée", "Not selected")}</option>
          {Object.entries(labels).map(([v, pair]) => (
            <option key={v} value={v}>
              {pair[en ? 1 : 0]}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const count = Object.keys(choices).length;
  return (
    <>
      <h1 tabIndex={-1}>{t("Vérifiez les données", "Review the data")}</h1>
      <p>
        {t(
          "Ces statuts reprennent ce que dit la source. AfterLeak ne vérifie pas si c’est vrai. Corrigez toute erreur.",
          "These labels repeat what the source says. AfterLeak does not check whether it is true. Correct any mistake.",
        )}
      </p>
      <section className="review">
        {findings.length > 0 ? (
          <>
            <h2>{t("Mentions repérées", "Detected mentions")}</h2>
            <p>
              {t(
                "L’analyse se trompe : sur nos derniers tests, environ un statut sur cinq était inexact. Relisez les phrases affichées, surtout pour les données écartées. Ces extraits ne figurent ni dans le plan ni dans la sauvegarde.",
                "The analysis makes mistakes: in our latest tests, about one label in five was wrong. Read the sentences shown, especially for excluded items. These excerpts appear neither in the plan nor in saved files.",
              )}
            </p>
            {[...findings]
              // What needs a human eye comes first.
              .sort((a, b) => level(a) - level(b))
              .map((f) => (
                <div
                  key={f.id}
                  className="mention"
                  data-confidence={f.confidence}
                >
                  {control(f.id)}
                  <details
                    // An exposed item wrongly cleared is the costliest error:
                    // show the sentence instead of asking for a click.
                    open={
                      f.status === "EXPLICITLY_EXCLUDED" ||
                      f.confidence === "low"
                    }
                  >
                    <summary>
                      {t("Pourquoi ce résultat ?", "Why this match?")}
                      {(f.confidence === "low" ||
                        f.status === "EXPLICITLY_EXCLUDED") && (
                        <span className="flag">
                          {t("à vérifier", "check this")}
                        </span>
                      )}
                    </summary>
                    <small>
                      {f.ruleId} · {labels[f.status][en ? 1 : 0]} ·{" "}
                      {t("Confiance", "Confidence")}{" "}
                      {en
                        ? f.confidence
                        : (
                            {
                              low: "faible",
                              medium: "moyenne",
                              high: "élevée",
                            } as const
                          )[f.confidence]}
                    </small>
                    <p>
                      {en ? f.reasonEn : f.reason}
                      {f.date &&
                        t(" Date citée : ", " Date mentioned: ") + f.date}
                    </p>
                    <blockquote>{f.evidence}</blockquote>
                  </details>
                </div>
              ))}
          </>
        ) : (
          <p>
            {t(
              "Aucune suggestion automatique. Sélectionnez les données connues ou continuez sans sélection pour un plan général.",
              "No automatic suggestions. Select what you know or continue without selecting anything for a general plan.",
            )}
          </p>
        )}
        <h2>{t("Autres données", "Other data")}</h2>
        {groupNames.map((names, i) => {
          const items = taxonomy.filter(
            (row) => row.group === i && !findings.some((f) => f.id === row.id),
          );
          if (!items.length) return null;
          const selected = items.filter((row) => choices[row.id]).length;
          return (
            <details key={i} className="family">
              <summary>
                {names[en ? 1 : 0]} {selected ? " · " + selected : ""}
              </summary>
              {items.map((item) => (
                <div key={item.id}>{control(item.id)}</div>
              ))}
            </details>
          );
        })}
        {Object.values(choices).some(
          (x) => x === "UNKNOWN" || x === "CONTRADICTORY_INFORMATION",
        ) && (
          <p role="status" className="clarify">
            {t(
              "Les mentions contradictoires sont traitées comme des expositions possibles. Les mentions à préciser ne déclenchent pas de mesure ciblée : le plan vous propose d’interroger l’organisme.",
              "Contradictory items are treated as possible exposure. Unknown items trigger no specific action: the plan suggests asking the organization.",
            )}
          </p>
        )}
        <h2>{t("Votre situation", "Your situation")}</h2>
        <p>
          {t(
            "Cochez uniquement ce qui s’applique à vous. Ces réponses sont facultatives.",
            "Only check what applies. These answers are optional.",
          )}
        </p>
        {(
          [
            [
              "fraud",
              t(
                "Je constate une opération ou une activité suspecte.",
                "I noticed a suspicious transaction or activity.",
              ),
            ],
            [
              "phished",
              t(
                "J’ai cliqué, répondu ou donné des informations à un message suspect.",
                "I clicked, replied or gave details to a suspicious message.",
              ),
            ],
            [
              "reuse",
              t(
                "J’ai réutilisé le mot de passe concerné ailleurs.",
                "I reused the affected password elsewhere.",
              ),
            ],
            [
              "secured",
              t(
                "J’ai déjà changé le mot de passe du compte concerné.",
                "I already changed the affected account password.",
              ),
            ],
          ] as const
        ).map(([key, title]) => (
          <label key={key} className="item">
            <input
              type="checkbox"
              checked={context[key]}
              onChange={(e) =>
                setContext({ ...context, [key]: e.target.checked })
              }
            />
            {title}
          </label>
        ))}
        <label className="personal">
          {t(
            "Prénom ou pseudo (facultatif)",
            "First name or nickname (optional)",
          )}
          <input
            className="field"
            placeholder="Camille"
            autoComplete="off"
            maxLength={32}
            type="text"
            value={first}
            onChange={(e) => setFirst(e.target.value)}
          />
        </label>
        <small>
          {t(
            "Visible sur le plan et le PDF. Exclu du brouillon par défaut.",
            "Shown on the plan and PDF. Omitted from the draft by default.",
          )}
        </small>
        <div className="row actions">
          <button onClick={back}>{t("Retour", "Back")}</button>
          <button className="primary" onClick={next}>
            {count || context.fraud || context.phished
              ? t("Créer mon plan", "Create my plan")
              : t("Voir le plan général", "See general plan")}{" "}
            →
          </button>
        </div>
      </section>
    </>
  );
}
