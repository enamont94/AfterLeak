import { translate } from "./ui";
import React, { useState } from "react";
import { draft, report, type Row } from "./plan";
export function Delivery({
  en,
  rows,
  name,
  situation,
  details,
}: {
  en: boolean;
  rows: Row[];
  name: string;
  /** What the plan rests on, so that a shared plan never overstates it. */
  situation: string;
  /** Country, data, risks, limits and sources. In the file only: an email
   *  keeps to the actions. */
  details: string;
}) {
  const t = translate(en);
  const [email, setEmail] = useState("");
  const [include, consent] = useState(false);
  const [status, setStatus] = useState("");
  const [open, expand] = useState(false);
  const preview = React.useRef<HTMLTextAreaElement>(null);
  const { body, subject } = report(en, rows, include ? name : "", situation);
  const uri = draft(email, subject, body);
  React.useEffect(() => {
    setStatus("");
  }, [body, email]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setStatus("copied");
    } catch {
      preview.current?.focus();
      preview.current?.select();
      setStatus("manual");
    }
  }
  return (
    <div className="delivery">
      <div className="row actions">
        <button
          className="primary"
          aria-expanded={open}
          aria-controls="delivery"
          onClick={() => {
            expand(!open);
            if (!open)
              requestAnimationFrame(() =>
                document
                  .getElementById("delivery")
                  ?.querySelector("input")
                  ?.focus(),
              );
          }}
        >
          {t("Plan par e-mail", "Email plan")} {open ? "−" : "+"}
        </button>
        <button onClick={() => window.print()}>
          {t("Imprimer / PDF", "Print / PDF")}
        </button>
        <a
          download="AfterLeak.txt"
          href={
            "data:text/plain;charset=utf-8," +
            encodeURIComponent(body + "\n\n" + details)
          }
        >
          {t("Télécharger (.txt)", "Download (.txt)")}
        </a>
      </div>
      <div hidden={!open} id="delivery">
        <h2>{t("Partager mon plan", "Share my plan")}</h2>
        <p>
          {t(
            "Le brouillon contient les actions et votre progression. Ces éléments peuvent révéler les données concernées. La notification d’origine en est exclue. Utilisez une messagerie sûre et vérifiez le destinataire avant l’envoi.",
            "The draft contains your actions and progress. These may reveal affected categories. The original notice is excluded. Use a secure mailbox and check the recipient before sending.",
          )}
        </p>
        <label>
          {t("Destinataire (facultatif)", "Recipient (optional)")}
          <input
            className="field"
            type="email"
            placeholder="name@example.com"
            autoComplete="off"
            spellCheck={false}
            value={email}
            maxLength={254}
            aria-invalid={!uri}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {!uri && (
          <small role="alert">
            {t(
              "Vérifiez l’adresse ou laissez le champ vide pour la saisir dans votre messagerie.",
              "Check the address or leave it blank to enter it in your mail app.",
            )}
          </small>
        )}
        {name && (
          <label className="item">
            <input
              type="checkbox"
              checked={include}
              onChange={() => consent(!include)}
            />
            {t(
              "Inclure mon prénom dans le texte partagé et le fichier TXT",
              "Include my first name in shared text and TXT downloads",
            )}
          </label>
        )}
        <label>
          {t("Aperçu du message", "Message preview")}
          <textarea ref={preview} readOnly spellCheck={false} value={body} />
        </label>
        {uri && uri.length > 1800 && (
          <small>
            {t(
              "Le brouillon est long. Pour éviter une coupure dans votre messagerie, copiez le plan ou joignez le fichier TXT vous-même.",
              "This draft is long. To avoid truncation in your mail app, copy the plan or attach the TXT file yourself.",
            )}
          </small>
        )}
        <div className="row">
          <button onClick={copy}>{t("Copier le plan", "Copy plan")}</button>
          <button
            className="primary"
            disabled={!uri}
            onClick={() => {
              if (uri) {
                setStatus("draft");
                window.location.href = uri;
              }
            }}
          >
            {t("Ouvrir ma messagerie", "Open mail app")}
          </button>
        </div>
        {typeof navigator.share === "function" && (
          <button
            onClick={async () => {
              try {
                await navigator.share({ title: subject, text: body });
              } catch (e) {
                if ((e as Error).name !== "AbortError") setStatus("fallback");
              }
            }}
          >
            {t("Partager avec une autre application", "Share with another app")}
          </button>
        )}
        <small role="status">
          {status === "copied"
            ? t("Plan copié.", "Plan copied.")
            : status === "manual"
              ? t("Copiez le texte sélectionné.", "Copy the selected text.")
              : status === "draft" || status === "fallback"
                ? t(
                    "Finalisez l’envoi dans votre messagerie. Si rien ne s’ouvre ou si le texte est tronqué, copiez le plan complet.",
                    "Finish sending in your mail app. If nothing opens or the draft is incomplete, copy the full plan.",
                  )
                : t(
                    "L’envoi se fait dans votre messagerie. Vous pouvez aussi copier le plan pour votre webmail.",
                    "Send from your mail app or copy the plan into your webmail.",
                  )}
        </small>
      </div>
    </div>
  );
}
