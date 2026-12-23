import { languageOf } from "./lib/language";
import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { definitions } from "./definitions";
import type { Status } from "./engine";
import { links, related, urgent, type lowered } from "./lib/dashboard";
import type { Settled } from "./lib/case";
import type { Proposal } from "./lib/proposal";
import { levels, type Action, type Risk } from "./risk";
import { taxonomy } from "./taxonomy";
import {
  category,
  groupNames,
  labels,
  provenance,
  reading,
  translate,
  why,
} from "./ui";

const count = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

type Shared = { en: boolean; risks: Risk[]; actions: Action[] };
/** Order of appearance, for the staggered entrance. */
const nth = (i: number) => ({ "--i": Math.min(i, 10) }) as CSSProperties;

/** Moves to a block of the page without touching the browser history. */
export function reveal(target: Element | null) {
  if (!(target instanceof HTMLElement)) return;
  target.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
    block: "start",
  });
  if (!target.matches("a, button, input, [tabindex]")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

export function Jump({ en, risky }: { en: boolean; risky: boolean }) {
  const t = translate(en);
  const places: [string, string][] = [
    ["overview", t("Vue d’ensemble", "Overview")],
    ["timeline", t("Actions", "Actions")],
    ["risks", t("Risques", "Risks")],
    ...(risky ? [["map", t("Carte", "Map")] satisfies [string, string]] : []),
    ["data", t("Données", "Data")],
    ["report", t("Rapport", "Report")],
  ];
  return (
    <div
      role="navigation"
      className="jump screen-only"
      aria-label={t("Sections du tableau de bord", "Dashboard sections")}
    >
      {places.map(([id, name]) => (
        <button key={id} onClick={() => reveal(document.getElementById(id))}>
          {name}
        </button>
      ))}
    </div>
  );
}

/** A figure that slides in when it changes. The value shown is always the real one. */
function Figure({ value }: { value: string | number }) {
  return (
    <em className="figure" key={value}>
      {value}
    </em>
  );
}

export function Overview({
  en,
  risks,
  actions,
  done,
  counts,
  incident,
  suspect,
  watched,
}: Shared & {
  done: string[];
  counts: Record<Status, number>;
  incident: boolean;
  suspect: boolean;
  watched: number;
}) {
  const t = translate(en);
  const complete = actions.filter((a) => done.includes(a.id)).length;
  const first = urgent(actions, done).length;
  const reported = counts.CONFIRMED_EXPOSURE;
  const maybe = counts.POSSIBLE_EXPOSURE + counts.CONTRADICTORY_INFORMATION;
  const tiles: [string, string | number, string][] = incident
    ? [
        [
          t("Données en cause", "Data involved"),
          reported + maybe,
          t(
            "déclarées, possibles ou contradictoires",
            "reported, possible or conflicting",
          ),
        ],
        [
          suspect
            ? t("Annoncées par le message", "Claimed by the message")
            : t("Déclarées exposées", "Reported exposed"),
          reported,
          suspect
            ? t("non établies", "not established")
            : t(
                "confirmées par la source, pas par AfterLeak",
                "confirmed by the source, not by AfterLeak",
              ),
        ],
        [
          t("Possibles", "Possible"),
          maybe,
          t("contradictions comprises", "conflicting ones included"),
        ],
        [
          t("À préciser", "Unknown"),
          counts.UNKNOWN,
          t("ni touchées, ni protégées", "neither affected nor safe"),
        ],
      ]
    : [
        [
          t("Données à protéger", "Data to protect"),
          watched,
          t("choisies par vous", "chosen by you"),
        ],
        [
          t("Risques à prévenir", "Risks to prevent"),
          risks.length,
          t("si une fuite survenait", "if a breach happened"),
        ],
      ];
  tiles.push(
    [
      t("À faire sous 24 h", "To do within 24 hours"),
      first,
      t("actions encore ouvertes", "actions still open"),
    ],
    [
      t("Actions faites", "Actions done"),
      `${complete}/${actions.length}`,
      t(
        "une case cochée n’efface pas un risque",
        "a ticked box does not remove a risk",
      ),
    ],
  );
  return (
    <dl className="tiles" data-count={tiles.length}>
      {tiles.map(([name, value, hint], i) => (
        <div key={name} style={nth(i)}>
          <dt>{name}</dt>
          <dd>
            <Figure value={value} />
            <small>{hint}</small>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Five steps of pixels, one per level of risk.ts. */
export function Gauge({
  en,
  risks,
  rank,
  level,
}: {
  en: boolean;
  risks: Risk[];
  rank: number;
  level: string;
}) {
  const t = translate(en);
  const top = risks.filter((r) => r.rank === rank).slice(0, 3);
  return (
    <div className="panel gauge" style={nth(2)}>
      <h2>{t("Niveau de priorité", "Priority level")}</h2>
      <p className="level">
        <Figure value={level} />
        <small>{t(`niveau ${rank + 1} sur 5`, `level ${rank + 1} of 5`)}</small>
      </p>
      <svg
        viewBox="0 0 86 40"
        aria-hidden="true"
        shapeRendering="crispEdges"
        key={rank}
      >
        {levels.map((_, i) =>
          Array.from({ length: (i + 1) * 3 }, (_, k) => (
            <rect
              key={i + "-" + k}
              className={i <= rank ? "lit" : undefined}
              style={nth(i <= rank ? i * 2 : 0)}
              x={i * 18 + (k % 3) * 5}
              y={35 - Math.floor(k / 3) * 7}
              width="4"
              height="5"
            />
          )),
        )}
      </svg>
      <ol className="steps">
        {levels.map((l, i) => (
          <li key={l[1]} data-on={i === rank || undefined}>
            {l[en ? 1 : 0]}
          </li>
        ))}
      </ol>
      {top.length > 0 && (
        <>
          <h3>{t("Ce qui explique ce niveau", "What explains this level")}</h3>
          <ul>
            {top.map((r) => (
              <li key={r.id}>
                {r.title}
                {r.triggers.length > 0 && " : " + r.triggers.join(", ")}
                {r.uncertain &&
                  t(" (en partie incertain)", " (partly uncertain)")}
              </li>
            ))}
          </ul>
        </>
      )}
      <small>
        {t(
          "C’est un ordre de traitement, pas une probabilité.",
          "This is an order of treatment, not a probability.",
        )}
      </small>
    </div>
  );
}

export function Progress({
  en,
  actions,
  done,
  reduced,
  incident,
}: {
  en: boolean;
  actions: Action[];
  done: string[];
  reduced: ReturnType<typeof lowered>;
  incident: boolean;
}) {
  const t = translate(en);
  const complete = actions.filter((a) => done.includes(a.id)).length;
  return (
    <div className="panel progress" style={nth(3)}>
      <h2>{t("Votre avancement", "Your progress")}</h2>
      <p className="level" aria-live="polite">
        <Figure
          value={t(
            `${complete} sur ${actions.length}`,
            `${complete} of ${actions.length}`,
          )}
        />
        <small>{t("actions faites", "actions done")}</small>
      </p>
      <div className="blocks" aria-hidden="true">
        {actions.map((a) => (
          <i key={a.id} data-on={done.includes(a.id) || undefined} />
        ))}
      </div>
      <progress
        className="sr-only"
        aria-label={t("Actions faites", "Actions done")}
        max={Math.max(1, actions.length)}
        value={complete}
      />
      {incident && (
        <>
          <h3>{t("Risques réellement abaissés", "Risks really lowered")}</h3>
          {reduced.length ? (
            <ul>
              {reduced.map((x) => (
                <li key={x.measure + x.title}>
                  {x.title} : {x.from} → {x.to},{" "}
                  {x.measure === "blocked"
                    ? t(
                        "car votre carte est bloquée",
                        "because your card is blocked",
                      )
                    : t(
                        "car vous avez sécurisé vos comptes",
                        "because you secured your accounts",
                      )}
                  .
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {t(
                "Aucun pour l’instant. Un niveau ne baisse que si vous déclarez une mesure précise, comme une carte bloquée, dans vos réponses.",
                "None so far. A level only goes down when you declare a precise measure, such as a blocked card, in your answers.",
              )}
            </p>
          )}
        </>
      )}
      <small>
        {t(
          "Cocher une action suit vos démarches. Cela ne garantit pas que le risque a baissé.",
          "Checking an action tracks your steps. It does not guarantee a lower risk.",
        )}
      </small>
    </div>
  );
}

/** Data → threat → consequence → action, from the plan's own links. */
export function RiskMap({
  en,
  risks,
  actions,
  done,
  open,
  selected,
  select,
}: Shared & {
  done: string[];
  /** Shows an action in the list. */
  open: (id: string) => void;
  selected: string;
  select: (id: string) => void;
}) {
  const t = translate(en);
  const data = [...new Set(risks.flatMap((r) => r.ids))];
  const only = data.includes(selected) ? selected : "";
  const view = useMemo(
    () => links(risks, actions, only),
    [risks, actions, only],
  );
  const grid = useRef<HTMLDivElement>(null);
  const [paths, draw] = useState<string[]>([]);
  useLayoutEffect(() => {
    const box = grid.current!;
    const measure = () => {
      const base = box.getBoundingClientRect();
      const at = (id: string) =>
        box.querySelector(`[data-node="${id}"]`)?.getBoundingClientRect();
      draw(
        view.wires.flatMap(([from, to]) => {
          const a = at(from),
            b = at(to);
          // Stacked on a phone: the order of the lists says it, no line needed.
          if (!a || !b || b.left < a.right) return [];
          const x1 = a.right - base.left,
            y1 = a.top + a.height / 2 - base.top,
            x2 = b.left - base.left,
            y2 = b.top + b.height / 2 - base.top,
            m = (x1 + x2) / 2;
          return [`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`];
        }),
      );
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, [view, en]);
  const column = (title: string, children: ReactNode) => (
    <div className="column">
      <h3>{title}</h3>
      <ul>{children}</ul>
    </div>
  );
  return (
    <div id="map" className="panel map screen-only" style={nth(6)}>
      <h2>{t("De la donnée à l’action", "From data to action")}</h2>
      <p>
        {t(
          "Choisissez une donnée pour voir ce qu’elle permet et ce qui limite les dégâts.",
          "Choose an item to see what it allows and what limits the damage.",
        )}
      </p>
      <small role="status">
        {(only ? category(only, en) : t("Toutes les données", "All data")) +
          t(" : ", ": ") +
          count(view.risks.length, t("menace", "threat")) +
          ", " +
          count(view.actions.length, "action")}
      </small>
      <div className="map-grid" ref={grid}>
        <svg aria-hidden="true" className="wires" key={only}>
          {paths.map((d, i) => (
            <path key={i} d={d} pathLength="1" style={nth(i)} />
          ))}
        </svg>
        {column(
          t("Donnée", "Data"),
          <>
            {data.map((id) => (
              <li key={id}>
                <button
                  data-node={"data:" + id}
                  aria-pressed={only === id}
                  onClick={() => select(id)}
                >
                  {category(id, en)}
                </button>
              </li>
            ))}
            {data.length > 1 && (
              <li>
                <button aria-pressed={!only} onClick={() => select("")}>
                  {t("Tout voir", "Show all")}
                </button>
              </li>
            )}
          </>,
        )}
        {column(
          t("Menace", "Threat"),
          view.risks.map((r, i) => (
            <li key={only + r.id} style={nth(i)} data-node={"risk:" + r.id}>
              {r.title}
            </li>
          )),
        )}
        {column(
          t("Conséquence possible", "Possible consequence"),
          view.risks.map((r, i) => (
            <li key={only + r.id} style={nth(i)} data-node={"harm:" + r.id}>
              {r.harm}
            </li>
          )),
        )}
        {column(
          t("Action", "Action"),
          view.actions.map((a, i) => (
            <li key={only + a.id} style={nth(i)}>
              <button data-node={"action:" + a.id} onClick={() => open(a.id)}>
                {done.includes(a.id) && t("Fait · ", "Done · ")}
                {a.title}
              </button>
            </li>
          )),
        )}
      </div>
    </div>
  );
}

/** One 3 × 3 pattern per status, always next to its name. */
const patterns: Record<Status, string> = {
  CONFIRMED_EXPOSURE: "111111111",
  POSSIBLE_EXPOSURE: "101010101",
  CONTRADICTORY_INFORMATION: "110100011",
  UNKNOWN: "000010000",
  EXPLICITLY_EXCLUDED: "111101111",
};
function Mark({ status }: { status: Status }) {
  return (
    <svg
      className="mark"
      viewBox="0 0 11 11"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {[...patterns[status]].map((on, i) => (
        <rect
          key={i}
          x={(i % 3) * 4}
          y={Math.floor(i / 3) * 4}
          width="3"
          height="3"
          opacity={on === "1" ? 1 : 0.18}
        />
      ))}
    </svg>
  );
}

export function Matrix({
  en,
  risks,
  actions,
  choices,
  settled,
  findings,
  watch,
  incident,
  back,
  explore,
  filter,
}: Shared & {
  choices: Partial<Record<string, Status>>;
  settled: Record<string, Settled>;
  findings: Proposal[];
  watch: string[];
  incident: boolean;
  back: () => void;
  /** Selects the item on the map. */
  explore: (id: string) => void;
  /** Lists the actions linked to the item. */
  filter: (id: string) => void;
}) {
  const t = translate(en);
  const L = en ? 1 : 0;
  const ids = incident ? Object.keys(choices) : watch;
  const [only, show] = useState<Status | "">("");
  const [picked, pick] = useState("");
  const chosen = ids.includes(picked) ? picked : "";
  const detail = useRef<HTMLDivElement>(null);
  // On a phone the detail sits below the list: bring it into view.
  useLayoutEffect(() => {
    if (chosen) detail.current?.scrollIntoView({ block: "nearest" });
  }, [chosen]);
  const present = (Object.keys(labels) as Status[]).filter((s) =>
    ids.some((id) => choices[id] === s),
  );
  const visible = ids.filter((id) => !only || choices[id] === only);
  const settledBy: Record<Settled, string> = {
    analysis: t("lu par l’analyse", "read by the analysis"),
    agreed: t("confirmé par vous", "confirmed by you"),
    decided: t("décidé par vous", "decided by you"),
    corrected: t("corrigé par vous", "corrected by you"),
    added: t("ajouté par vous", "added by you"),
  };
  const f = findings.find((x) => x.id === chosen);
  const link = chosen ? related(chosen, risks, actions) : null;
  return (
    <div id="data" className="panel matrix screen-only" style={nth(7)}>
      <h2>
        {incident
          ? t("Données examinées", "Data reviewed")
          : t("Données à protéger", "Data to protect")}
      </h2>
      {incident && ids.length > 0 && (
        <div
          className="chips"
          role="group"
          aria-label={t("Filtrer par statut", "Filter by status")}
        >
          <button aria-pressed={!only} onClick={() => show("")}>
            {t("Toutes", "All")} {ids.length}
          </button>
          {present.map((s) => (
            <button key={s} aria-pressed={only === s} onClick={() => show(s)}>
              <Mark status={s} />
              {labels[s][L]} {ids.filter((id) => choices[id] === s).length}
            </button>
          ))}
        </div>
      )}
      <div className="matrix-grid">
        <div>
          {groupNames.map((name, g) => {
            const row = taxonomy.filter(
              (x) => x.group === g && visible.includes(x.id),
            );
            return (
              row.length > 0 && (
                <div key={g} className="matrix-row">
                  <h3>{name[L]}</h3>
                  <ul>
                    {row.map((x, i) => {
                      const s = choices[x.id];
                      return (
                        <li key={x.id + only} style={nth(i)}>
                          <button
                            aria-pressed={chosen === x.id}
                            data-status={incident ? s : undefined}
                            onClick={() => pick(chosen === x.id ? "" : x.id)}
                          >
                            {incident && s && <Mark status={s} />}
                            <div>
                              {en ? x.en : x.fr}
                              {incident && s && <small>{labels[s][L]}</small>}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )
            );
          })}
          {!ids.length && (
            <p>
              {incident
                ? t(
                    "Aucune donnée n’est encore examinée.",
                    "No data has been reviewed yet.",
                  )
                : t("Aucune en particulier.", "None in particular.")}
            </p>
          )}
        </div>
        <div className="detail" aria-live="polite" ref={detail}>
          {chosen && link ? (
            <div key={chosen} className="card">
              <h3>{category(chosen, en)}</h3>
              <p>{definitions[chosen][L]}</p>
              {incident && choices[chosen] && (
                <>
                  <p>
                    {labels[choices[chosen]!][L]},{" "}
                    {settledBy[settled[chosen] ?? "analysis"]}.
                  </p>
                  {f ? (
                    <>
                      <h4>{t("Passage du texte", "Passage in the text")}</h4>
                      <blockquote lang={languageOf(f.evidence)}>
                        {f.evidence}
                      </blockquote>
                      <p>
                        {why(f, en)}
                        {f.date &&
                          t(" Date citée : ", " Date mentioned: ") + f.date}
                      </p>
                      <small>
                        {t("Proposé : ", "Proposed: ")}
                        {reading(f, en)} · {provenance(f, en)} ·{" "}
                        {t("confiance ", "confidence ")}
                        {
                          {
                            high: t("haute", "high"),
                            medium: t("moyenne", "medium"),
                            low: t("faible", "low"),
                          }[f.confidence]
                        }
                      </small>
                    </>
                  ) : (
                    <p>
                      {settled[chosen] === "added"
                        ? t(
                            "Aucun passage : cette donnée vient de vous.",
                            "No passage: this item comes from you.",
                          )
                        : t(
                            "Le passage n’est pas conservé dans un dossier enregistré.",
                            "The passage is not kept in a saved case.",
                          )}
                    </p>
                  )}
                </>
              )}
              {link.risks.length > 0 ? (
                <div className="toolbar">
                  <button onClick={() => explore(chosen)}>
                    {t(
                      `Voir sur la carte (${link.risks.length} menaces)`,
                      `See on the map (${link.risks.length} threats)`,
                    )}
                  </button>
                  {link.actions.length > 0 && (
                    <button onClick={() => filter(chosen)}>
                      {t(
                        `Ses actions (${link.actions.length})`,
                        `Its actions (${link.actions.length})`,
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <p>
                  {t(
                    "Elle n’ajoute aucun risque à ce plan.",
                    "It adds no risk to this plan.",
                  )}
                </p>
              )}
            </div>
          ) : (
            ids.length > 0 && (
              <p>
                {t(
                  "Choisissez une donnée pour lire le passage, la règle et ce qui reste incertain.",
                  "Choose an item to read the passage, the rule and what remains uncertain.",
                )}
              </p>
            )
          )}
        </div>
      </div>
      {incident && (
        <p>
          {t(
            "Une donnée absente de cette liste n’est pas pour autant épargnée : le texte n’en parle pas, ou l’analyse ne l’a pas vue.",
            "Data missing from this list is not therefore safe: the text does not mention it, or the analysis missed it.",
          )}
        </p>
      )}
      <button type="button" onClick={back}>
        {t("Modifier mes réponses", "Edit answers")}
      </button>
    </div>
  );
}
