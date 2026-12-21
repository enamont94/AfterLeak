import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { rules, detect } from "./rules.ts";
import "./style.css";

function toggle(xs: number[], id: number) {
  return xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id];
}
function App() {
  const [en, language] = useState(false),
    [step, go] = useState(0),
    [input, edit] = useState(""),
    [ids, select] = useState<number[]>([]),
    [done, check] = useState<number[]>([]);
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const steps = [
    t("Notification", "Notice"),
    t("Vérification", "Review"),
    t("Plan d’action", "Action plan"),
  ];
  const tasks = [-1, ...rules.map((_, i) => i).filter((i) => ids.includes(i))];
  function move(n: number) {
    go(n);
    window.scrollTo(0, 0);
    requestAnimationFrame(() => document.querySelector("h1")?.focus());
  }
  function clear() {
    edit("");
    select([]);
    check([]);
    move(0);
  }
  return (
    <>
      <header>
        <strong>
          <svg width="32" height="36" viewBox="0 0 32 36" aria-hidden="true">
            <path fill="#165849" d="M1 6L16 0 31 6V16Q31 28 16 36Q1 28 1 16Z" />
            <path
              fill="none"
              stroke="#bcf58b"
              strokeWidth="4"
              d="M8 18l6 6 10-13"
            />
          </svg>
          AfterLeak
        </strong>
        <button
          onClick={() => {
            document.documentElement.lang = en ? "fr" : "en";
            language(!en);
          }}
        >
          {en ? "Français" : "English"}
        </button>
      </header>
      <main>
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
              t("Votre plan d’action", "Your action plan"),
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
                "Commencez par les actions urgentes. Enregistrez le plan avant de quitter cette page.",
                "Start with urgent actions. Save the plan before leaving this page.",
              ),
            ][step]
          }
        </p>
        <section>
          {step === 0 ? (
            <>
              <div className="row">
                <label htmlFor="notice">
                  {t("Message reçu", "Breach notice")}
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
                  "Collez ici le passage qui décrit les données exposées…",
                  "Paste the section describing the exposed data here…",
                )}
              />
              <small>
                {t(
                  "Retirez noms, codes et numéros personnels avant de coller.",
                  "Remove names, codes and personal numbers first.",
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
              {tasks.map((i) => (
                <label key={i} className="item">
                  <input
                    type="checkbox"
                    checked={done.includes(i)}
                    onChange={() => check(toggle(done, i))}
                  />
                  <div>
                    <small>
                      {i < 3
                        ? t("Maintenant", "Now")
                        : t("À surveiller", "Monitor")}{" "}
                      ·{" "}
                      {i === -1 ? t("Source", "Source") : rules[i][en ? 2 : 1]}
                    </small>
                    {i === -1
                      ? t(
                          "Ouvrez directement le site officiel de l’organisme pour vérifier l’incident et son périmètre. Évitez les liens du message.",
                          "Visit the organization’s official site directly to verify the incident and its scope. Avoid links in the message.",
                        )
                      : rules[i][en ? 4 : 3]}
                  </div>
                </label>
              ))}
              <div className="actions row">
                <button onClick={() => move(1)}>{t("Modifier", "Edit")}</button>
                <button className="primary" onClick={() => window.print()}>
                  {t("Imprimer / PDF", "Print / PDF")}
                </button>
              </div>
              <p className="sources">
                {t("Guides officiels (France)", "Official guidance (France)")} ·{" "}
                <a
                  href="https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles"
                  target="_blank"
                  rel="noreferrer"
                >
                  Cybermalveillance.gouv.fr ↗
                </a>{" "}
                ·{" "}
                <a
                  href="https://www.cnil.fr/fr/comment-reagir-face-une-usurpation-didentite"
                  target="_blank"
                  rel="noreferrer"
                >
                  CNIL ↗
                </a>
              </p>
            </>
          )}
        </section>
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
