import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { top } from "./Actions";
import { Brand, Opening } from "./Brand";
import { hasSavedCase } from "./CaseFile";
import { Current, How, Questions } from "./Landing";
import { Results } from "./Results";
import { Review } from "./Review";
import { Start, type Door } from "./Start";
import { Unlock } from "./Unlock";
import type { Status } from "./engine";
import {
  emptyContext,
  newCase,
  storageKey,
  type Case,
  type Selections,
} from "./lib/case";
import type { Mail } from "./lib/eml";
import { untilAnswered, type Proposal } from "./lib/proposal";
import { displayName } from "./plan";
import { assess, type Country } from "./risk";
import { translate } from "./ui";
import "./style.css";

type Language = "fr" | "en";
function initialLanguage(): Language {
  try {
    const lang = localStorage.getItem("afterleak.language");
    if (lang === "fr" || lang === "en") return lang;
  } catch {}
  return navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en";
}
/** A first guess, corrected on the plan. Nothing is looked up. */
function likelyCountry(): Country {
  const region = /-([a-z]{2})$/i.exec(navigator.language)?.[1].toUpperCase();
  if (/^fr/i.test(navigator.language) && (!region || region === "FR"))
    return "FR";
  if (region === "GB") return "UK";
  if (region === "US" || region === "CA" || region === "CH") return region;
  return region &&
    "AT BE BG CY CZ DE DK EE ES FI GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK".includes(
      region,
    )
    ? "EU"
    : "XX";
}
function App() {
  const [lang, setLang] = useState(initialLanguage);
  const en = lang === "en";
  const t = translate(en);
  React.useLayoutEffect(() => {
    document.documentElement.lang = lang;
    const page = [
      t(
        "Que faire après une fuite de données ?",
        "What to do after a data breach",
      ),
      t("Vérifiez les données", "Review the data"),
      t("Votre plan d’action", "Your action plan"),
    ];
    document.title = "AfterLeak — " + page[step];
  });
  const [step, go] = useState(0),
    [cleared, reset] = useState(0),
    [turns, turn] = useState(0),
    [door, setDoor] = useState<Door>("notice"),
    [input, edit] = useState(""),
    [mail, setMail] = useState<Mail>(),
    [findings, setFindings] = useState<Proposal[]>([]),
    // Words of the notice nobody recognized. Never saved.
    [unread, setUnread] = useState<string[]>([]),
    [file, setFile] = useState<Case>(() => newCase(likelyCountry())),
    [first, setFirst] = useState(""),
    [saved, setSaved] = useState(hasSavedCase),
    // The stored case this session comes from, and its last saved state.
    [kept, setKept] = useState<Case>(),
    [exported, setExported] = useState<Case>(),
    [newer, setNewer] = useState(false);
  useEffect(() => {
    const tell = () => setNewer(true);
    addEventListener("afterleak-newer", tell);
    return () => removeEventListener("afterleak-newer", tell);
  }, []);
  const { choices, context } = file;
  const by = (...wanted: Status[]) =>
    Object.keys(choices).filter((k) => wanted.includes(choices[k]));
  const hasWork = Boolean(
    findings.length ||
    file.done.length ||
    file.notes ||
    first ||
    Object.keys(choices).length ||
    file.watch.length ||
    Object.values(context).some((x) => x === true) ||
    Object.keys(file.letters).length,
  );
  const note = (c: Case, what: string): Case => ({
    ...c,
    history: [...c.history, { at: new Date().toISOString(), what }].slice(-200),
  });
  const unsaved =
    kept !== file && exported !== file && Boolean(hasWork || input.trim());
  React.useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [unsaved]);
  // The browser's Back button moves between steps instead of leaving.
  React.useEffect(() => {
    history.replaceState({ step: 0 }, "");
    // A link to a section of the page also fires this event, without a state:
    // it must scroll, not send the person back to the home page.
    const back = (e: PopStateEvent) => {
      if (typeof e.state?.step === "number") show(e.state.step);
    };
    addEventListener("popstate", back);
    return () => removeEventListener("popstate", back);
  }, []);
  const target = React.useRef(0);
  function move(n: number) {
    if (n !== target.current) history.pushState({ step: n }, "");
    show(n);
  }
  function show(n: number) {
    target.current = n;
    // The plan is long: drawn in slices, so that the button answers at once
    // on a slow phone.
    React.startTransition(() => {
      go(n);
      turn((x) => x + 1);
    });
  }
  // With the new screen, never a frame later: a late focus would take the
  // keyboard from someone already typing, and cut their passphrase short.
  React.useLayoutEffect(() => {
    if (!turns) return;
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>("main h1")?.focus({
      preventScroll: true,
    });
  }, [turns]);
  const replaceAllowed = () =>
    !hasWork ||
    confirm(
      t(
        "Commencer un nouveau dossier et effacer le travail en cours ?",
        "Start a new case and clear the current one?",
      ),
    );
  function begin(
    next: Proposal[],
    from: Partial<
      Pick<
        Case,
        "origin" | "notice" | "suspect" | "purpose" | "watch" | "choices"
      >
    >,
    target: number,
    words: string[] = [],
  ) {
    if (!replaceAllowed()) return;
    setKept(undefined);
    setFindings(next);
    setUnread(words);
    const kept = next.filter((row) => !row.cited);
    const selection: Selections = Object.fromEntries(
      kept.map((row) => [row.id, untilAnswered(row)]),
    );
    setFile(
      note(
        {
          ...newCase(context.country),
          ...from,
          choices: { ...from.choices, ...selection },
          settled: {
            ...Object.fromEntries(
              Object.keys(from.choices ?? {}).map((id) => [id, "added"]),
            ),
            ...Object.fromEntries(
              kept.filter((r) => !r.check).map((r) => [r.id, "analysis"]),
            ),
          },
        },
        t("Dossier ouvert", "Case opened"),
      ),
    );
    move(target);
  }
  function clear() {
    if (
      (input || hasWork || hasSavedCase()) &&
      !confirm(
        hasSavedCase()
          ? t(
              "Effacer la session et le dossier chiffré enregistré sur cet appareil ?",
              "Clear this session and the encrypted case saved on this device?",
            )
          : t(
              "Effacer toutes les réponses de cette session ?",
              "Clear all answers from this session?",
            ),
      )
    )
      return;
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    setSaved(false);
    setFindings([]);
    setUnread([]);
    setFile(newCase(context.country));
    setKept(undefined);
    setFirst("");
    edit("");
    setMail(undefined);
    reset((x) => x + 1);
    move(0);
  }
  const steps = [
    t("Situation", "Situation"),
    t("Vérification", "Review"),
    t("Plan d’action", "Action plan"),
  ];
  return (
    <>
      {step === 0 && <Opening />}
      <header>
        <Brand />
        {step === 0 && (
          <div className="links">
            <a href="#steps">{t("Fonctionnement", "How it works")}</a>
            <a href="#faq">FAQ</a>
            <a
              href="https://github.com/enamont94/AfterLeak"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
          </div>
        )}
        <button
          lang={en ? "fr" : "en"}
          onClick={() => {
            const next = en ? "fr" : "en";
            try {
              localStorage.setItem("afterleak.language", next);
            } catch {}
            setLang(next);
          }}
        >
          {en ? "Français" : "English"}
        </button>
      </header>
      <main>
        {step === 0 ? (
          <>
            <div className="hero">
              <Current en={en} />
              <h1 tabIndex={-1}>
                {t("Fuite de données ?", "Data breach?")}
                <br />
                {t("Reprenez le contrôle.", "Take back control.")}
              </h1>
              <p>
                {t(
                  "Collez la notification reçue. Voyez ce qu’elle dit vraiment, puis vos trois premières actions.",
                  "Paste the notice you received. See what it really says, then your first three actions.",
                )}
              </p>
              <div className="badge">
                <i />{" "}
                {t(
                  "Gratuit, sans compte, analysé sur votre appareil",
                  "Free, no account, analyzed on your device",
                )}
              </div>
            </div>
            {hasWork && (
              <button
                className="resume"
                onClick={() => move(file.purpose === "incident" ? 1 : 2)}
              >
                {t("Reprendre le dossier en cours", "Resume the current case")}{" "}
                →
              </button>
            )}
            <Start
              key={cleared}
              {...{ en, door, setDoor, input, edit, mail, setMail }}
              review={(f, from, words) => begin(f, from, 1, words)}
              watch={file.purpose === "prevention" ? file.watch : []}
              protect={(purpose, watch) => {
                // Changing the selection updates the plan, notes included.
                if (!hasWork || file.purpose !== purpose)
                  return begin([], { purpose, watch }, 2);
                setFile(
                  note(
                    { ...file, watch },
                    t("Plan mis à jour", "Plan updated"),
                  ),
                );
                move(2);
              }}
            />
            <Unlock
              key={`${saved}-${cleared}`}
              en={en}
              saved={saved}
              resume={(c, stored) => {
                if (!replaceAllowed()) return;
                setFindings([]);
                setUnread([]);
                setFirst("");
                const reopened = note(c, t("Dossier rouvert", "Case reopened"));
                setFile(reopened);
                // A file from elsewhere is not the case saved here: saving it
                // must ask before replacing that one.
                setKept(stored ? reopened : undefined);
                setExported(reopened);
                move(2);
              }}
              forget={() => {
                localStorage.removeItem(storageKey);
                setSaved(false);
              }}
            />
            <Example en={en} />
            <How en={en} />
            <aside id="faq">
              <h2>{t("Questions fréquentes", "Frequently asked questions")}</h2>
              <Questions en={en} />
            </aside>
          </>
        ) : (
          <nav aria-label={t("Étapes", "Steps")}>
            {steps.map((s, i) => (
              <span key={i} aria-current={step === i ? "step" : undefined}>
                <b>{i < step ? "✓" : i + 1}</b>
                {s}
              </span>
            ))}
          </nav>
        )}
        {step === 1 && (
          <Review
            {...{ en, findings, unread, choices, context, first, setFirst }}
            settled={file.settled}
            suspect={file.suspect}
            answer={(id) =>
              setFindings(
                findings.map((f) => (f.id === id ? { ...f, check: false } : f)),
              )
            }
            setChoices={(choices, settled) =>
              setFile({ ...file, choices, settled })
            }
            setContext={(c) => setFile({ ...file, context: c })}
            back={() => move(0)}
            next={() => {
              setFile(note(file, t("Plan mis à jour", "Plan updated")));
              move(2);
            }}
          />
        )}
        {step === 2 && (
          <Results
            {...{ en, context, file, setFile }}
            ours={kept?.created === file.created}
            onSaved={() => {
              setKept(file);
              setSaved(true);
            }}
            onExported={() => setExported(file)}
            onDeleted={() => {
              setKept(undefined);
              setSaved(false);
            }}
            name={displayName(first)}
            confirmed={by("CONFIRMED_EXPOSURE")}
            possible={by("POSSIBLE_EXPOSURE")}
            conflicting={by("CONTRADICTORY_INFORMATION")}
            excluded={by("EXPLICITLY_EXCLUDED")}
            unknown={by("UNKNOWN")}
            toggle={(id, title) => {
              const was = file.done.includes(id);
              setFile(
                note(
                  {
                    ...file,
                    done: was
                      ? file.done.filter((x) => x !== id)
                      : [...file.done, id],
                  },
                  (was
                    ? t("Rouvert : ", "Reopened: ")
                    : t("Fait : ", "Done: ")) + title,
                ),
              );
            }}
            findings={findings}
            back={() => {
              if (file.purpose === "incident") return move(1);
              // Open the page where those answers were given.
              setDoor(file.purpose === "password" ? "search" : "protect");
              move(0);
            }}
          />
        )}
        <footer>
          <a
            href="https://github.com/enamont94/AfterLeak/blob/main/PRIVACY.md"
            target="_blank"
            rel="noreferrer"
          >
            {t("Confidentialité", "Privacy")}
          </a>{" "}
          ·{" "}
          <a
            href="https://github.com/enamont94/AfterLeak/blob/main/SECURITY.md"
            target="_blank"
            rel="noreferrer"
          >
            {t("Sécurité", "Security")}
          </a>{" "}
          · MIT
          {newer && (
            <p role="status">
              {t(
                "Une nouvelle version est prête : fermez tous les onglets AfterLeak, puis rouvrez le site.",
                "A new version is ready: close every AfterLeak tab, then open the site again.",
              )}
            </p>
          )}
          <p>
            {t(
              "AfterLeak aide à s’organiser. Il ne remplace ni l’organisme concerné, ni la police, ni un avocat.",
              "AfterLeak helps you get organized. It does not replace the organization, the police or a lawyer.",
            )}
          </p>
          {(step > 0 || input || hasWork || saved) && (
            <button onClick={clear}>{t("Tout effacer", "Clear all")}</button>
          )}
        </footer>
      </main>
    </>
  );
}
function Example({ en }: { en: boolean }) {
  const t = translate(en);
  const { actions } = assess(en, ["iban", "email", "phone"], [], emptyContext);
  return (
    <div className="planDemo">
      <div>
        <small>{t("EXEMPLE FICTIF", "FICTIONAL EXAMPLE")}</small>
        <h2>{t("Le plan de Camille", "Camille’s plan")}</h2>
        <p>
          {t(
            "Son IBAN, son e-mail et son téléphone ont fuité. Voici ses premières actions.",
            "A bank account number, email and phone number leaked. These are the first actions.",
          )}
        </p>
      </div>
      <ol>
        {actions.slice(0, top).map((row) => (
          <li key={row.id}>
            <small>{row.priority}</small>
            <h3>{row.title}</h3>
            <p>{row.steps[0]}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .then((registration) => {
      const tell = () => {
        if (registration.waiting && navigator.serviceWorker.controller)
          dispatchEvent(new Event("afterleak-newer"));
      };
      registration.addEventListener("updatefound", () =>
        registration.installing?.addEventListener("statechange", tell),
      );
      tell();
    })
    // Without it the site still works, only not offline.
    .catch(() => undefined);
