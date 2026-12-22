import { Intake } from "./Intake";
import { Current, Guide, Questions } from "./Landing";
import { Results } from "./Results";
import { Review, initialContext, type Selections } from "./Review";
import { analyze, type Finding, type Status } from "./engine";
import { assess } from "./risk";
import { displayName } from "./plan";
import { Brand, Wave } from "./Brand";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";

import "./style.css";

function TypedTitle({ text }: { text: string }) {
  const ref = React.useRef<HTMLHeadingElement>(null);
  React.useLayoutEffect(() => {
    const node = ref.current;
    if (!node || !("IntersectionObserver" in window)) return;
    node.classList.add("waiting");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.6) {
          node.classList.add("typing");
          observer.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <h2 className="typed" ref={ref}>
      <span
        style={{
          width: text.length + "ch",
          animationTimingFunction: "steps(" + text.length + ",end)",
        }}
      >
        {text}
      </span>
    </h2>
  );
}
type Language = "fr" | "en";
function savedLanguage(): Language | null {
  try {
    const lang = localStorage.getItem("afterleak.language");
    if (lang === "fr" || lang === "en") return lang;
  } catch {}
  return null;
}
function Welcome({ choose }: { choose: (lang: Language) => void }) {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useLayoutEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="welcome"
      onCancel={() => choose(navigator.language.startsWith("fr") ? "fr" : "en")}
    >
      <div className="intro">
        <Brand />
      </div>
      <h1 id="welcome" tabIndex={-1} autoFocus>
        <span lang="en">Which language do you prefer?</span>
        <span lang="fr">Quelle langue préférez-vous ?</span>
      </h1>
      <div className="choices">
        <button lang="en" onClick={() => choose("en")}>
          English
        </button>
        <button lang="fr" onClick={() => choose("fr")}>
          Français
        </button>
      </div>
      <Wave />
    </dialog>
  );
}
function App() {
  const [lang, setLang] = useState(savedLanguage);
  const en = lang === "en";
  React.useLayoutEffect(() => {
    document.documentElement.lang = lang ?? "fr";
  }, [lang]);
  function choose(value: Language) {
    try {
      localStorage.setItem("afterleak.language", value);
    } catch {}
    setLang(value);
    if (!lang)
      requestAnimationFrame(() =>
        document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true }),
      );
  }
  const [step, go] = useState(0),
    [input, edit] = useState(""),
    [choices, select] = useState<Selections>({}),
    [findings, setFindings] = useState<Finding[]>([]),
    [context, setContext] = useState(initialContext),
    [done, check] = useState<string[]>([]);
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const [first, setFirst] = useState("");
  const name = displayName(first);
  if (!lang) return <Welcome choose={choose} />;
  const steps = [
    t("Notification", "Notice"),
    t("Vérification", "Review"),
    t("Plan d’action", "Action plan"),
  ];
  const by = (status: Status) =>
    Object.keys(choices).filter((k) => choices[k] === status);
  const confirmed = by("CONFIRMED_EXPOSURE"),
    possible = by("POSSIBLE_EXPOSURE"),
    excluded = by("EXPLICITLY_EXCLUDED"),
    uncertain = [...by("UNKNOWN"), ...by("CONTRADICTORY_INFORMATION")];
  const hasWork = Boolean(
    findings.length ||
    done.length ||
    first ||
    Object.keys(choices).length ||
    Object.values(context).some(Boolean),
  );
  function start(next: Finding[], preset: string[] = [], general = false) {
    if (
      hasWork &&
      !confirm(
        t(
          "Recommencer et effacer la progression ?",
          "Start again and clear progress?",
        ),
      )
    )
      return;
    setFindings(next);
    const selection: Selections = Object.fromEntries(
      next.map((row) => [row.id, row.status]),
    );
    for (const id of preset)
      if (!selection[id]) selection[id] = "POSSIBLE_EXPOSURE";
    select(selection);
    check([]);
    setContext(initialContext);
    move(general ? 2 : 1);
  }
  function move(n: number) {
    go(n);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.querySelector("h1")?.focus());
  }
  function clear() {
    if (
      (input || hasWork) &&
      !confirm(
        t(
          "Effacer les réponses et le plan de cette session ?",
          "Clear this session’s answers and plan?",
        ),
      )
    )
      return;
    setFindings([]);
    setContext(initialContext);
    setFirst("");
    edit("");
    select({});
    check([]);
    move(0);
  }
  return (
    <>
      <header>
        <Brand />
        {step === 0 && (
          <div className="links">
            <a href="#start">{t("Analyse", "Analysis")}</a>
            <a href="#examples">{t("Exemples", "Examples")}</a>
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
          onClick={() => {
            choose(en ? "fr" : "en");
          }}
        >
          {en ? "Français" : "English"}
        </button>
      </header>
      <main>
        {step === 0 ? (
          <div className="hero">
            <Current en={en} />
            <div className="badge">
              <i />{" "}
              {t(
                "Analyse locale et sans compte",
                "Local analysis · No account",
              )}
            </div>
            <h1 tabIndex={-1}>
              {t("Fuite de données ?", "Data breach?")}
              <br />
              {t("Reprenez le contrôle.", "Take back control.")}
            </h1>
            <p>
              {t(
                "Décrivez les données exposées et obtenez un plan d’action personnalisé, par ordre de priorité.",
                "Describe the exposed data and get a personal checklist, ordered by priority.",
              )}
            </p>
            <div className="cta">
              <button
                onClick={() => document.getElementById("notice")?.focus()}
              >
                {t("Commencer", "Get started")} ↓
              </button>
              <button
                onClick={() => {
                  document.getElementById("steps")?.scrollIntoView();
                }}
              >
                {t("Comment ça marche ?", "How it works")}
              </button>
            </div>
          </div>
        ) : (
          <>
            <nav>
              {steps.map((s, i) => (
                <span key={i} aria-current={step === i ? "step" : undefined}>
                  <b>{i < step ? "✓" : i + 1}</b>
                  {s}
                </span>
              ))}
            </nav>
          </>
        )}
        {step === 0 && (
          <>
            {" "}
            <section id="start">
              {step === 0 && (
                <>
                  <TypedTitle
                    key={String(en)}
                    text={t("Tes données", "Your data")}
                  />
                  <p>
                    {t(
                      "Collez un extrait anonymisé ou essayez un des trois scénarios fictifs. Vous pourrez corriger la sélection avant de créer votre plan.",
                      "Paste a redacted excerpt or try one of three fictional scenarios. You can correct the matches before creating your plan.",
                    )}
                  </p>
                </>
              )}
              {hasWork && (
                <button onClick={() => move(1)}>
                  {t("Reprendre ma sélection", "Resume my review")} →
                </button>
              )}
              <Intake
                en={en}
                input={input}
                edit={edit}
                review={start}
                general={() => start([], [], true)}
              />
            </section>{" "}
            <div className="planDemo">
              <div>
                <small>{t("EXEMPLE FICTIF", "FICTIONAL EXAMPLE")}</small>
                <h2>{t("Le plan de Camille", "Camille’s plan")}</h2>
                <p>
                  {t(
                    "Camille vient de recevoir un avis de fuite. Son IBAN et ses coordonnées sont concernés. Voici le début de son plan après vérification.",
                    "Camille received a breach notice affecting bank and contact details. Here is the start of the plan after review.",
                  )}
                </p>
                <button
                  onClick={() => {
                    if (
                      (input || hasWork) &&
                      !confirm(
                        t(
                          "Remplacer la session par l’exemple fictif ?",
                          "Replace this session with the fictional example?",
                        ),
                      )
                    )
                      return;
                    select({
                      iban: "CONFIRMED_EXPOSURE",
                      email: "CONFIRMED_EXPOSURE",
                      phone: "CONFIRMED_EXPOSURE",
                    });
                    setFindings([]);
                    check([]);
                    setContext(initialContext);
                    setFirst("Camille");
                    edit("");
                    move(2);
                  }}
                >
                  {t("Explorer le plan complet", "Explore the full plan")} →
                </button>
              </div>
              <ol>
                {assess(en, ["iban", "email", "phone"], [], initialContext)
                  .actions.slice(0, 2)
                  .map((row) => (
                    <li key={row.id}>
                      <small>{row.priority}</small>
                      <h3>{row.title}</h3>
                      <p>{row.action}</p>
                    </li>
                  ))}
              </ol>
            </div>
            <Guide
              en={en}
              onChoose={(id) => {
                start(analyze(input), [
                  [
                    "iban",
                    "password",
                    "session",
                    "idcard",
                    "health",
                    "phone",
                    "email",
                  ][id],
                ]);
              }}
            />
            <aside id="faq">
              <h2>{t("Questions fréquentes", "Frequently asked questions")}</h2>
              <Questions en={en} />
              <div className="community">
                <h2>{t("Sous le capot", "Inside AfterLeak")}</h2>
                <p>
                  {t(
                    "Votre navigateur découpe le texte, repère les données et distingue les mentions incertaines. Après votre vérification, des règles locales organisent les actions. Aucun modèle distant ne reçoit votre message.",
                    "Your browser splits the notice into passages, identifies data and flags uncertainty. Local rules organize your actions after review. No remote model receives your notice.",
                  )}
                </p>
                <a href="https://github.com/enamont94/AfterLeak#architecture">
                  {t("Lire l’architecture", "Read about the architecture")}
                </a>{" "}
                ·{" "}
                <a href="https://github.com/enamont94/AfterLeak/blob/main/CONTRIBUTING.md">
                  {t(
                    "Contribuer avec un exemple fictif",
                    "Contribute a fictional example",
                  )}
                </a>
              </div>
            </aside>
          </>
        )}
        {step === 1 && (
          <Review
            {...{
              en,
              findings,
              choices,
              setChoices: select,
              context,
              setContext,
              first,
              setFirst,
            }}
            back={() => move(0)}
            next={() => move(2)}
          />
        )}
        {step === 2 && (
          <Results
            {...{
              en,
              name,
              confirmed,
              possible,
              excluded,
              uncertain,
              context,
              done,
              setDone: check,
            }}
            back={() => move(1)}
          />
        )}
        <footer>
          <a href="https://github.com/enamont94/AfterLeak/blob/main/PRIVACY.md">
            {t("Confidentialité", "Privacy")}
          </a>{" "}
          ·{" "}
          <a href="https://github.com/enamont94/AfterLeak/blob/main/SECURITY.md">
            {t("Sécurité", "Security")}
          </a>{" "}
          · MIT
          <br />
          {t(
            "Traitement local • Aucun compte • Aucune sauvegarde des réponses",
            "Local processing • No account • Answers are not saved",
          )}
          <br />
          {t(
            "Les mots-clés ne permettent pas de confirmer une fuite.",
            "Keywords cannot confirm a breach.",
          )}
          <br />
          {(step > 0 || input || hasWork) && (
            <button onClick={clear}>{t("Tout effacer", "Clear all")}</button>
          )}
        </footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => console.warn("Offline cache unavailable"));
