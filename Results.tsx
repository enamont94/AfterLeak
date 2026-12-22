import { taxonomy } from "./engine";
import { assess, type Context } from "./risk";
import { Delivery } from "./Delivery";
import { CaseFile } from "./CaseFile";
import { Letters } from "./Letters";
import { advisories } from "./providers";
import type { Case } from "./lib/case";
import { translate } from "./ui";
import "./results.css";

type Props = {
  en: boolean;
  name: string;
  confirmed: string[];
  possible: string[];
  excluded: string[];
  uncertain: string[];
  context: Context;
  file: Case;
  setFile: (c: Case) => void;
  toggle: (id: string, title: string) => void;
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
  file,
  setFile,
  toggle,
  back,
}: Props) {
  const t = translate(en);
  const { done, origin } = file;
  const { level, risks, actions } = assess(en, confirmed, possible, context);
  const stages = [...new Set(actions.map((x) => x.priority))];
  const complete = actions.filter((x) => done.includes(x.id)).length;
  const todo = actions.filter((x) => !done.includes(x.id));
  const titles = new Map(actions.map((a) => [a.id, a.title]));
  const date = new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", {
    dateStyle: "long",
  }).format(new Date());
  const groups = [
    { label: t("Déclarées", "Reported"), ids: confirmed },
    { label: t("Possibles", "Possible"), ids: possible },
    { label: t("Écartées", "Excluded"), ids: excluded },
    { label: t("À clarifier", "Unresolved"), ids: uncertain },
  ];
  const names = (ids: string[]) =>
    taxonomy
      .filter((x) => ids.includes(x.id))
      .map((x) => (en ? x.en : x.fr))
      .join(" · ");
  return (
    <div className="results" id="plan-top">
      <div className="report-summary">
        <div className="report-date">
          {date}
          {origin && " · " + origin}
        </div>
        <h1 tabIndex={-1}>
          {name
            ? t("Plan pour " + name, name + "’s action plan")
            : t("Votre plan d’action", "Your action plan")}
        </h1>
        <p>
          {t(
            "Ce plan suit vos réponses. Il ne confirme pas la fuite et ne mesure pas sa probabilité.",
            "This plan follows your answers. It does not confirm the breach or estimate its probability.",
          )}
        </p>
        <div className="next-action" aria-live="polite">
          {todo.length ? (
            <>
              <small>
                {t("À faire en premier", "Do this first")} · {todo[0].priority}
              </small>
              <h2>{todo[0].title}</h2>
              <ul>
                {todo[0].steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <a href="#timeline">
                {t("Voir toutes les actions", "See all actions")} ↓
              </a>
            </>
          ) : (
            <h2>
              {t("Toutes les actions sont cochées", "All actions checked")}
            </h2>
          )}
        </div>
        <div className="report-stats">
          <div>
            <small>{t("Niveau de priorité", "Priority level")}</small>
            <div className="report-value">{level}</div>
          </div>
          <div>
            <small>{t("Actions faites", "Actions done")}</small>
            <div className="report-value" aria-live="polite">
              {complete} / {actions.length}
            </div>
            <progress
              aria-label={t("Actions faites", "Actions done")}
              max={Math.max(1, actions.length)}
              value={complete}
            />
          </div>
        </div>
        <p className="report-caption">
          {t(
            "Cocher une action suit vos démarches. Cela ne garantit pas que le risque a baissé.",
            "Checking an action tracks your steps. It does not guarantee a lower risk.",
          )}
        </p>
      </div>
      <Delivery
        en={en}
        name={name}
        rows={actions.map((x) => ({
          priority: x.priority,
          title: x.title,
          action: x.action,
          checked: done.includes(x.id),
        }))}
      />
      <div id="timeline">
        <h2>{t("Vos actions", "Your actions")}</h2>
        {stages.map((stage) => (
          <div className="stage" key={stage}>
            <h3>{stage}</h3>
            {actions
              .filter((x) => x.priority === stage)
              .map((x) => {
                const checked = done.includes(x.id);
                return (
                  <article className="task-card" key={x.id} data-action={x.id}>
                    <label className="task">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(x.id, x.title)}
                      />
                      <span className="print-only">
                        {checked
                          ? t("[Fait]", "[Done]")
                          : t("[À faire]", "[Open]")}
                      </span>
                      {x.title}
                    </label>
                    <div className="task-text">
                      <ul>
                        {x.steps.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                      {x.letter && (
                        <a href="#letters" className="screen-only">
                          {t(
                            "Utiliser un modèle de courrier",
                            "Use a letter template",
                          )}
                        </a>
                      )}
                      <details>
                        <summary>
                          {t(
                            "Pourquoi, limites et source",
                            "Why, limits and source",
                          )}
                        </summary>
                        <p>{x.reason}</p>
                        <p>
                          {t("C’est fait quand : ", "Done when: ")}
                          {x.verify}
                        </p>
                        <p>
                          {t("Limite : ", "Limit: ")}
                          {x.limits}
                        </p>
                        <small>
                          {x.jurisdiction} ·{" "}
                          <a href={x.source} target="_blank" rel="noreferrer">
                            {new URL(x.source).hostname.replace(/^www\./, "")}
                          </a>{" "}
                          · {t("consulté le", "checked on")} {x.checkedOn}
                        </small>
                      </details>
                    </div>
                  </article>
                );
              })}
          </div>
        ))}
      </div>
      <div className="exposure">
        <h2>{t("Ce que vous risquez", "What you are up against")}</h2>
        {risks.length ? (
          risks.map((risk, i) => (
            <details key={risk.id} className="risk" open={i < 2}>
              <summary>
                {risk.title}
                <span className="flag" data-rank={risk.rank}>
                  {risk.level}
                </span>
              </summary>
              <p>{risk.why}</p>
              <dl>
                {risk.triggers.length > 0 && (
                  <div>
                    <dt>{t("À cause de", "Because of")}</dt>
                    <dd>
                      {risk.triggers.join(", ")}
                      {risk.uncertain &&
                        t(
                          " (exposition en partie incertaine)",
                          " (exposure partly uncertain)",
                        )}
                    </dd>
                  </div>
                )}
                {risk.aggravators.length > 0 && (
                  <div>
                    <dt>{t("Aggravé par", "Made worse by")}</dt>
                    <dd>{risk.aggravators.join(" ")}</dd>
                  </div>
                )}
                {risk.unknowns.length > 0 && (
                  <div>
                    <dt>{t("On ignore", "Unknown")}</dt>
                    <dd>{risk.unknowns.join(" ")}</dd>
                  </div>
                )}
                {risk.actions.length > 0 && (
                  <div>
                    <dt>{t("Pour le réduire", "To reduce it")}</dt>
                    <dd>
                      {risk.actions.map((id) => titles.get(id)).join(" · ")}
                    </dd>
                  </div>
                )}
              </dl>
            </details>
          ))
        ) : (
          <p>
            {t(
              "Vérifiez d’abord quelles données ont été touchées.",
              "First check which data was affected.",
            )}
          </p>
        )}
        <h2>{t("Données examinées", "Data reviewed")}</h2>
        <dl>
          {groups.map(({ label, ids }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{names(ids) || t("Aucune", "None")}</dd>
            </div>
          ))}
        </dl>
        <button type="button" onClick={back}>
          {t("Modifier mes réponses", "Edit answers")}
        </button>
      </div>
      <Letters en={en} />
      <CaseFile en={en} file={file} setFile={setFile} />
      <div className="contacts">
        <h2>{t("Besoin d’aide ?", "Need help?")}</h2>
        <ul>
          {advisories.list().map((a) => (
            <li key={a.id}>
              <a href={a.url} target="_blank" rel="noreferrer">
                {a.name}
              </a>
              <p>{a.purpose[en ? 1 : 0]}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="report-end">
        <a href="#plan-top">{t("Haut du plan", "Back to top")} ↑</a>
      </div>
    </div>
  );
}
