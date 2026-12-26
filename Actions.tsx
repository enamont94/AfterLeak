import { useState, type ReactNode } from "react";
import { backed } from "./remediation";
import type { Action } from "./risk";
import type { Cause, Fact } from "./lib/because";
import type { LetterId } from "./lib/letters";
import { category, translate } from "./ui";

type Common = {
  en: boolean;
  done: string[];
  causes: Map<string, Cause>;
  toggle: (id: string, title: string) => void;
  /** Opens the letter that goes with an action. */
  write: (letter: LetterId) => void;
  /** Names of the data to ask about. */
  clarify: string;
};
const said: Record<Fact, readonly [string, string]> = {
  fraud: ["activité suspecte constatée", "suspicious activity noticed"],
  phished: ["réponse à un message suspect", "reply to a suspicious message"],
  reuse: ["mot de passe réutilisé", "password reused"],
  unsure: ["autres données incertaines", "other data uncertain"],
};
export function Card({
  en,
  action: x,
  done,
  causes,
  toggle,
  write,
  clarify,
  when,
  children,
}: Common & { action: Action; when?: boolean; children?: ReactNode }) {
  const t = translate(en);
  const checked = done.includes(x.id);
  const cause = causes.get(x.id);
  const because = [
    ...(cause?.data ?? []).map((id) => category(id, en)),
    ...(cause?.facts ?? []).map((f) => said[f][en ? 1 : 0]),
  ].join(", ");
  return (
    <article className="task-card" data-action={x.id}>
      <h3>
        <label className="task">
          <input
            type="checkbox"
            checked={checked}
            onChange={() => toggle(x.id, x.title)}
          />
          <span className="print-only">
            {checked ? t("[Fait]", "[Done]") : t("[À faire]", "[Open]")}
          </span>
          {x.title}
        </label>
      </h3>
      <div className="task-text">
        {when && <small className="when">{x.priority}</small>}
        {children}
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
            onClick={() => write(x.letter as LetterId)}
          >
            {t("Ouvrir le courrier prêt à compléter", "Open the ready letter")}
          </button>
        )}
        <details>
          <summary>
            {t("Pourquoi, limites et source", "Why, limits and source")}
          </summary>
          <p>{x.reason}</p>
          {because && (
            <p className="cause">
              {t("Proposé à cause de : ", "Suggested because of: ")}
              {because}.
            </p>
          )}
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
}
/** More than three things at once and nothing gets done. */
export const top = 3;
/**
 * The first actions, then the rest folded by moment. Whatever is to do now
 * stays open, however long the list.
 */
export function Actions({
  actions,
  country,
  calls,
  ...common
}: Common & { actions: Action[]; country: ReactNode; calls: ReactNode }) {
  const { en, done } = common;
  const t = translate(en);
  const first = actions.slice(0, top);
  const rest = actions.slice(top);
  const left = (list: Action[]) => list.filter((a) => !done.includes(a.id));
  const now = left(actions).filter((a) => a.when === 0).length;
  // Opened by the person or by the plan: closing stays possible.
  const [opened, open] = useState<Record<number, boolean>>({});
  return (
    <>
      <section id="timeline" className="panel first">
        <h2>
          {first.length > 1
            ? t(
                `Vos ${first.length} premières actions`,
                `Your first ${first.length} actions`,
              )
            : t("Votre première action", "Your first action")}
        </h2>
        {country}
        {first.map((x) => (
          <Card key={x.id} {...common} action={x} when>
            {x.id === "phishing" && calls}
          </Card>
        ))}
        <p role="status" className="enough">
          {left(actions).length === 0
            ? t(
                "Tout est coché. Cela réduit les risques, sans les supprimer. Gardez ce plan et revenez si quelque chose change.",
                "Everything is ticked. This lowers the risks, it does not remove them. Keep this plan and come back if something changes.",
              )
            : left(first).length === 0 && now === 0
              ? t(
                  "Le plus pressé est fait. Vous pouvez vous arrêter là et reprendre la suite plus tard.",
                  "The most pressing part is done. You can stop here and pick up the rest later.",
                )
              : ""}
        </p>
      </section>
      {rest.length > 0 && (
        <section id="later" className="panel">
          <h2>{t("La suite", "What comes next")}</h2>
          {[...new Set(rest.map((a) => a.when))].map((when) => {
            const mine = rest.filter((a) => a.when === when);
            return (
              <details
                key={when}
                className="stage"
                open={opened[when] ?? when === 0}
                onToggle={(e) => {
                  const is = e.currentTarget.open;
                  if (is !== (opened[when] ?? when === 0))
                    open({ ...opened, [when]: is });
                }}
              >
                <summary>
                  {mine[0].priority}
                  <small>
                    {t(
                      `${mine.length - left(mine).length} sur ${mine.length}`,
                      `${mine.length - left(mine).length} of ${mine.length}`,
                    )}
                  </small>
                </summary>
                {mine.map((x) => (
                  <Card key={x.id} {...common} action={x}>
                    {x.id === "phishing" && calls}
                  </Card>
                ))}
              </details>
            );
          })}
        </section>
      )}
    </>
  );
}
