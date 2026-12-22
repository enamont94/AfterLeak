import { useState } from "react";
import { allLetters, type LetterId } from "./lib/letters";
import { download, translate } from "./ui";
export type Drafts = Record<string, string>;
export function Letters({
  en,
  edited,
  edit,
}: {
  en: boolean;
  edited: Drafts;
  edit: (d: Drafts) => void;
}) {
  const t = translate(en);
  const letters = allLetters(en);
  const [id, pick] = useState<LetterId | "">("");
  const [status, setStatus] = useState("");
  const letter = letters.find((l) => l.id === id);
  const key = id + (en ? "-en" : "-fr");
  const body = edited[key] ?? letter?.body ?? "";
  const missing = (body.match(/\[[^\]\n]+\]/g) ?? []).length;
  return (
    <div id="letters" className="tools">
      <h2>{t("Modèles de courriers", "Letter templates")}</h2>
      <p>
        {t(
          "Complétez les crochets, puis envoyez vous-même. AfterLeak n’envoie rien. Les courriers ne sont pas gardés avec le dossier : copiez-les ou téléchargez-les.",
          "Fill in the brackets, then send it yourself. AfterLeak sends nothing. Letters are not kept with the case: copy or download them.",
        )}
      </p>
      <label className="scope">
        {t("Modèle", "Template")}
        <select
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
            {t("Référence : ", "Reference: ")}
            <a href={letter.source} target="_blank" rel="noreferrer">
              {new URL(letter.source).hostname.replace(/^www\./, "")}
            </a>
            .{" "}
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
        </>
      )}
    </div>
  );
}
