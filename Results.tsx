import { taxonomy } from "./engine";
import { assess } from "./risk";
import { Delivery } from "./Delivery";
import "./results.css";

type Props = {
  en: boolean;
  name: string;
  confirmed: string[];
  possible: string[];
  excluded: string[];
  uncertain: string[];
  context: { fraud: boolean; reuse: boolean; secured: boolean };
  done: string[];
  setDone: (v: string[]) => void;
  back: () => void;
};

export function Results({
  en,
  name,
  confirmed,
  possible,
  excluded,
  uncertain,
  context,
  done,
  setDone,
  back,
}: Props) {
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const { level, risks, actions } = assess(en, confirmed, possible, context);
  const stages = Array.from(new Set(actions.map((x) => x.priority)));
  const complete = actions.filter((x) => done.includes(x.id)).length;
  const todo = actions.filter((x) => !done.includes(x.id));
  const date = new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", {
    dateStyle: "long",
  }).format(new Date());
  const groups = [
    { label: t("Retenues", "Selected"), ids: confirmed },
    { label: t("Possibles", "Possible"), ids: possible },
    { label: t("Exclues", "Excluded"), ids: excluded },
    { label: t("À clarifier", "Unresolved"), ids: uncertain },
  ];
  const labels = (ids: string[]) =>
    taxonomy
      .filter((x) => ids.includes(x.id))
      .map((x) => (en ? x.en : x.fr))
      .join(" · ");
  const shortSummary = t(
    "Ces priorités reposent sur vos réponses. Seul l’organisme concerné peut préciser la portée de l’incident.",
    "These priorities reflect your answers. Check the scope of the incident with the organization involved.",
  );
  const method = t(
    "L’ordre des actions tient compte des catégories retenues, des incertitudes et du contexte déclaré. Les mots-clés peuvent être mal interprétés. Ce plan ne confirme aucune fuite et ne mesure pas sa probabilité.",
    "The order of actions reflects your selection, uncertainty and circumstances. Keywords can be misinterpreted. This plan cannot confirm a breach or estimate its probability.",
  );
  return (
    <div className="results" id="plan-top">
      <div className="report-summary">
        <div className="report-date">{date}</div>
        <h1 tabIndex={-1}>
          {name
            ? t("Plan pour " + name, name + "’s action plan")
            : t("Votre plan d’action", "Your action plan")}
        </h1>
        <p>{shortSummary}</p>
        <div className="report-stats">
          <div>
            <small>{t("Niveau de vigilance", "Vigilance level")}</small>
            <div className="report-value">{level}</div>
          </div>
          <div>
            <small>{t("Actions réalisées", "Actions completed")}</small>
            <div className="report-value" aria-live="polite">
              {complete} / {actions.length}
            </div>
            <progress
              aria-label={t("Actions réalisées", "Actions completed")}
              max={Math.max(1, actions.length)}
              value={complete}
            />
          </div>
        </div>
        <p className="report-caption">
          {t(
            "Cocher une action met à jour votre suivi. Le risque réel peut évoluer indépendamment.",
            "Checking an action updates progress. Actual risk may change independently.",
          )}
        </p>
        <div className="next-action" aria-live="polite">
          {todo.length ? (
            <>
              <small>
                {t("Prochaine action", "Next action")} · {todo[0].priority}
              </small>
              <h2>{todo[0].title}</h2>
              <p>{todo[0].action}</p>
              <a href="#timeline">
                {t("Voir la liste complète", "See all actions")} ↓
              </a>
            </>
          ) : (
            <h2>
              {t("Toutes les actions sont cochées", "All actions checked")}
            </h2>
          )}
        </div>
        <div className="print-only">
          {todo.length > 1 && (
            <>
              <h2>{t("Priorités suivantes", "Next priorities")}</h2>
              <ol>
                {todo.slice(1, 4).map((x) => (
                  <li key={x.id}>
                    {x.priority} · {x.title}
                  </li>
                ))}
              </ol>
            </>
          )}
          <p>
            {t(
              "Document personnel. Conservez ce plan en lieu sûr. Les pages suivantes récapitulent votre sélection et les étapes à suivre.",
              "Personal document. Keep it safe. The next pages explain your selections and the steps to take.",
            )}
          </p>
        </div>
      </div>
      <Delivery
        en={en}
        name={name}
        rows={actions.map((x, id) => ({
          id,
          priority: x.priority,
          title: x.title,
          action: x.action,
          checked: done.includes(x.id),
        }))}
      />
      <div className="exposure">
        <h2>{t("Données examinées", "Data reviewed")}</h2>
        <dl>
          {groups.map(({ label, ids }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{labels(ids) || t("Aucune", "None")}</dd>
            </div>
          ))}
        </dl>
        {(possible.length > 0 || uncertain.length > 0) && (
          <p>
            {t(
              "Demandez à l’organisme de préciser les données encore incertaines, puis actualisez votre sélection.",
              "Ask the organization to clarify uncertain items, then update your selection.",
            )}
          </p>
        )}
        <button type="button" onClick={back}>
          {t("Modifier mes réponses", "Edit answers")}
        </button>
        <h2>{t("Risques à surveiller", "Risks to watch")}</h2>
        {risks.length ? (
          <ul>
            {risks.map((risk, i) => (
              <li key={i}>{risk}</li>
            ))}
          </ul>
        ) : (
          <p>
            {t(
              "Vérifiez d’abord quelles données ont été touchées.",
              "First check which data was affected.",
            )}
          </p>
        )}
        <p className="report-caption">{method}</p>
      </div>
      <div id="timeline">
        <h2>{t("Votre calendrier d’actions", "Your action timeline")}</h2>
        <p>
          {t(
            "Ces délais sont des repères. Sauvegardez votre plan avant de quitter la page.",
            "These time frames are guidelines. Save your plan before leaving the page.",
          )}
        </p>
        {stages.map((stage) => (
          <div className="stage" key={stage}>
            <h3>{stage}</h3>
            {actions
              .filter((x) => x.priority === stage)
              .map((x) => {
                const checked = done.includes(x.id);
                return (
                  <article className="task-card" key={x.id}>
                    <label className="task">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setDone(
                            checked
                              ? done.filter((id) => id !== x.id)
                              : [...done, x.id],
                          )
                        }
                      />
                      <span className="print-only">
                        {checked
                          ? t("[Fait]", "[Done]")
                          : t("[À faire]", "[Open]")}
                      </span>
                      {x.title}
                    </label>
                    <div className="task-text">
                      <p>{x.action}</p>
                      <p className="task-reason">{x.reason}</p>
                      <p className="task-check">
                        {t("À vérifier", "Check")} · {x.verify}
                      </p>
                      <small>
                        {x.category} ·{" "}
                        <a href={x.source} target="_blank" rel="noreferrer">
                          {new URL(x.source).hostname.replace(/^www\./, "")}
                        </a>{" "}
                        · {x.checkedOn}
                      </small>
                    </div>
                  </article>
                );
              })}
          </div>
        ))}
      </div>
      <div className="report-end">
        <button type="button" onClick={() => window.print()}>
          {t("Imprimer / PDF", "Print / PDF")}
        </button>
        <a href="#plan-top">{t("Haut du plan", "Back to summary")} ↑</a>
      </div>
    </div>
  );
}
