import { taxonomy, type Finding, type Status } from "./engine";
import { rules } from "./rules";
import "./review.css";
export type Selections = Record<string, Status>;
export type Context = { fraud: boolean; reuse: boolean; secured: boolean };
export const initialContext: Context = {
  fraud: false,
  reuse: false,
  secured: false,
};
export const labels: Record<Status, [string, string]> = {
  CONFIRMED_EXPOSURE: ["Exposition déclarée", "Reported exposure"],
  POSSIBLE_EXPOSURE: ["Exposition possible", "Possible exposure"],
  EXPLICITLY_EXCLUDED: ["Donnée écartée", "Excluded"],
  UNKNOWN: ["À préciser", "Unknown"],
  CONTRADICTORY_INFORMATION: ["Contradiction", "Conflicting statements"],
};
export function category(id: string, en: boolean) {
  const item = taxonomy.find((r) => r.id === id);
  return item ? (en ? item.en : item.fr) : id;
}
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
  const t = (fr: string, eng: string) => (en ? eng : fr);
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
          "Ces statuts décrivent les indications du message. Seul l’organisme concerné peut confirmer ce qui s’est passé.",
          "These labels describe the notice. Check with the organization to confirm what happened.",
        )}
      </p>
      <section className="review">
        {findings.length > 0 ? (
          <>
            <h2>{t("Mentions repérées", "Detected mentions")}</h2>
            <p>
              {t(
                "Corrigez chaque statut si nécessaire. Les extraits restent ici et sont exclus du rapport.",
                "Correct any label as needed. Excerpts stay here and are excluded from reports.",
              )}
            </p>
            {findings.map((f) => (
              <div key={f.id} className="mention">
                {control(f.id)}
                <details>
                  <summary>
                    {t("Pourquoi ce résultat ?", "Why this match?")}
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
                  <p>{en ? f.reasonEn : f.reason}</p>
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
        {rules.map((r, i) => {
          const items = taxonomy.filter(
            (row) => row.group === i && !findings.some((f) => f.id === row.id),
          );
          if (!items.length) return null;
          const selected = items.filter((row) => choices[row.id]).length;
          return (
            <details key={i} className="family">
              <summary>
                {i === 6
                  ? t(
                      "Coordonnées, numérique et travail",
                      "Contact, digital and work",
                    )
                  : i === 3
                    ? t("Identité et documents", "Identity and documents")
                    : i === 0
                      ? t("Banque et revenus", "Banking and income")
                      : r[en ? 2 : 1]}{" "}
                {selected ? " · " + selected : ""}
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
              "Les mentions à préciser ou contradictoires ne déclenchent pas de mesures ciblées. Si une exposition vous paraît plausible, choisissez « Exposition possible » et demandez confirmation à l’organisme.",
              "Unknown or contradictory items do not trigger specific actions. If exposure seems plausible, select Possible exposure and check with the organization.",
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
            {count || context.fraud
              ? t("Créer mon plan", "Create my plan")
              : t("Voir le plan général", "See general plan")}{" "}
            →
          </button>
        </div>
      </section>
    </>
  );
}
