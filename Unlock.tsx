import { useRef, useState } from "react";
import { restore, storageKey, type Case } from "./lib/case";
import { open } from "./lib/vault";
import { translate } from "./ui";
/** Reopen a saved or exported case. Nothing is read before the user asks. */
export function Unlock({
  en,
  saved,
  resume,
  forget,
}: {
  en: boolean;
  saved: boolean;
  /** `stored`: it is the case saved in this browser, not an exported file. */
  resume: (c: Case, stored: boolean) => void;
  forget: () => void;
}) {
  const t = translate(en);
  const picker = useRef<HTMLInputElement>(null);
  const [raw, setRaw] = useState<string>();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <details className="unlock" open={saved || undefined}>
      <summary>
        {saved
          ? t(
              "Un dossier chiffré vous attend sur cet appareil",
              "An encrypted case is saved on this device",
            )
          : t("Reprendre un dossier exporté", "Resume an exported case")}
      </summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const field = e.currentTarget.elements.namedItem(
            "unlock",
          ) as HTMLInputElement;
          const source =
            raw ?? (saved ? localStorage.getItem(storageKey) : null);
          if (!source) {
            setStatus(
              t("Choisissez d’abord le fichier.", "Choose the file first."),
            );
            return;
          }
          setBusy(true);
          try {
            resume(
              restore(await open(JSON.parse(source), field.value)),
              raw === undefined,
            );
          } catch (error) {
            setStatus(
              (error as Error).message === "passphrase"
                ? t(
                    "Phrase incorrecte ou fichier altéré.",
                    "Wrong passphrase or damaged file.",
                  )
                : t(
                    "Ce fichier n’est pas un dossier AfterLeak.",
                    "This file is not an AfterLeak case.",
                  ),
            );
          } finally {
            setBusy(false);
          }
          field.value = "";
        }}
      >
        <div className="toolbar">
          <button type="button" onClick={() => picker.current?.click()}>
            {raw
              ? t("Fichier choisi", "File selected")
              : t("Choisir un fichier", "Choose a file")}
          </button>
          <input
            ref={picker}
            type="file"
            hidden
            accept=".json,application/json"
            aria-label={t("Dossier exporté", "Exported case")}
            onChange={async (e) => {
              const chosen = e.target.files?.[0];
              if (!chosen) return;
              if (chosen.size > 2_500_000) {
                setStatus(t("Fichier trop volumineux.", "File too large."));
                return;
              }
              setRaw(await chosen.text());
              setStatus("");
            }}
          />
          {saved && (
            <button
              type="button"
              onClick={() => {
                if (
                  confirm(
                    t(
                      "Supprimer définitivement ce dossier ?",
                      "Permanently delete this case?",
                    ),
                  )
                )
                  forget();
              }}
            >
              {t("Supprimer", "Delete")}
            </button>
          )}
        </div>
        <label htmlFor="unlock">{t("Phrase secrète", "Passphrase")}</label>
        <input
          id="unlock"
          name="unlock"
          className="field"
          type="password"
          autoComplete="off"
          aria-describedby="unlock-status"
          aria-invalid={!!status}
        />
        <button className="primary" aria-disabled={busy}>
          {t("Ouvrir le dossier", "Open the case")}
        </button>{" "}
        <small id="unlock-status" role="status">
          {status}
        </small>
      </form>
    </details>
  );
}
