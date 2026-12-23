import { useState } from "react";
import { checked, laws, lawVersion } from "./lib/law";
import { allLetters, type LetterId } from "./lib/letters";
import type { SituationId } from "./lib/situation";
import type { Country } from "./risk";
import { download, translate } from "./ui";
export type Drafts = Record<string, string>;
export function Letters({
  en,
  law,
  setLaw,
  situation,
  facts,
  edited,
  edit,
}: {
  en: boolean;
  law: Country;
  setLaw: (law: Country) => void;
  situation: SituationId;
  facts: { bank: boolean; notice: boolean };
  edited: Drafts;
  edit: (d: Drafts) => void;
}) {
  const t = translate(en);
  const letters = allLetters(en, law, situation, facts);
  const rule = laws[law];
  const [id, pick] = useState<LetterId | "">("");
  const [status, setStatus] = useState("");
  const letter = letters.find((l) => l.id === id);
  // Drafts made before laws could be chosen keep their short key.
  const key = id + (law === "XX" ? "" : "-" + law) + (en ? "-en" : "-fr");
  const body = edited[key] ?? letter?.body ?? "";
  const missing = (body.match(/\[[^\]\n]+\]/g) ?? []).length;
  return (
    <div id="letters" className="tools">
      <h2>{t("Modèles de courriers", "Letter templates")}</h2>
      <p>
        {t(
          "Complétez les crochets, puis envoyez vous-même. AfterLeak n’envoie rien. Vos modifications restent dans le dossier.",
          "Fill in the brackets, then send it yourself. AfterLeak sends nothing. Your changes stay in the case.",
        )}
      </p>
      <label className="scope">
        {t(
          "Loi qui s’applique à l’organisme",
          "Law that applies to the organization",
        )}
        <select
          id="law"
          value={law}
          onChange={(e) => {
            setLaw(e.target.value as Country);
            setStatus("");
          }}
        >
          {(Object.keys(laws) as Country[]).map((k) => (
            <option key={k} value={k}>
              {laws[k].name[en ? 1 : 0]}
            </option>
          ))}
        </select>
      </label>
      <p>
        {rule.applies[en ? 1 : 0]}{" "}
        {t(
          "Votre langue et votre pays de résidence ne suffisent pas à la déterminer.",
          "Your language and country of residence are not enough to determine it.",
        )}
      </p>
      <label className="scope">
        {t("Modèle", "Template")}
        <select
          id="template"
          value={id}
          onChange={(e) => {
            pick(e.target.value as LetterId);
            setStatus("");
          }}
        >
          <option value="">{t("Choisir…", "Choose…")}</option>
          {letters.map((l) => (
            <option key={l.id} value={l.id}>
              {l.title}
            </option>
          ))}
        </select>
      </label>
      {letter && (
        <>
          <p>{letter.when}</p>
          <label htmlFor="letter">{letter.subject}</label>
          <textarea
            id="letter"
            spellCheck={false}
            value={body}
            onChange={(e) => {
              edit({ ...edited, [key]: e.target.value });
              setStatus("");
            }}
          />
          <small>
            {missing
              ? t(
                  missing + " champ(s) à compléter.",
                  missing + " field(s) to complete.",
                )
              : t(
                  "Tous les champs sont complétés.",
                  "All fields are complete.",
                )}{" "}
            {t(
              "Ce modèle n’est pas un conseil juridique.",
              "This template is not legal advice.",
            )}
          </small>
          <div className="toolbar">
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    letter.subject + "\n\n" + body,
                  );
                  setStatus(t("Courrier copié.", "Letter copied."));
                } catch {
                  const area =
                    document.querySelector<HTMLTextAreaElement>("#letter");
                  area?.focus();
                  area?.select();
                  setStatus(
                    t(
                      "Copiez le texte sélectionné.",
                      "Copy the selected text.",
                    ),
                  );
                }
              }}
            >
              {t("Copier", "Copy")}
            </button>
            <button
              onClick={() =>
                download(
                  "AfterLeak-" + letter.id + ".txt",
                  letter.subject + "\n\n" + body,
                )
              }
            >
              {t("Télécharger (.txt)", "Download (.txt)")}
            </button>
          </div>
          <small role="status">{status}</small>
          {rule.references.length > 0 && (
            <details>
              <summary>{t("Références légales", "Legal references")}</summary>
              <ul>
                {rule.references.map((r) => (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noreferrer">
                      {r.text[en ? 1 : 0]}
                    </a>{" "}
                    ·{" "}
                    {r.seen === "page"
                      ? t("page officielle lue", "official page read")
                      : t(
                          "vérifié sur un extrait officiel seulement",
                          "checked on an official extract only",
                        )}
                  </li>
                ))}
              </ul>
              <small>
                {t("Référentiel ", "Reference ")}
                {lawVersion} · {t("consulté le ", "checked on ")}
                {checked}
              </small>
            </details>
          )}
        </>
      )}
    </div>
  );
}
