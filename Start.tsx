import { useState } from "react";
import type { Proposal } from "./lib/judge";
import { Intake } from "./Intake";
import { Lookup } from "./Lookup";
import { category, translate } from "./ui";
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
    from: { origin?: string; notice?: boolean; suspect?: boolean },
  ) => void;
  protect: (ids: string[]) => void;
}) {
  const t = translate(en);
  const [picked, pick] = useState<string[]>([]);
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
      t("Partir des données exposées", "Start from the exposed data"),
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
          review={(f, suspect) => review(f, { notice: true, suspect })}
        />
      )}
      {door === "search" && (
        <Lookup en={en} review={(f, origin) => review(f, { origin })} />
      )}
      {door === "protect" && (
        <div id="protect">
          <p>
            {t(
              "Cochez ce qui pourrait circuler. Votre plan s’affiche ensuite, sans autre question.",
              "Tick whatever may be in circulation. Your plan appears next, with no further questions.",
            )}
          </p>
          <div className="picks">
            {common.map((id) => (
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
            ))}
          </div>
          <div className="row actions">
            <button onClick={() => review([], {})}>
              {t("Voir toutes les catégories", "See all categories")}
            </button>
            <button className="primary" onClick={() => protect(picked)}>
              {picked.length
                ? t("Créer mon plan", "Create my plan")
                : t("Voir le plan général", "See the general plan")}{" "}
              →
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
