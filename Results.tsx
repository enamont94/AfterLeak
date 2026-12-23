import { taxonomy } from "./engine";
import { assess, type Context, type Country } from "./risk";
import { Delivery } from "./Delivery";
import { CaseFile } from "./CaseFile";
import { Letters } from "./Letters";
import { advisories } from "./providers";
import type { Case } from "./lib/case";
import { situationOf, situations } from "./lib/situation";
import { policyVersion } from "./remediation";
import { riskVersion } from "./risk";
import { taxonomyVersion } from "./taxonomy";
import type { Proposal } from "./lib/judge";
import { useState } from "react";
import { labels, provenance, translate } from "./ui";
import "./results.css";

type Props = {
  en: boolean;
  name: string;
  confirmed: string[];
  possible: string[];
  excluded: string[];
  conflicting: string[];
  unknown: string[];
  ours: boolean;
  onSaved: () => void;
  onDeleted: () => void;
  context: Context;
  file: Case;
  setFile: (c: Case) => void;
  findings: Proposal[];
  toggle: (id: string, title: string) => void;
  back: () => void;
};

export function Results({
  en,
  name,
  confirmed,
  possible,
  excluded,
  conflicting,
  unknown,
  ours,
  onSaved,
  onDeleted,
  context,
  file,
  setFile,
  findings,
  toggle,
  back,
}: Props) {
  const t = translate(en);
  const { done, origin, purpose, watch } = file;
  const [quotes, showQuotes] = useState(false);
  const incident = purpose === "incident";
  const situation = situationOf({
    purpose,
    suspect: file.suspect,
    confirmed,
    possible,
    conflicting,
    excluded,
    unknown,
  });
  const { name: state, happened, means } = situations[situation];
  const { level, risks, actions } = assess(
    en,
    confirmed,
    // Contradictory claims are handled as a possible exposure.
    [...possible, ...conflicting],
    context,
    {
      unresolved: unknown.length > 0,
      notice: file.notice,
      suspect: file.suspect,
      purpose,
      watch,
    },
  );
  const stages = [...new Set(actions.map((x) => x.priority))];
  const complete = actions.filter((x) => done.includes(x.id)).length;
  const todo = actions.filter((x) => !done.includes(x.id));
  const titles = new Map(actions.map((a) => [a.id, a.title]));
  const date = new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", {
    dateStyle: "long",
  }).format(new Date());
  const groups = [
    {
      label: file.suspect
        ? t("Annoncées par le message", "Claimed by the message")
        : t("Déclarées", "Reported"),
      ids: confirmed,
    },
    { label: t("Possibles", "Possible"), ids: possible },
    { label: t("Écartées", "Excluded"), ids: excluded },
    { label: t("Contradictoires", "Conflicting"), ids: conflicting },
    { label: t("À préciser", "Unknown"), ids: unknown },
  ];
  const chosen = [
    ...confirmed,
    ...possible,
    ...conflicting,
    ...excluded,
    ...unknown,
  ];
  const settledBy = {
    analysis: t("lu par l’analyse", "read by the analysis"),
    agreed: t("confirmé par vous", "confirmed by you"),
    corrected: t("corrigé par vous", "corrected by you"),
    added: t("ajouté par vous", "added by you"),
  };
  const moment = new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  });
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
            : purpose === "prevention"
              ? t("Votre plan de prévention", "Your prevention plan")
              : t("Votre plan d’action", "Your action plan")}
        </h1>
        <section
          className="situation"
          data-situation={situation}
          aria-label={t("Votre situation", "Your situation")}
        >
          <small>{state[en ? 1 : 0]}</small>
          <p>{t(...happened)}</p>
          <p className={file.suspect ? "problem" : undefined}>{t(...means)}</p>
        </section>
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
            <div className="report-value">
              {purpose === "prevention" ? t("Prévention", "Prevention") : level}
            </div>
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
        <label className="scope country">
          {t("Pays où vous vivez", "Country you live in")}
          <select
            id="country"
            value={context.country}
            onChange={(e) =>
              setFile({
                ...file,
                context: { ...context, country: e.target.value as Country },
              })
            }
          >
            <option value="FR">France</option>
            <option value="EU">
              {t("Autre pays de l’Union européenne", "Another EU country")}
            </option>
            <option value="UK">{t("Royaume-Uni", "United Kingdom")}</option>
            <option value="US">{t("États-Unis", "United States")}</option>
            <option value="CA">Canada</option>
            <option value="CH">{t("Suisse", "Switzerland")}</option>
            <option value="XX">{t("Autre pays", "Elsewhere")}</option>
          </select>
        </label>
        {(context.country === "XX" || context.country === "EU") && (
          <p className="report-caption">
            {t(
              "AfterLeak connaît surtout les démarches françaises. Cherchez aussi le site officiel d’aide aux victimes de votre pays.",
              "AfterLeak mostly covers French procedures. Also look for your country’s official victim support site.",
            )}
          </p>
        )}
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
        situation={state[en ? 1 : 0] + ". " + happened[en ? 1 : 0]}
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
                      {x.id === "clarify" &&
                        [...possible, ...conflicting, ...unknown].length >
                          0 && (
                          <p>
                            {t("À faire préciser : ", "Ask about: ")}
                            {names([...possible, ...conflicting, ...unknown])}
                          </p>
                        )}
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
        <h2>
          {incident
            ? t("Ce que vous risquez", "What you are up against")
            : t(
                "Ce que ces données permettraient",
                "What this data would allow",
              )}
        </h2>
        {risks.length ? (
          risks.map((risk, i) => (
            <details key={risk.id} className="risk" open={i < 2}>
              <summary>
                {risk.title}
                {purpose !== "prevention" && (
                  <span className="flag" data-rank={risk.rank}>
                    {risk.level}
                  </span>
                )}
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
              incident
                ? "Vérifiez d’abord quelles données ont été touchées."
                : "Choisissez des données à protéger pour voir ce qu’elles permettraient.",
              incident
                ? "First check which data was affected."
                : "Choose data to protect to see what it would allow.",
            )}
          </p>
        )}
        <h2>
          {incident
            ? t("Données examinées", "Data reviewed")
            : t("Données à protéger", "Data to protect")}
        </h2>
        {incident ? (
          <>
            <dl id="reviewed">
              {groups.map(({ label, ids }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{names(ids) || t("Aucune", "None")}</dd>
                </div>
              ))}
            </dl>
            {chosen.length > 0 && (
              <details id="reasons">
                <summary>
                  {t("Sur quoi repose chaque ligne", "What each line rests on")}
                </summary>
                <ul>
                  {chosen.map((id) => {
                    const f = findings.find((x) => x.id === id);
                    return (
                      <li key={id}>
                        {names([id])} : {labels[file.choices[id]][en ? 1 : 0]},{" "}
                        {settledBy[file.settled[id] ?? "analysis"]}
                        {f && " (" + provenance(f, en) + ")"}.
                        {quotes && f && <blockquote>{f.evidence}</blockquote>}
                      </li>
                    );
                  })}
                </ul>
                {findings.length > 0 && (
                  <label className="item screen-only">
                    <input
                      type="checkbox"
                      checked={quotes}
                      onChange={() => showQuotes(!quotes)}
                    />
                    {t(
                      "Citer les phrases de la notification ici et dans le PDF",
                      "Quote the notice’s sentences here and in the PDF",
                    )}
                  </label>
                )}
              </details>
            )}
          </>
        ) : (
          <p>
            {names(watch) || t("Aucune en particulier", "None in particular")}
          </p>
        )}
        <button type="button" onClick={back}>
          {t("Modifier mes réponses", "Edit answers")}
        </button>
      </div>
      <Letters
        en={en}
        law={file.law}
        setLaw={(law) => setFile({ ...file, law })}
        situation={situation}
        edited={file.letters}
        edit={(letters) => setFile({ ...file, letters })}
      />
      <CaseFile {...{ en, file, setFile, ours, onSaved, onDeleted }} />
      <div className="contacts">
        <h2>{t("Besoin d’aide ?", "Need help?")}</h2>
        <ul>
          {advisories.list(context.country).map((a) => (
            <li key={a.id}>
              <a href={a.url} target="_blank" rel="noreferrer">
                {a.name}
              </a>
              <p>{a.purpose[en ? 1 : 0]}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="method">
        <h2>{t("Méthode et limites", "Method and limits")}</h2>
        <ul>
          <li>
            {t(
              "L’analyse lit le texte sur votre appareil, avec des règles et, si vous l’avez installé, un petit modèle local. Elle peut se tromper : vos corrections l’emportent toujours.",
              "The analysis reads the text on your device, with rules and, if you installed it, a small local model. It can be wrong: your corrections always prevail.",
            )}
          </li>
          <li>
            {t(
              "Ce plan ne confirme pas une fuite. Le niveau de priorité classe les actions : ce n’est ni une note ni une probabilité.",
              "This plan does not confirm a breach. The priority level ranks the actions: it is neither a score nor a probability.",
            )}
          </li>
          <li>
            {t(
              "Chaque action cite une source officielle et sa date de consultation. Une démarche peut avoir changé depuis.",
              "Each action cites an official source and the date it was checked. A procedure may have changed since.",
            )}
          </li>
        </ul>
        <small>
          {t("Versions : ", "Versions: ")}
          {t("catégories", "categories")} {taxonomyVersion} ·{" "}
          {t("risques", "risks")} {riskVersion} · {t("actions", "actions")}{" "}
          {policyVersion}
        </small>
        <div className="print-only">
          {file.history.length > 0 && (
            <>
              <h3>{t("Chronologie", "Timeline")}</h3>
              <ul>
                {file.history.map((h, i) => (
                  <li key={i}>
                    {moment.format(new Date(h.at))} · {h.what}
                  </li>
                ))}
              </ul>
            </>
          )}
          <h3>{t("Sources", "Sources")}</h3>
          <ul>
            {[...new Set(actions.map((a) => a.source))].map((s) => (
              <li key={s}>
                {s} ({actions.find((a) => a.source === s)!.checkedOn})
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="report-end">
        <a href="#plan-top">{t("Haut du plan", "Back to top")} ↑</a>
      </div>
    </div>
  );
}
