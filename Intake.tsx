import { useState } from "react";
import { rules, detect } from "./rules";
import { planRows } from "./plan";

export function Intake({
  en,
  input,
  edit,
  review,
}: {
  en: boolean;
  input: string;
  edit: (v: string) => void;
  review: (ids: number[]) => void;
}) {
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const samples = [
    [
      t("Banque", "Banking"),
      t(
        "Exemple fictif • Un accès non autorisé a exposé votre IBAN, votre adresse e-mail et votre numéro de téléphone.",
        "Fictional example • Unauthorized access exposed your IBAN, email address and phone number.",
      ),
    ],
    [
      t("Compte", "Account"),
      t(
        "Exemple fictif • Votre adresse e-mail et votre mot de passe ont été exposés lors d’un incident.",
        "Fictional example • Your email address and password were exposed during an incident.",
      ),
    ],
    [
      t("Identité", "Identity"),
      t(
        "Exemple fictif • Une copie de votre passeport et votre date de naissance ont été consultées. Vos mots de passe restent protégés.",
        "Fictional example • A copy of your passport and date of birth were accessed. Your passwords remain protected.",
      ),
    ],
  ];
  const [sample, setSample] = useState<number | null>(null);
  const demo = sample !== null;
  const value = demo ? samples[sample][1] : input;
  const matches = detect(value);
  const showingExample = !value.trim();
  const rows = planRows(
    en,
    showingExample ? detect(samples[0][1]) : matches,
    [],
  );
  return (
    <>
      <div
        className="presets"
        role="group"
        aria-label={t("Source du texte", "Text source")}
      >
        <button aria-pressed={!demo} onClick={() => setSample(null)}>
          {t("Mon message", "My notice")}
        </button>
        {samples.map(([label], i) => (
          <button
            key={i}
            aria-pressed={i === sample}
            onClick={() => setSample(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="intake">
        <div>
          <label htmlFor="notice">
            {demo
              ? t("Exemple fictif", "Fictional example")
              : t("Message anonymisé", "Redacted notice")}
          </label>
          <textarea
            id="notice"
            autoComplete="off"
            spellCheck={false}
            value={value}
            readOnly={demo}
            maxLength={30000}
            onChange={(e) => {
              setSample(null);
              edit(e.target.value);
            }}
            placeholder={samples[0][1]}
            aria-describedby="hint"
          />
          <small id="hint">
            {t(
              "Utilisez des catégories comme « IBAN ». Ne collez jamais de numéro réel, de nom ou de mot de passe.",
              "Use labels such as “IBAN”. Never paste an actual number, name or password.",
            )}
          </small>
          <div className="row">
            <small>{value.length} / 30 000</small>
            {value && (
              <button
                onClick={() => {
                  if (!demo) edit("");
                  setSample(null);
                }}
              >
                {demo ? t("Mon message", "My notice") : t("Effacer", "Clear")}
              </button>
            )}
          </div>
        </div>
        <div className="insight" aria-live="polite">
          <small>
            {showingExample
              ? t("APERÇU FICTIF · BANQUE", "SAMPLE PREVIEW · BANKING")
              : demo
                ? t("SIMULATION", "SIMULATION")
                : t("APERÇU LOCAL", "LOCAL PREVIEW")}
          </small>
          <h3>
            {showingExample
              ? t("Exemple de plan", "Sample plan")
              : matches.length
                ? t("À confirmer", "Review these matches")
                : t("Aucune correspondance", "No matches")}
          </h3>
          {showingExample || matches.length > 0 ? (
            <ul>
              {rows.slice(1).map((r) => (
                <li key={r.id}>{r.title}</li>
              ))}
            </ul>
          ) : (
            <p>
              {t(
                "Choisissez manuellement les données ou consultez le plan général.",
                "Choose categories manually or see the general plan.",
              )}
            </p>
          )}
          <p>
            {sample === 2
              ? t(
                  "Le message dit que les mots de passe sont protégés. Décochez « Mots de passe » et « Accès au compte » à l’étape suivante.",
                  "Passwords are safe in this example. Uncheck Passwords and Account access in the next step.",
                )
              : showingExample
                ? t(
                    "Essayez un scénario ci-dessus ou écrivez votre propre texte pour actualiser cet aperçu.",
                    "Try a scenario above or type your own text to update this preview.",
                  )
                : t(
                    "Les mots-clés peuvent aussi désigner des données épargnées. Vérifiez la sélection.",
                    "Keywords may refer to unaffected data. Check each selection.",
                  )}
          </p>
          <strong>
            {rows.length} {t("actions proposées", "suggested actions")}
          </strong>
        </div>
      </div>
      <div className="row actions">
        <button onClick={() => review([])}>
          {t("Choisir manuellement", "Select manually")}
        </button>
        <button
          className="primary"
          onClick={() =>
            review(showingExample ? detect(samples[0][1]) : matches)
          }
        >
          {showingExample
            ? t("Essayer le cas bancaire", "Try banking example")
            : t("Vérifier la sélection", "Review matches")}{" "}
          →
        </button>
      </div>
    </>
  );
}
