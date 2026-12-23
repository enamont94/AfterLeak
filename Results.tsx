import { languageOf } from "./lib/language";
import { assess, type Context, type Country } from "./risk";
import { Delivery } from "./Delivery";
import { CaseFile } from "./CaseFile";
import { Letters } from "./Letters";
import { advisories } from "./providers";
import { countries, type Case } from "./lib/case";
import type { Origin } from "./risk";
import { notSure, situationOf, situations } from "./lib/situation";
import { backed, policyVersion } from "./remediation";
import { details } from "./plan";
import { riskVersion } from "./risk";
import { taxonomy, taxonomyVersion } from "./taxonomy";
import type { Proposal } from "./lib/proposal";
import { useState } from "react";
import { Actions, everything, type Filter } from "./Actions";
import {
  Gauge,
  Jump,
  Matrix,
  Overview,
  Progress,
  reveal,
  RiskMap,
} from "./Dashboard";
import { lowered } from "./lib/dashboard";
import { labels, provenance, translate } from "./ui";
import "./results.css";
import "./dashboard.css";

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
  onExported: () => void;
  onDeleted: () => void;
  context: Context;
  file: Case;
  setFile: (c: Case) => void;
  findings: Proposal[];
  toggle: (id: string, title: string) => void;
  back: () => void;
};

const countryNames: Record<Country, readonly [string, string]> = {
  FR: ["France", "France"],
  EU: ["Autre pays de l’Union européenne", "Another EU country"],
  UK: ["Royaume-Uni", "United Kingdom"],
  US: ["États-Unis", "United States"],
  CA: ["Canada", "Canada"],
  CH: ["Suisse", "Switzerland"],
  XX: ["Autre pays", "Elsewhere"],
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
  onExported,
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
    unsure: context.unsure,
  });
  const { name: state, happened, means } = situations[situation];
  // Contradictory claims are handled as a possible exposure.
  const maybe = [...possible, ...conflicting];
  const from: Origin = {
    unresolved: unknown.length > 0,
    unknown,
    notice: file.notice,
    suspect: file.suspect,
    purpose,
    watch,
  };
  const { rank, level, risks, actions } = assess(
    en,
    confirmed,
    maybe,
    context,
    from,
  );
  const [filter, setFilter] = useState<Filter>(everything);
  // The map opens on the data behind the first risk: one clear path.
  const [focus, setFocus] = useState<string>();
  const selected = focus ?? risks.find((r) => r.ids.length)?.ids[0] ?? "";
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
    decided: t("décidé par vous", "decided by you"),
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
  /** Brings one action into view, whatever is filtered. */
  const show = (id: string) => {
    setFilter(everything);
    requestAnimationFrame(() =>
      reveal(
        document.querySelector(`[data-action="${id}"] input[type=checkbox]`),
      ),
    );
  };
  return (
    <div className="results" id="plan-top">
      <Jump en={en} risky={risks.some((r) => r.ids.length > 0)} />
      <div className="report-summary" id="overview">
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
          {incident && context.unsure && <p>{t(...notSure)}</p>}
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
              <button
                className="link"
                onClick={() => reveal(document.getElementById("timeline"))}
              >
                {t("Voir toutes les actions", "See all actions")} ↓
              </button>
            </>
          ) : (
            <h2>
              {t("Toutes les actions sont cochées", "All actions checked")}
            </h2>
          )}
        </div>
      </div>
      {/* What to do comes before the figures about it. */}
      <Actions
        {...{ en, risks, actions, done, filter, setFilter, toggle }}
        clarify={names([...possible, ...conflicting, ...unknown])}
        country={
          <>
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
                {countries.map((id) => (
                  <option key={id} value={id}>
                    {countryNames[id][en ? 1 : 0]}
                  </option>
                ))}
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
          </>
        }
      />
      <Overview
        {...{ en, risks, actions, done, incident }}
        suspect={file.suspect}
        watched={watch.length}
        counts={{
          CONFIRMED_EXPOSURE: confirmed.length,
          POSSIBLE_EXPOSURE: possible.length,
          CONTRADICTORY_INFORMATION: conflicting.length,
          UNKNOWN: unknown.length,
          EXPLICITLY_EXCLUDED: excluded.length,
        }}
      />
      <div className="pair">
        {purpose !== "prevention" && risks.length > 0 && (
          <Gauge {...{ en, risks, rank, level }} />
        )}
        <Progress
          {...{ en, actions, done, incident }}
          reduced={lowered(en, confirmed, maybe, context, from)}
        />
      </div>
      <div className="exposure panel" id="risks">
        <h2>
          {incident
            ? t("Ce que vous risquez", "What you are up against")
            : t(
                "Ce que ces données permettraient",
                "What this data would allow",
              )}
        </h2>
        {risks.length ? (
          <div className="risk-list">
            {risks.map((risk, i) => (
              <details key={risk.id} className="risk" open={i < 1}>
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
                  <div>
                    <dt>{t("Conséquence possible", "Possible consequence")}</dt>
                    <dd>{risk.harm}</dd>
                  </div>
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
                      <dt>
                        {risk.conditional
                          ? t(
                              "Aggravé, si c’est confirmé",
                              "Worse, if confirmed",
                            )
                          : t("Aggravé par", "Made worse by")}
                      </dt>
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
            ))}
          </div>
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
        <div className="print-only">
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
                <div id="reasons">
                  <h3>
                    {t(
                      "Sur quoi repose chaque ligne",
                      "What each line rests on",
                    )}
                  </h3>
                  <ul>
                    {chosen.map((id) => {
                      const f = findings.find((x) => x.id === id);
                      return (
                        <li key={id}>
                          {names([id])} : {labels[file.choices[id]][en ? 1 : 0]}
                          , {settledBy[file.settled[id] ?? "analysis"]}
                          {f && " (" + provenance(f, en) + ")"}.
                          {quotes && f && (
                            <blockquote lang={languageOf(f.evidence)}>
                              {f.evidence}
                            </blockquote>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p>
              {names(watch) || t("Aucune en particulier", "None in particular")}
            </p>
          )}
        </div>
      </div>
      {risks.some((r) => r.ids.length > 0) && (
        <RiskMap
          {...{ en, risks, actions, done, selected }}
          select={setFocus}
          open={show}
        />
      )}
      <Matrix
        {...{ en, risks, actions, findings, watch, incident, back }}
        choices={file.choices}
        settled={file.settled}
        explore={(id) => {
          setFocus(id);
          reveal(document.getElementById("map"));
        }}
        filter={(data) => {
          setFilter({ ...everything, data });
          requestAnimationFrame(() =>
            reveal(document.getElementById("timeline")),
          );
        }}
      />
      <div id="report" className="panel report">
        <h2>{t("Votre rapport", "Your report")}</h2>
        <p>
          {t(
            "Le PDF et le fichier texte reprennent l’état actuel du plan : situation, données, risques, actions faites et à faire, sources, limites. L’e-mail ne contient que la situation et les actions. Rien n’est envoyé par AfterLeak.",
            "The PDF and the text file reflect the current state of the plan: situation, data, risks, actions done and to do, sources, limits. The email only holds the situation and the actions. AfterLeak sends nothing.",
          )}
        </p>
        {findings.length > 0 && (
          <label className="item">
            <input
              type="checkbox"
              checked={quotes}
              onChange={() => showQuotes(!quotes)}
            />
            {t(
              "Citer les phrases de la notification dans le PDF",
              "Quote the notice’s sentences in the PDF",
            )}
          </label>
        )}
        <Delivery
          en={en}
          name={name}
          situation={[
            state[en ? 1 : 0] + ".",
            happened[en ? 1 : 0],
            ...(incident && context.unsure ? [notSure[en ? 1 : 0]] : []),
          ].join(" ")}
          details={details(en, {
            date,
            country: countryNames[context.country][en ? 1 : 0],
            groups: (incident
              ? groups
              : [
                  {
                    label: t("Données à protéger", "Data to protect"),
                    ids: watch,
                  },
                ]
            ).map((g) => ({ label: g.label, names: names(g.ids) })),
            risks: risks.map(
              (r) =>
                r.title + (purpose === "prevention" ? "" : ` (${r.level})`),
            ),
            actions,
          })}
          rows={actions.map((x) => ({
            priority: x.priority,
            title: x.title,
            action: x.action,
            checked: done.includes(x.id),
          }))}
        />
      </div>
      <div className="pair wide">
        <Letters
          en={en}
          law={file.law}
          setLaw={(law) => setFile({ ...file, law })}
          situation={situation}
          facts={{
            bank: ["iban", "bank", "card"].some((k) => confirmed.includes(k)),
            notice: file.notice,
          }}
          edited={file.letters}
          edit={(letters) => setFile({ ...file, letters })}
        />
        <CaseFile
          {...{ en, file, setFile, ours, onSaved, onExported, onDeleted }}
        />
      </div>
      <div className="pair wide">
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
          <h2>
            {t(
              "Confidentialité, méthode et limites",
              "Privacy, method and limits",
            )}
          </h2>
          <ul>
            <li>
              {t(
                "Ce plan est calculé sur votre appareil. Rien n’a été envoyé pour le créer, et rien n’est gardé sans votre demande.",
                "This plan is computed on your device. Nothing was sent to create it, and nothing is kept unless you ask.",
              )}
            </li>
            <li>
              {t(
                "Services externes, seulement si vous cliquez : la liste publique et la vérification de mot de passe de Have I Been Pwned.",
                "Outside services, only if you click: the public list and the password check of Have I Been Pwned.",
              )}
            </li>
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
              {[
                ...new Set(
                  actions.map((a) => `${a.source} (${backed(a, en)})`),
                ),
              ].map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="report-end">
        <button
          className="link"
          onClick={() => reveal(document.getElementById("plan-top"))}
        >
          {t("Haut du plan", "Back to top")} ↑
        </button>
      </div>
    </div>
  );
}
