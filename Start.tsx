import { useState } from "react";
import type { Proposal } from "./lib/proposal";
import { Intake } from "./Intake";
import { Lookup } from "./Lookup";
import { category, groupNames, translate } from "./ui";
import { taxonomy } from "./taxonomy";
import type { Case } from "./lib/case";
import type { Mail } from "./lib/eml";

export type Door = "search" | "notice" | "protect";
// Everyday items first. The review screen gives access to every category.
const common =
  "email phone address name birthdate password iban card idcard passport ssn health".split(
    " ",
  );
export function Start({
  en,
  door,
  setDoor,
  input,
  edit,
  mail,
  setMail,
  review,
  watch,
  protect,
}: {
  en: boolean;
  door: Door;
  setDoor: (d: Door) => void;
  input: string;
  edit: (v: string) => void;
  mail: Mail | undefined;
  setMail: (m: Mail | undefined) => void;
  review: (
    findings: Proposal[],
    from: Partial<Pick<Case, "origin" | "notice" | "suspect" | "choices">>,
    unread?: string[],
  ) => void;
  /** What the current prevention plan protects. */
  watch: string[];
  /** Never about a breach: the person wants to protect these. */
  protect: (purpose: "prevention" | "password", ids: string[]) => void;
}) {
  const t = translate(en);
  const [picked, pick] = useState<string[]>(watch);
  const choice = (id: string) => (
    <label key={id} className="pick">
      <input
        type="checkbox"
        checked={picked.includes(id)}
        onChange={() =>
          pick(
            picked.includes(id)
              ? picked.filter((x) => x !== id)
              : [...picked, id],
          )
        }
      />
      {category(id, en)}
    </label>
  );
  const doors: [Door, string, string][] = [
    [
      "notice",
      t("J’ai reçu une notification", "I received a notice"),
      t("Comprendre le message", "Understand the message"),
    ],
    [
      "search",
      t("Mes données ont-elles fuité ?", "Has my data leaked?"),
      t("Vérifier un organisme ou un e-mail", "Check a company or email"),
    ],
    [
      "protect",
      t("Je souhaite me protéger", "I want to protect myself"),
      t("Agir avant toute fuite", "Act before any breach"),
    ],
  ];
  return (
    <section id="start" aria-labelledby="start-title">
      <h2 id="start-title">
        {t("Quelle est votre situation ?", "What is your situation?")}
      </h2>
      <div
        className="doors"
        role="group"
        aria-label={t("Point de départ", "Starting point")}
      >
        {doors.map(([id, title, hint]) => (
          <button
            key={id}
            aria-pressed={door === id}
            data-door={id}
            onClick={() => setDoor(id)}
          >
            {title}
            <small>{hint}</small>
          </button>
        ))}
      </div>
      {door === "notice" && (
        <Intake
          {...{ en, input, edit, mail, setMail }}
          review={(f, suspect, unread) =>
            review(f, { notice: true, suspect }, unread)
          }
        />
      )}
      {door === "search" && (
        <Lookup
          en={en}
          review={(f, origin) => review(f, { origin })}
          replace={() => protect("password", ["password"])}
        />
      )}
      {door === "protect" && (
        <div id="protect">
          <p>
            {t(
              "Cochez ce que vous voulez protéger. Votre plan de prévention s’affiche ensuite. Il ne dit pas que ces données ont fuité.",
              "Tick what you want to protect. Your prevention plan appears next. It does not say this data has leaked.",
            )}
          </p>
          <div className="picks">{common.map(choice)}</div>
          <details className="more">
            <summary>
              {t("Voir toutes les catégories", "See all categories")}
            </summary>
            {groupNames.map((names, i) => (
              <fieldset key={i}>
                <legend>{names[en ? 1 : 0]}</legend>
                <div className="picks">
                  {taxonomy
                    .filter((x) => x.group === i && !common.includes(x.id))
                    .map((x) => choice(x.id))}
                </div>
              </fieldset>
            ))}
          </details>
          <div className="row actions">
            <button
              onClick={() =>
                // The person thinks they leaked: possible, not declared.
                review([], {
                  choices: Object.fromEntries(
                    picked.map((id) => [id, "POSSIBLE_EXPOSURE" as const]),
                  ),
                })
              }
            >
              {t(
                "Je pense que mes données ont fuité",
                "I think my data has leaked",
              )}
            </button>
            <button
              className="primary"
              onClick={() => protect("prevention", picked)}
            >
              {t("Créer mon plan de prévention", "Create my prevention plan")} →
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
