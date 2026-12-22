import { taxonomy, type Status } from "./engine";
import type { Selections } from "./lib/case";
import type { Proposal } from "./lib/judge";
import type { Context } from "./risk";
import { category, groupNames, labels, translate } from "./ui";
import "./review.css";
export function Review({
  en,
  findings,
  choices,
  setChoices,
  context,
  setContext,
  first,
  setFirst,
  answer,
  back,
  next,
}: {
  en: boolean;
  findings: Proposal[];
  choices: Selections;
  setChoices: (v: Selections) => void;
  context: Context;
  setContext: (c: Context) => void;
  first: string;
  setFirst: (s: string) => void;
  /** The person has settled this item, one way or the other. */
  answer: (id: string) => void;
  back: () => void;
  next: () => void;
}) {
  const t = translate(en);
  const update = (id: string, v: string) => {
    const updated = { ...choices };
    if (!v) delete updated[id];
    else updated[id] = v as Status;
    setChoices(updated);
    if (findings.some((f) => f.id === id && f.check)) answer(id);
  };
  const waiting = findings.filter((f) => f.check);
  const settled = findings.filter((f) => !f.check && !f.cited);
  const cited = findings.filter((f) => f.cited);
  function control(id: string, title = category(id, en)) {
    return (
      <label className="scope">
        {title}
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
            {waiting.length > 0 && (
              <div className="waiting">
                <h2 role="status">
                  {waiting.length === 1
                    ? t("1 point à confirmer", "1 item to confirm")
                    : t(
                        waiting.length + " points à confirmer",
                        waiting.length + " items to confirm",
                      )}
                </h2>
                <p>
                  {t(
                    "Ici, l’analyse n’est pas assez sûre : lisez la phrase et tranchez. Sans réponse, la donnée n’est jamais considérée comme épargnée.",
                    "The analysis is not sure enough here: read the sentence and decide. Without an answer, the item is never treated as unaffected.",
                  )}
                </p>
                {waiting.map((f) => (
                  <div key={f.id} className="mention" data-check="true">
                    <h3>{category(f.id, en)}</h3>
                    <blockquote>{f.evidence}</blockquote>
                    <p>
                      {t("L’analyse comprend : ", "The analysis reads: ")}
                      <em className="proposal">
                        {labels[f.status][en ? 1 : 0]}
                      </em>
                      .
                    </p>
                    <button
                      onClick={() => update(f.id, f.status)}
                      aria-label={
                        t("Oui, c’est exact : ", "Yes, that is right: ") +
                        category(f.id, en)
                      }
                    >
                      {t("Oui, c’est exact", "Yes, that is right")}
                    </button>
                    {control(
                      f.id,
                      t("Non, corriger : ", "No, change it: ") +
                        category(f.id, en),
                    )}
                  </div>
                ))}
              </div>
            )}
            {settled.length > 0 && (
              <>
                <h2>{t("Mentions retenues", "Items kept")}</h2>
                <p>
                  {t(
                    "L’analyse peut se tromper. Relisez les phrases en cas de doute. Elles ne figurent ni dans le plan ni dans la sauvegarde.",
                    "The analysis can be wrong. Read the sentences if in doubt. They appear neither in the plan nor in saved files.",
                  )}
                </p>
              </>
            )}
            {settled.map((f) => (
              <div key={f.id} className="mention">
                {control(f.id)}
                <details>
                  <summary>
                    {t("Pourquoi ce résultat ?", "Why this match?")}
                  </summary>
                  <small>
                    {f.ruleId} · {labels[f.status][en ? 1 : 0]}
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
        {cited.length > 0 && (
          <details className="family cited">
            <summary>
              {t(
                `Citées seulement dans les conseils (${cited.length})`,
                `Named in the advice only (${cited.length})`,
              )}
            </summary>
            <p>
              {t(
                "La lettre nomme ces données sans dire qu’elles ont fuité, ni qu’elles sont épargnées. Elles ne comptent pas dans le plan. Si vous lisez autre chose, ajoutez-les ci-dessous.",
                "The letter names these items without saying they leaked or were spared. They do not count in the plan. If you read it differently, add them below.",
              )}
            </p>
            {cited.map((f) => (
              <div key={f.id} className="mention">
                <h3>{category(f.id, en)}</h3>
                <blockquote>{f.evidence}</blockquote>
              </div>
            ))}
          </details>
        )}
        {groupNames.map((names, i) => {
          const items = taxonomy.filter(
            (row) =>
              row.group === i &&
              !findings.some((f) => f.id === row.id && !f.cited),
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
