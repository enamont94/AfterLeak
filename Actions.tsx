import { backed } from "./remediation";
import { useState, type CSSProperties, type ReactNode } from "react";
import { reveal } from "./Dashboard";
import { horizonsOf, related } from "./lib/dashboard";
import type { Action, Risk } from "./risk";
import { category, translate } from "./ui";

export type Filter = { data: string; open: boolean; theme: boolean };
export const everything: Filter = { data: "", open: false, theme: false };
/**
 * The list of actions, by time frame. Filters only affect the screen: the PDF
 * and the shared text always hold the whole plan.
 */
export function Actions({
  en,
  risks,
  actions,
  done,
  filter,
  setFilter,
  toggle,
  country,
  clarify,
}: {
  en: boolean;
  risks: Risk[];
  actions: Action[];
  done: string[];
  filter: Filter;
  setFilter: (f: Filter) => void;
  toggle: (id: string, title: string) => void;
  country: ReactNode;
  /** Names of the data to ask about. */
  clarify: string;
}) {
  const t = translate(en);
  // The box just checked plays the pixel burst; the others stay still.
  const [last, setLast] = useState("");
  // An action checked while only open ones are listed stays until the list is
  // asked for again: it must not vanish under the finger.
  const [closed, close] = useState<string[]>([]);
  const horizons = horizonsOf(actions, done);
  const stages = filter.theme
    ? [...new Set(actions.map((x) => x.category))]
    : horizons.map((h) => h.name);
  const linked = filter.data
    ? new Set(related(filter.data, risks, actions).actions.map((a) => a.id))
    : null;
  const shows = (x: Action) =>
    (!linked || linked.has(x.id)) && !(filter.open && closed.includes(x.id));
  const shown = actions.filter(shows).length;
  const data = [...new Set(risks.flatMap((r) => r.ids))];
  return (
    <div id="timeline" className="panel">
      <h2>{t("Vos actions", "Your actions")}</h2>
      {country}
      <ol
        className="horizons screen-only"
        aria-label={t("Échéances du plan", "Time frames of the plan")}
      >
        {horizons.map((h, i) => (
          <li
            key={h.when}
            style={{ "--i": i } as CSSProperties}
            data-done={h.done === h.total || undefined}
          >
            <button
              onClick={() => {
                setFilter({ ...filter, theme: false });
                requestAnimationFrame(() =>
                  reveal(document.getElementById("stage-" + h.when)),
                );
              }}
            >
              {h.name}
              <small>
                {t(`${h.done} sur ${h.total}`, `${h.done} of ${h.total}`)}
              </small>
            </button>
          </li>
        ))}
      </ol>
      <div className="filters screen-only">
        <label>
          {t("Trier", "Sort")}
          <select
            id="sort"
            value={filter.theme ? "theme" : "urgency"}
            onChange={(e) =>
              setFilter({ ...filter, theme: e.target.value === "theme" })
            }
          >
            <option value="urgency">{t("Par urgence", "By urgency")}</option>
            <option value="theme">{t("Par thème", "By topic")}</option>
          </select>
        </label>
        <label>
          {t("Donnée", "Data")}
          <select
            id="filter-data"
            value={data.includes(filter.data) ? filter.data : ""}
            onChange={(e) => setFilter({ ...filter, data: e.target.value })}
          >
            <option value="">{t("Toutes", "All")}</option>
            {data.map((id) => (
              <option key={id} value={id}>
                {category(id, en)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Afficher", "Show")}
          <select
            id="filter-state"
            value={filter.open ? "open" : "all"}
            onChange={(e) => {
              close(done);
              setFilter({ ...filter, open: e.target.value === "open" });
            }}
          >
            <option value="all">{t("Tout", "Everything")}</option>
            <option value="open">{t("À faire", "To do")}</option>
          </select>
        </label>
      </div>
      <p className="screen-only filtered" role="status">
        {shown < actions.length &&
          t(
            `${shown} action(s) affichée(s) sur ${actions.length}. Le PDF les contient toutes.`,
            `${shown} of ${actions.length} action(s) shown. The PDF contains them all.`,
          )}
      </p>
      {shown < actions.length && (
        <button className="screen-only" onClick={() => setFilter(everything)}>
          {t("Tout afficher", "Show everything")}
        </button>
      )}
      {stages.map((stage) => {
        const mine = actions.filter(
          (x) => (filter.theme ? x.category : x.priority) === stage,
        );
        return (
          <div
            className="stage"
            key={stage}
            id={filter.theme ? undefined : "stage-" + mine[0].when}
            data-out={!mine.some(shows) || undefined}
          >
            <h3>{stage}</h3>
            {mine.map((x) => {
              const checked = done.includes(x.id);
              return (
                <article
                  className="task-card"
                  key={x.id}
                  data-action={x.id}
                  data-out={!shows(x) || undefined}
                >
                  <label
                    className="task"
                    data-burst={(checked && last === x.id) || undefined}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setLast(x.id);
                        toggle(x.id, x.title);
                      }}
                    />
                    <span className="print-only">
                      {checked
                        ? t("[Fait]", "[Done]")
                        : t("[À faire]", "[Open]")}
                    </span>
                    {x.title}
                  </label>
                  <div className="task-text">
                    {filter.theme && <small>{x.priority}</small>}
                    <ul>
                      {x.steps.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    {x.id === "clarify" && clarify && (
                      <p>
                        {t("À faire préciser : ", "Ask about: ")}
                        {clarify}
                      </p>
                    )}
                    {x.letter && (
                      <button
                        className="screen-only link"
                        onClick={() =>
                          reveal(document.getElementById("letters"))
                        }
                      >
                        {t(
                          "Utiliser un modèle de courrier",
                          "Use a letter template",
                        )}
                      </button>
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
                        · {backed(x, en)}
                      </small>
                    </details>
                  </div>
                </article>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
