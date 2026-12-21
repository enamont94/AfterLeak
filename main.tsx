import { Delivery } from "./Delivery";
import { displayName, planRows } from "./plan";
import { Brand, Wave } from "./Brand";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { rules, detect } from "./rules.ts";
import "./style.css";

function toggle(xs: number[], id: number) {
  return xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id];
}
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
  }
  const [step, go] = useState(0),
    [input, edit] = useState(""),
    [ids, select] = useState<number[]>([]),
    [done, check] = useState<number[]>([]);
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const [first, setFirst] = useState("");
  const name = displayName(first);
  if (!lang) return <Welcome choose={choose} />;
  const steps = [
    t("Notification", "Notice"),
    t("Vérification", "Review"),
    t("Plan d’action", "Action plan"),
  ];
  const rows = planRows(en, ids, done);
  const tasks = rows.map((r) => r.id);
  function move(n: number) {
    go(n);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.querySelector("h1")?.focus());
  }
  function clear() {
    setFirst("");
    edit("");
    select([]);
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
            <a
              href="#privacy"
              onClick={() =>
                document.getElementById("privacy")?.setAttribute("open", "")
              }
            >
              {t("Confidentialité", "Privacy")}
            </a>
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
            <Wave />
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
                  document.getElementById("help")?.scrollIntoView();
                  document.getElementById("help")?.setAttribute("open", "");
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
            <h1 tabIndex={-1}>
              {
                [
                  t("Vos données ont fuité ?", "Your data leaked?"),
                  t(
                    "Quelles données sont concernées ?",
                    "Which data was affected?",
                  ),
                  name
                    ? t("Plan pour " + name, name + "’s action plan")
                    : t("Votre plan d’action", "Your action plan"),
                ][step]
              }
            </h1>
            <p>
              {
                [
                  t(
                    "Repérez les données concernées et découvrez quoi faire en priorité.",
                    "Identify the affected data and decide what to do first.",
                  ),
                  t(
                    "Vérifiez les suggestions. Décochez les données que le message dit protégées et ajoutez les oublis.",
                    "Review suggestions. Uncheck data described as safe and add anything missed.",
                  ),
                  t(
                    "Cochez chaque action réalisée. Conservez votre progression par e-mail ou en PDF avant de quitter la page.",
                    "Check off completed actions. Save your progress by email or PDF before leaving.",
                  ),
                ][step]
              }
            </p>
          </>
        )}
        <section id="start">
          {step === 0 && (
            <>
              <TypedTitle
                key={String(en)}
                text={t("Tes données", "Your data")}
              />
              <p>
                {t(
                  "Décrivez les données concernées ou collez un extrait anonymisé. Un prénom seul ne permet pas de retrouver une fuite.",
                  "List affected data types or paste a redacted excerpt. A first name alone cannot identify a breach.",
                )}
              </p>
            </>
          )}
          {step === 0 ? (
            <>
              <div className="row">
                <label htmlFor="notice">
                  {t("Données exposées", "Exposed data")}
                </label>
                <button
                  disabled={!!input}
                  onClick={() =>
                    edit(
                      t(
                        "Exemple fictif • Les adresses e-mail et les numéros de téléphone ont été exposés. Les mots de passe et les accès au compte restent protégés.",
                        "Fictional example • Email addresses and phone numbers were exposed. Passwords and account access remain protected.",
                      ),
                    )
                  }
                >
                  {t("Essayer un exemple", "Try an example")}
                </button>
              </div>
              <textarea
                id="notice"
                autoComplete="off"
                spellCheck={false}
                value={input}
                maxLength={30000}
                onChange={(e) => edit(e.target.value)}
                placeholder={t(
                  "Ex. : adresse e-mail, téléphone, IBAN…",
                  "E.g. email address, phone number, IBAN…",
                )}
              />
              <small>
                {t(
                  "N’indiquez aucun nom, mot de passe ou numéro personnel.",
                  "Omit names, passwords and personal numbers.",
                )}{" "}
                {input.length}/30000
              </small>
              <div className="row actions">
                <button
                  onClick={() => {
                    select([]);
                    edit("");
                    move(1);
                  }}
                >
                  {t("Choisir manuellement", "Select manually")}
                </button>
                <button
                  className="primary"
                  disabled={!input.trim()}
                  onClick={() => {
                    select(detect(input));
                    edit("");
                    move(1);
                  }}
                >
                  {t("Analyser le message", "Analyze notice")} →
                </button>
              </div>
            </>
          ) : step === 1 ? (
            <>
              <label className="personal">
                {t(
                  "Prénom ou pseudo (facultatif)",
                  "First name or nickname (optional)",
                )}
                <input
                  className="field"
                  placeholder={t("Ex. Camille", "e.g. Alex")}
                  type="text"
                  maxLength={32}
                  autoComplete="off"
                  value={first}
                  onChange={(e) => setFirst(e.target.value)}
                />
              </label>
              <small>
                {t(
                  "Uniquement pour le titre du plan et du PDF. Exclu de l’e-mail par défaut.",
                  "Used in your web and PDF titles. Excluded from email by default.",
                )}
              </small>
              <h2 className="categories">
                {t("Données à retenir", "Data to include")}
              </h2>
              {!ids.length && (
                <p>
                  {t(
                    "Aucune sélection. Si vous avez un doute, consultez le plan général.",
                    "Nothing selected. If unsure, use the general plan.",
                  )}
                </p>
              )}
              {rules.map((r, i) => (
                <label className="item" key={i}>
                  <input
                    type="checkbox"
                    checked={ids.includes(i)}
                    onChange={() => select(toggle(ids, i))}
                  />
                  {en ? r[2] : r[1]}
                </label>
              ))}
              <div className="row actions">
                <button onClick={clear}>
                  {t("Recommencer", "Start over")}
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    check(done.filter((i) => tasks.includes(i)));
                    move(2);
                  }}
                >
                  {ids.length
                    ? t("Créer mon plan", "Create my plan")
                    : t("Plan général", "General plan")}{" "}
                  →
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="row" aria-live="polite">
                {t("Progression", "Progress")} · {done.length}/{tasks.length}
                <progress value={done.length} max={tasks.length} />
              </div>
              <Delivery en={en} rows={rows} name={name} />
              <h2 className="categories">
                {done.length === rows.length
                  ? t("Toutes les actions sont cochées", "All actions checked")
                  : t("Mes prochaines actions", "My next actions")}
              </h2>
              {rows.map(({ id, checked, priority, title, action }) => (
                <label key={id} className="item task">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => check(toggle(done, id))}
                  />
                  <div>
                    <small>
                      {priority} · {title}
                    </small>
                    {action}
                  </div>
                </label>
              ))}
              <button onClick={() => move(1)}>
                {t("Modifier ma sélection", "Edit selection")}
              </button>
              <p className="sources">
                {t("Guides officiels (France)", "Official guidance (France)")} ·{" "}
                <a
                  href="https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles"
                  target="_blank"
                  rel="noreferrer"
                >
                  Cybermalveillance.gouv.fr
                </a>{" "}
                ·{" "}
                <a
                  href="https://www.cnil.fr/fr/comment-reagir-face-une-usurpation-didentite"
                  target="_blank"
                  rel="noreferrer"
                >
                  CNIL
                </a>
              </p>
            </>
          )}
        </section>
        {step === 0 && (
          <aside>
            <details id="help">
              <summary>{t("Comment ça marche ?", "How does it work?")}</summary>
              {t(
                "AfterLeak repère les mots-clés du message. Vérifiez la sélection, retirez les données épargnées et créez votre liste d’actions. Vous pouvez aussi sélectionner les catégories manuellement.",
                "AfterLeak finds keywords. Review the selection, remove unaffected categories and create your checklist. You can also select categories manually.",
              )}
            </details>
            <details id="privacy">
              <summary>
                {t(
                  "Où vont mes informations ?",
                  "Where does my information go?",
                )}
              </summary>
              {t(
                "L’analyse se fait dans votre navigateur. Le texte est effacé du formulaire à la validation. Seule la langue est mémorisée. Le plan disparaît au rechargement. Si vous ouvrez un brouillon, le plan et le destinataire sont transmis à votre messagerie, qui peut les enregistrer. AfterLeak ne recherche pas votre adresse dans des bases de fuites.",
                "Analysis runs in your browser. The form clears on submission. Only language is saved. Reloading clears your plan. Opening a draft passes the plan and recipient to your mail app, which may store them. AfterLeak does not look up your email in breach databases.",
              )}
            </details>
          </aside>
        )}
        <footer>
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
          {(step > 0 || input) && (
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
