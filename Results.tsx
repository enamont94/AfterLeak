import { useMemo, useState } from "react";
import { Actions } from "./Actions";
import { CaseFile } from "./CaseFile";
import { Impostor } from "./Impostor";
import { Letters } from "./Letters";
import { because } from "./lib/because";
import { reminders } from "./lib/calendar";
import { countries, type Case } from "./lib/case";
import { quotable } from "./lib/impostor";
import { languageOf } from "./lib/language";
import type { LetterId } from "./lib/letters";
import type { Proposal } from "./lib/proposal";
import { notSure, situationOf, situations } from "./lib/situation";
import { details, report } from "./plan";
import { advisories } from "./providers";
import { backed, policyVersion } from "./remediation";
import {
  assess,
  riskVersion,
  type Context,
  type Country,
  type Origin,
} from "./risk";
import { taxonomy, taxonomyVersion } from "./taxonomy";
import { download, labels, provenance, reveal, translate } from "./ui";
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
  const [letter, pick] = useState<LetterId | "">("");
  const [copied, setCopied] = useState("");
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
  // Asked, and the person went on without answering.
  const unanswered = unknown.filter((id) => !file.settled[id]);
  const from: Origin = {
    unresolved: unknown.length > 0,
    unknown,
    unanswered,
    notice: file.notice,
    suspect: file.suspect,
    purpose,
    watch,
  };
  const { risks, actions } = assess(en, confirmed, maybe, context, from);
  // Ticking a box changes neither: no need to compute them again.
  const causes = useMemo(
    () => because(actions, confirmed, maybe, context, from),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [en, file.choices, context, file.suspect, purpose, watch, findings],
  );
  const date = new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", {
    dateStyle: "long",
  }).format(new Date());
  const listed = (ids: string[]) =>
    taxonomy.filter((x) => ids.includes(x.id)).map((x) => (en ? x.en : x.fr));
  const names = (ids: string[]) => listed(ids).join(" · ");
  const groups = [
    {
      id: "CONFIRMED_EXPOSURE",
      label: file.suspect
        ? t(
            "Annoncées par le message, non établi",
            "Claimed by the message, not established",
          )
        : t("Annoncées touchées", "Reported as affected"),
      ids: confirmed,
    },
    {
      id: "POSSIBLE_EXPOSURE",
      label: t("Peut-être touchées", "Perhaps affected"),
      ids: possible,
    },
    {
      id: "CONTRADICTORY_INFORMATION",
      label: t("Le texte se contredit", "The text contradicts itself"),
      ids: conflicting,
    },
    { id: "UNKNOWN", label: t("On ne sait pas", "Not known"), ids: unknown },
    {
      id: "EXPLICITLY_EXCLUDED",
      label: t("Épargnées, selon votre lecture", "Spared, as you read it"),
      ids: excluded,
    },
  ];
  const chosen = groups.flatMap((g) => g.ids);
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
  const write = (id: LetterId) => {
    pick(id);
    requestAnimationFrame(() => reveal(document.getElementById("letters")));
  };
  const common = {
    en,
    done,
    causes,
    toggle,
    write,
    clarify: names([...possible, ...conflicting, ...unknown]),
  };
  const text = () =>
    report(
      en,
      actions.map((x) => ({
        priority: x.priority,
        title: x.title,
        action: x.action,
        checked: done.includes(x.id),
      })),
      [
        state[en ? 1 : 0] + ".",
        happened[en ? 1 : 0],
        ...(incident && context.unsure ? [notSure[en ? 1 : 0]] : []),
      ].join(" "),
    );
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text());
      setCopied(t("Plan copié.", "Plan copied."));
    } catch {
      setCopied(
        t(
          "Le navigateur refuse la copie : prenez le fichier texte.",
          "The browser refuses to copy: use the text file.",
        ),
      );
    }
  };
  const everything = () =>
    text() +
    "\n\n" +
    details(en, {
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
      risks: risks.map((r) => r.title),
      actions,
    });
  const later = actions.some((a) => a.when === 3 || a.when === 4);
  const calendar = reminders(en, file.created);
  return (
    <div className="results" id="plan-top">
      <h1 tabIndex={-1}>
        {name
          ? t("Plan pour " + name, name + "’s action plan")
          : purpose === "prevention"
            ? t("Votre plan de prévention", "Your prevention plan")
            : t("Votre plan d’action", "Your action plan")}
      </h1>
      <p className="report-date print-only">{date}</p>
      <section
        className="situation"
        data-situation={situation}
        aria-label={t("Votre situation", "Your situation")}
      >
        <h2>
          {state[en ? 1 : 0]}
          {origin && " · " + origin}
        </h2>
        <p>{t(...happened)}</p>
        <p className={file.suspect ? "problem" : undefined}>{t(...means)}</p>
        {incident && context.unsure && <p>{t(...notSure)}</p>}
        {incident && chosen.length > 0 && (
          <dl id="reviewed">
            {groups
              .filter((g) => g.ids.length)
              .map(({ id, label, ids }) => (
                <div key={id} data-status={id} data-count={ids.length}>
                  <dt>{label}</dt>
                  <dd>{names(ids)}</dd>
                </div>
              ))}
          </dl>
        )}
        {!incident && watch.length > 0 && (
          <dl id="watched">
            <div>
              <dt>{t("Données à protéger", "Data to protect")}</dt>
              <dd>{names(watch)}</dd>
            </div>
          </dl>
        )}
        {unanswered.length > 0 && (
          <p className="problem" id="unanswered">
            {t("Sans réponse de votre part : ", "Not answered by you: ")}
            {names(unanswered)}.{" "}
            {t(
              "Relisez la phrase et répondez : le plan s’ajustera.",
              "Read the sentence again and answer: the plan will adjust.",
            )}
          </p>
        )}
        <button className="screen-only" id="correct" onClick={back}>
          {unanswered.length
            ? t("Répondre et corriger", "Answer and correct")
            : t("Corriger", "Correct")}
        </button>
        {incident && chosen.length > 0 && (
          <details id="reasons">
            <summary>{t("Sur quoi cela repose", "What this rests on")}</summary>
            <ul>
              {chosen.map((id) => {
                const f = findings.find((x) => x.id === id);
                return (
                  <li key={id} data-of={id}>
                    {names([id])} : {labels[file.choices[id]][en ? 1 : 0]},{" "}
                    {unanswered.includes(id)
                      ? t("sans réponse", "not answered")
                      : settledBy[file.settled[id] ?? "analysis"]}
                    {f && " (" + provenance(f, en) + ")"}.
                    {f && (
                      <blockquote
                        className={quotes ? undefined : "screen-only"}
                        lang={languageOf(f.evidence)}
                      >
                        {f.evidence}
                      </blockquote>
                    )}
                  </li>
                );
              })}
            </ul>
            <p>
              {t(
                "Une donnée absente de cette liste n’est pas forcément épargnée.",
                "Data missing from this list is not necessarily safe.",
              )}
            </p>
          </details>
        )}
      </section>
      <Actions
        {...common}
        actions={actions}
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
        calls={
          <Impostor
            en={en}
            sure={incident ? quotable(en, confirmed) : []}
            maybe={incident ? quotable(en, maybe) : []}
            suspect={file.suspect}
          />
        }
      />
      <section className="panel contacts">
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
      </section>
      <section className="panel" id="report">
        <h2>{t("Garder ce plan", "Keep this plan")}</h2>
        <p className="screen-only">
          {t(
            "Sinon, il disparaît à la fermeture de la page. AfterLeak n’envoie rien.",
            "Otherwise it disappears when you close the page. AfterLeak sends nothing.",
          )}
        </p>
        <div className="toolbar screen-only">
          <button className="primary" onClick={() => window.print()}>
            {t("Imprimer / PDF", "Print / PDF")}
          </button>
          <button
            id="save-text"
            onClick={() => download("plan.txt", everything())}
          >
            {t("Fichier texte", "Text file")}
          </button>
          <button id="copy" onClick={() => void copy()}>
            {t("Copier", "Copy")}
          </button>
          {later && calendar.dates.length > 0 && (
            <button
              id="remind"
              onClick={() => {
                download("rappels.ics", calendar.file, "text/calendar");
                setCopied(
                  t(
                    "Ouvrez le fichier pour ajouter les rappels à votre agenda. Ils ne citent ni la fuite ni vos données.",
                    "Open the file to add the reminders to your calendar. They mention neither the breach nor your data.",
                  ),
                );
              }}
            >
              {t("Rappels pour l’agenda", "Calendar reminders")}
            </button>
          )}
        </div>
        <p role="status" className="screen-only">
          {copied}
        </p>
        {findings.length > 0 && (
          <label className="item screen-only">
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
        <details className="tools">
          <summary>
            {t(
              "Notes et sauvegarde chiffrée, pour reprendre plus tard",
              "Notes and encrypted copy, to resume later",
            )}
          </summary>
          <CaseFile
            {...{ en, file, setFile, ours, onSaved, onExported, onDeleted }}
          />
        </details>
        <details className="tools">
          <summary>
            {t("Courriers prêts à compléter", "Letters ready to fill in")}
          </summary>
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
            {...{ id: letter, pick }}
          />
        </details>
        {risks.length > 0 && (
          <details id="risks">
            <summary>
              {incident
                ? t(
                    "Ce que ces données rendent possible",
                    "What this data makes possible",
                  )
                : t(
                    "Ce que ces données permettraient",
                    "What this data would allow",
                  )}
            </summary>
            <ul>
              {risks.map((risk) => (
                <li key={risk.id} data-risk={risk.id}>
                  <strong>{risk.title}</strong>
                  <p>
                    {risk.why}{" "}
                    {risk.triggers.length > 0 &&
                      t("À cause de : ", "Because of: ") +
                        risk.triggers.join(", ") +
                        "."}{" "}
                    {risk.aggravators.join(" ")}{" "}
                    {risk.unknowns.length > 0 &&
                      t("On ignore : ", "Unknown: ") + risk.unknowns.join(" ")}
                  </p>
                </li>
              ))}
            </ul>
          </details>
        )}
        <details className="method">
          <summary>{t("Méthode et limites", "Method and limits")}</summary>
          <ul>
            <li>
              {t(
                "Ce plan est calculé sur votre appareil par des règles publiques. L’analyse peut se tromper : vos corrections l’emportent toujours.",
                "This plan is computed on your device by public rules. The analysis can be wrong: your corrections always prevail.",
              )}
            </li>
            <li>
              {t(
                "Il ne confirme pas une fuite et ne calcule aucune probabilité de fraude.",
                "It does not confirm a breach and computes no probability of fraud.",
              )}
            </li>
            <li>
              {t(
                "« Maintenant » ou « Cette semaine » classent les actions. Ce ne sont pas des délais légaux.",
                "“Now” or “This week” rank the actions. They are not legal deadlines.",
              )}
            </li>
            <li>
              {t(
                "Chaque action cite sa source et dit si la page la couvre. Aucun spécialiste extérieur n’a encore relu ces conseils.",
                "Each action cites its source and says whether the page covers it. No outside specialist has reviewed this advice yet.",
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
        </details>
      </section>
    </div>
  );
}
