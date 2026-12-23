import { definitions } from "./definitions";
import { taxonomy, type Status } from "./engine";
import type { Case, Selections } from "./lib/case";
import { frequent, usual } from "./lib/common";
import type { Proposal } from "./lib/judge";
import type { Age, Context } from "./risk";
import { category, groupNames, labels, provenance, translate } from "./ui";
import "./review.css";
export function Review({
  en,
  findings,
  unread,
  choices,
  settled,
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
  /** Words that may name data the analysis does not know. */
  unread: string[];
  choices: Selections;
  settled: Case["settled"];
  setChoices: (v: Selections, settled: Case["settled"]) => void;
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
  /** The analysis does not lean either way: neither should the question. */
  const open = (f: Proposal) => f.status === "UNKNOWN";
  const update = (id: string, v: string) => {
    const updated = { ...choices },
      how = { ...settled };
    const proposal = findings.find((f) => f.id === id && !f.cited);
    if (v) updated[id] = v as Status;
    else delete updated[id];
    // The plan tells an automatic reading from what the person decided.
    how[id] = !proposal
      ? "added"
      : proposal.status === v || (proposal.check && open(proposal))
        ? "agreed"
        : "corrected";
    if (!v && !proposal) delete how[id];
    setChoices(updated, how);
    if (findings.some((f) => f.id === id && f.check)) answer(id);
  };
  const waiting = findings.filter((f) => f.check);
  const read = findings.filter((f) => !f.check && !f.cited);
  const cited = findings.filter((f) => f.cited);
  const listed = new Set(findings.filter((f) => !f.cited).map((f) => f.id));
  const missing = (ids: string[]) => ids.filter((id) => !listed.has(id));
  const added = missing([...usual, ...frequent]).filter((id) => choices[id]);
  const exposed = (status?: string) =>
    !!status && status !== "EXPLICITLY_EXCLUDED" && status !== "UNKNOWN";
  // A tick repeats what the message says. No tick says nothing at all.
  const pick = (id: string) => (
    <label key={id} className="pick" data-pick={id}>
      <input
        type="checkbox"
        checked={exposed(choices[id])}
        onChange={(e) =>
          update(id, e.target.checked ? "CONFIRMED_EXPOSURE" : "")
        }
      />
      {category(id, en)}
    </label>
  );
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
              {v === "UNKNOWN"
                ? t("Je ne sais pas", "I do not know")
                : pair[en ? 1 : 0]}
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
                    <small>{definitions[f.id][en ? 1 : 0]}</small>
                    <blockquote>{f.evidence}</blockquote>
                    {open(f) ? (
                      <div
                        className="answers"
                        role="group"
                        aria-label={category(f.id, en)}
                      >
                        <p>
                          {t(
                            "L’analyse ne tranche pas. Que dit la phrase ?",
                            "The analysis does not decide. What does the sentence say?",
                          )}
                        </p>
                        {(
                          [
                            [
                              "CONFIRMED_EXPOSURE",
                              t("Elle a fuité", "It leaked"),
                            ],
                            [
                              "EXPLICITLY_EXCLUDED",
                              t("Elle est épargnée", "It was spared"),
                            ],
                            ["UNKNOWN", t("Je ne sais pas", "I cannot tell")],
                          ] as const
                        ).map(([status, title]) => (
                          <button
                            key={status}
                            onClick={() => update(f.id, status)}
                          >
                            {title}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <>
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
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
            {read.length > 0 && (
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
            {read.map((f) => (
              <div key={f.id} className="mention">
                {control(f.id)}
                <details>
                  <summary>
                    {t("Pourquoi ce résultat ?", "Why this match?")}
                  </summary>
                  <small>
                    {t("Lecture proposée : ", "Proposed reading: ")}
                    {labels[f.status][en ? 1 : 0]} · {provenance(f, en)} ·{" "}
                    {f.ruleId}
                    {settled[f.id] === "corrected" &&
                      t(" · corrigée par vous", " · corrected by you")}
                  </small>
                  <p>{definitions[f.id][en ? 1 : 0]}</p>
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
              Object.keys(choices).length
                ? "Vos réponses enregistrées sont ci-dessous. Corrigez-les si besoin."
                : "Aucune donnée repérée. Cochez celles que vous connaissez, ou continuez sans rien cocher pour un plan général.",
              Object.keys(choices).length
                ? "Your saved answers are below. Correct them if needed."
                : "No data found. Tick what you know, or continue without ticking anything for a general plan.",
            )}
          </p>
        )}
        <h2>
          {t("D’autres données sont-elles citées ?", "Is other data named?")}
        </h2>
        <p>
          {t(
            "Cochez ce que votre message dit touché. Une donnée non cochée n’est pas forcément épargnée.",
            "Tick what your message says was affected. An item left unticked is not necessarily safe.",
          )}
        </p>
        {unread.length > 0 && (
          <div className="unread">
            <p>
              {t(
                "Ces mots de votre message n’ont pas été reconnus. S’ils désignent une donnée, ajoutez-la dans les listes ci-dessous :",
                "These words of your message were not recognized. If they name a type of data, add it from the lists below:",
              )}
            </p>
            <ul>
              {unread.map((words) => (
                <li key={words}>
                  <q>{words}</q>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="picks">{missing(usual).map(pick)}</div>
        {missing(frequent).length > 0 && (
          <details className="family frequent">
            <summary>
              {t("Aussi : ", "Also: ")}
              {missing(frequent)
                .map((id) => category(id, en).toLowerCase())
                .join(", ")}
            </summary>
            <div className="picks">{missing(frequent).map(pick)}</div>
          </details>
        )}
        {added.map((id) => (
          <div key={id}>{control(id)}</div>
        ))}
        <label className="item">
          <input
            id="unsure"
            type="checkbox"
            checked={context.unsure}
            onChange={(e) =>
              setContext({ ...context, unsure: e.target.checked })
            }
          />
          {t(
            "Je ne sais pas si d’autres données sont touchées.",
            "I do not know whether other data was affected.",
          )}
        </label>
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
        <details className="family">
          <summary>
            {t(
              "Autre chose ? Toutes les catégories",
              "Something else? All categories",
            )}
          </summary>
          {groupNames.map((names, i) => {
            const items = taxonomy.filter(
              (row) =>
                row.group === i &&
                !listed.has(row.id) &&
                !usual.includes(row.id) &&
                !frequent.includes(row.id),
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
        </details>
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
            [
              "mfa",
              t(
                "La double authentification est déjà active sur ce compte.",
                "Two-factor authentication is already on for this account.",
              ),
            ],
            [
              "blocked",
              t(
                "Ma carte est déjà bloquée ou remplacée.",
                "My card is already blocked or replaced.",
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
        <label className="scope">
          {t("L’incident date de", "The incident happened")}
          <select
            id="age"
            value={context.age}
            onChange={(e) =>
              setContext({ ...context, age: e.target.value as Age })
            }
          >
            <option value="">{t("Je ne sais pas", "I do not know")}</option>
            <option value="recent">
              {t("Moins d’un mois", "Less than a month ago")}
            </option>
            <option value="months">
              {t("Un mois à un an", "One month to a year ago")}
            </option>
            <option value="old">
              {t("Plus d’un an", "More than a year ago")}
            </option>
          </select>
        </label>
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
