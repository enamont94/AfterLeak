import { useState } from "react";
import { maxNotes, storageKey, type Case } from "./lib/case";
import { minPassphrase, seal } from "./lib/vault";
import { download, translate } from "./ui";
export function hasSavedCase() {
  try {
    return Boolean(localStorage.getItem(storageKey));
  } catch {
    return false;
  }
}
export function CaseFile({
  en,
  file,
  setFile,
  ours,
  onSaved,
  onExported,
  onDeleted,
}: {
  en: boolean;
  file: Case;
  setFile: (c: Case) => void;
  /** False when the copy already stored belongs to another case. */
  ours: boolean;
  onSaved: () => void;
  /** The current state is in an encrypted file. */
  onExported: () => void;
  onDeleted: () => void;
}) {
  const t = translate(en);
  const [pass, setPass] = useState("");
  const [status, setStatus] = useState("");
  const [saved, setSaved] = useState(hasSavedCase);
  const [busy, setBusy] = useState(false);
  async function encrypt(done: (sealed: string) => void, message: string) {
    if (pass.length < minPassphrase) {
      setStatus(
        t(
          `Choisissez une phrase d’au moins ${minPassphrase} caractères.`,
          `Choose a passphrase of at least ${minPassphrase} characters.`,
        ),
      );
      return;
    }
    setBusy(true);
    try {
      done(JSON.stringify(await seal(file, pass)));
      setStatus(message);
    } catch {
      setStatus(
        t(
          "Le navigateur a refusé l’enregistrement. Exportez plutôt un fichier.",
          "The browser refused to save. Export a file instead.",
        ),
      );
    }
    setBusy(false);
  }
  const when = new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
  });
  return (
    <div id="case">
      <label htmlFor="notes">{t("Notes personnelles", "Personal notes")}</label>
      <textarea
        id="notes"
        maxLength={maxNotes}
        // Cloud spell checkers would send what is typed.
        spellCheck={false}
        value={file.notes}
        placeholder={t(
          "Numéro de dossier, date d’appel, nom du service…",
          "Case number, call date, department…",
        )}
        onChange={(e) => setFile({ ...file, notes: e.target.value })}
      />
      {file.history.length > 0 && (
        <details>
          <summary>
            {t("Historique", "History")} ({file.history.length})
          </summary>
          <ol className="history">
            {[...file.history].reverse().map((h, i) => (
              <li key={i}>
                <time dateTime={h.at}>{when.format(new Date(h.at))}</time>{" "}
                {h.what}
              </li>
            ))}
          </ol>
        </details>
      )}
      <h3>{t("Garder ce dossier", "Keep this case")}</h3>
      <p>
        {t(
          "Sans action de votre part, tout disparaît à la fermeture de la page. Vous pouvez garder une copie chiffrée. La phrase secrète n’est jamais enregistrée : si vous l’oubliez, le dossier est perdu. Ordinateur partagé : exportez plutôt un fichier, pour que personne ne voie qu’un dossier existe ici.",
          "Unless you act, everything disappears when you close the page. You can keep an encrypted copy. The passphrase is never stored: if you forget it, the case is lost. Shared computer: export a file instead, so that nobody sees that a case exists here.",
        )}
      </p>
      <label htmlFor="passphrase">
        {t(
          `Phrase secrète (${minPassphrase} caractères minimum)`,
          `Passphrase (at least ${minPassphrase} characters)`,
        )}
      </label>
      <input
        id="passphrase"
        className="field"
        type="password"
        autoComplete="new-password"
        aria-describedby="case-status"
        value={pass}
        onChange={(e) => setPass(e.target.value)}
      />
      <div className="toolbar">
        <button
          disabled={busy}
          onClick={() =>
            encrypt(
              (sealed) => {
                download("AfterLeak-case.json", sealed, "application/json");
                onExported();
              },
              t("Fichier chiffré exporté.", "Encrypted file exported."),
            )
          }
        >
          {t("Exporter un fichier chiffré", "Export an encrypted file")}
        </button>
        <button
          disabled={busy}
          onClick={() => {
            if (
              hasSavedCase() &&
              !ours &&
              !confirm(
                t(
                  "Un autre dossier est déjà enregistré ici. Le remplacer définitivement ?",
                  "Another case is already saved here. Replace it permanently?",
                ),
              )
            )
              return;
            void encrypt(
              (sealed) => {
                localStorage.setItem(storageKey, sealed);
                setSaved(true);
                onSaved();
              },
              t(
                "Dossier chiffré enregistré dans ce navigateur. Enregistrez à nouveau après chaque changement.",
                "Encrypted case saved in this browser. Save again after each change.",
              ),
            );
          }}
        >
          {t("Enregistrer sur cet appareil", "Save on this device")}
        </button>
        {saved && (
          <button
            onClick={() => {
              if (
                !confirm(
                  t(
                    "Supprimer le dossier enregistré sur cet appareil ?",
                    "Delete the case saved on this device?",
                  ),
                )
              )
                return;
              localStorage.removeItem(storageKey);
              setSaved(false);
              onDeleted();
              setStatus(t("Dossier supprimé.", "Saved case deleted."));
            }}
          >
            {t("Supprimer la sauvegarde", "Delete saved copy")}
          </button>
        )}
      </div>
      <small id="case-status" role="status">
        {status}
      </small>
    </div>
  );
}
