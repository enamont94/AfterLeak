import { useMemo, useRef, useState } from "react";
import { analyze, type Finding } from "./engine";
import { inspect, type Signal } from "./lib/authenticity";
import type { Mail } from "./lib/eml";
import { FileProblem, maxText, readFile, type ImportError } from "./lib/files";
import { category, labels, translate } from "./ui";

const signalText: Record<Signal["id"], [string, string]> = {
  "requests-data": [
    "Le message vous demande de fournir des données. Un avis de fuite n’en a pas besoin.",
    "The message asks you for data. A breach notice does not need it.",
  ],
  urgency: [
    "Le ton est pressant ou menaçant.",
    "The tone is urgent or threatening.",
  ],
  payment: [
    "Le message parle d’un gain, d’un remboursement ou d’un paiement.",
    "The message mentions a gain, refund or payment.",
  ],
  "link-mismatch": [
    "Un lien affiche une adresse et en ouvre une autre.",
    "A link shows one address and opens another.",
  ],
  "link-foreign": [
    "Un lien mène vers un autre site que celui de l’expéditeur. C’est fréquent, mais vérifiez-le.",
    "A link leads to a different site from the sender’s. This is common, but check it.",
  ],
  "link-odd": [
    "Un lien utilise une adresse IP ou un nom de site trompeur.",
    "A link uses an IP address or a misleading site name.",
  ],
  "link-lookalike": [
    "Une adresse imite le nom d’un service connu.",
    "An address imitates a well-known service.",
  ],
  "link-short": [
    "Un lien raccourci cache sa destination.",
    "A shortened link hides its destination.",
  ],
  click: [
    "Le message vous invite à cliquer ou à scanner un code. Passez plutôt par le site officiel.",
    "The message invites you to click or scan a code. Use the official site instead.",
  ],
  "sender-name": [
    "Le nom affiché contient une autre adresse que celle de l’expéditeur.",
    "The displayed name shows a different address from the sender’s.",
  ],
  "sender-checks": [
    "Votre messagerie n’a pas pu valider l’expéditeur.",
    "Your mail service could not validate the sender.",
  ],
  "reply-to": [
    "Les réponses partiraient vers un autre domaine que celui de l’expéditeur.",
    "Replies would go to a different domain from the sender’s.",
  ],
  "free-mail": [
    "L’expéditeur utilise une messagerie grand public.",
    "The sender uses a consumer mailbox.",
  ],
  attachment: [
    "Le message contient une pièce jointe. AfterLeak ne l’a pas ouverte.",
    "The message has an attachment. AfterLeak did not open it.",
  ],
};
const problems: Record<ImportError, [string, string]> = {
  "too-large": [
    "Le fichier dépasse 5 Mo. Copiez plutôt le passage utile.",
    "The file exceeds 5 MB. Copy the relevant passage instead.",
  ],
  type: [
    "Format non pris en charge. Utilisez un fichier TXT, PDF ou EML.",
    "Unsupported format. Use a TXT, PDF or EML file.",
  ],
  empty: [
    "Aucun texte trouvé. Un document scanné ne contient que des images : recopiez le passage utile.",
    "No text found. A scanned document only holds images: type out the relevant passage.",
  ],
  protected: [
    "Ce PDF est protégé par un mot de passe. Ouvrez-le, puis copiez le texte.",
    "This PDF is password-protected. Open it, then copy the text.",
  ],
  unreadable: [
    "Le fichier est illisible. Copiez le texte à la main.",
    "The file cannot be read. Copy the text by hand.",
  ],
  offline: [
    "Le lecteur PDF n’a pas pu se charger. Reconnectez-vous ou copiez le texte.",
    "The PDF reader could not load. Reconnect or copy the text.",
  ],
};
export function Intake({
  en,
  input,
  edit,
  mail,
  setMail,
  review,
}: {
  en: boolean;
  input: string;
  edit: (v: string) => void;
  mail: Mail | undefined;
  setMail: (m: Mail | undefined) => void;
  review: (ids: Finding[], suspect: boolean) => void;
}) {
  const t = translate(en);
  const file = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<
    "" | "loading" | "done" | "cut" | ImportError
  >("");
  const [drag, setDrag] = useState(false);
  const found = useMemo(() => analyze(input), [input]);
  const signals = useMemo(() => inspect(input, mail), [input, mail]);
  const samples: [string, string][] = [
    [
      t("Banque", "Banking"),
      t(
        "Exemple fictif. Un accès non autorisé a exposé votre IBAN, votre adresse e-mail et votre numéro de téléphone. Vos mots de passe ne sont pas concernés.",
        "Fictional example. Unauthorized access exposed your IBAN, email address and phone number. Your passwords were not affected.",
      ),
    ],
    [
      t("Compte", "Account"),
      t(
        "Exemple fictif. Votre adresse e-mail et votre mot de passe ont été copiés lors d’un incident.",
        "Fictional example. Your email address and password were copied during an incident.",
      ),
    ],
    [
      t("Message suspect", "Suspicious message"),
      t(
        "Exemple fictif. Suite à une fuite de données, confirmez votre mot de passe et votre numéro de carte bancaire sous 24 heures, sinon votre compte sera suspendu.",
        "Fictional example. Following a data breach, confirm your password and card number within 24 hours or your account will be suspended.",
      ),
    ],
  ];
  async function load(chosen?: File | null) {
    if (!chosen) return;
    setState("loading");
    try {
      const result = await readFile(chosen);
      edit(result.text);
      setMail(result.mail);
      setState(result.truncated ? "cut" : "done");
    } catch (e) {
      setState(e instanceof FileProblem ? e.code : "unreadable");
    }
    if (file.current) file.current.value = "";
  }
  const warnings = signals.filter((s) => s.severity === "warning").length;
  return (
    <div id="notice-panel">
      <p>
        {t(
          "Collez le message ou importez le fichier. L’analyse se fait sur votre appareil.",
          "Paste the message or import the file. Analysis happens on your device.",
        )}
      </p>
      <div
        className={"drop" + (drag ? " over" : "")}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          setDrag(false);
          void load(e.dataTransfer.files[0]);
        }}
      >
        <label htmlFor="notice">{t("Votre notification", "Your notice")}</label>
        <textarea
          id="notice"
          autoComplete="off"
          spellCheck={false}
          value={input}
          maxLength={maxText}
          onChange={(e) => {
            setMail(undefined);
            setState("");
            edit(e.target.value);
          }}
          placeholder={t(
            "Exemple : « Un accès non autorisé a exposé votre IBAN et votre adresse e-mail… »",
            "Example: “Unauthorized access exposed your bank details and email address…”",
          )}
          aria-describedby="hint"
        />
        <small id="hint">
          {t(
            "Masquez vos numéros et mots de passe : seul le nom de la donnée compte.",
            "Hide your numbers and passwords: only the type of data matters.",
          )}
        </small>
      </div>
      <div className="toolbar">
        <button onClick={() => file.current?.click()} id="import">
          {t("Importer TXT, PDF ou EML", "Import TXT, PDF or EML")}
        </button>
        <input
          ref={file}
          type="file"
          hidden
          accept=".txt,.pdf,.eml,text/plain,application/pdf,message/rfc822"
          aria-label={t("Fichier de notification", "Notice file")}
          onChange={(e) => void load(e.target.files?.[0])}
        />
        {!input &&
          samples.map(([label, text]) => (
            <button
              key={label}
              className="sample"
              onClick={() => {
                setMail(undefined);
                setState("");
                edit(text);
                document.getElementById("notice")?.focus();
              }}
            >
              {t("Exemple : ", "Example: ")}
              {label}
            </button>
          ))}
        {input && (
          <button
            onClick={() => {
              setMail(undefined);
              setState("");
              edit("");
            }}
          >
            {t("Effacer le texte", "Clear text")}
          </button>
        )}
      </div>
      <p role="status" className={state in problems ? "problem" : "status"}>
        {state === "loading"
          ? t("Lecture du fichier…", "Reading the file…")
          : state === "done"
            ? t(
                "Fichier lu sur votre appareil. Relisez le texte avant de continuer.",
                "File read on your device. Check the text before continuing.",
              )
            : state === "cut"
              ? t(
                  "Document long : seul le début est analysé (30 000 caractères ou 20 pages).",
                  "Long document: only the beginning is analyzed (30,000 characters or 20 pages).",
                )
              : state
                ? problems[state][en ? 1 : 0]
                : ""}
      </p>
      {input.trim() && (
        <div className="insight">
          <h3 role="status">
            {found.length
              ? found.length === 1
                ? t("1 donnée repérée", "1 data type found")
                : t(
                    found.length + " données repérées",
                    found.length + " data types found",
                  )
              : t("Aucune donnée reconnue", "No data recognized")}
          </h3>
          {found.length ? (
            <ul>
              {found.map((r) => (
                <li key={r.id} data-status={r.status}>
                  {category(r.id, en)} · {labels[r.status][en ? 1 : 0]}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {t(
                "Cela ne signifie pas que rien n’a fuité. Continuez pour choisir les données vous-même.",
                "This does not mean nothing leaked. Continue to pick the data yourself.",
              )}
            </p>
          )}
          <details className="authenticity" open>
            <summary>
              {warnings
                ? t(
                    "Prudence : ce message peut être une arnaque",
                    "Caution: this message may be a scam",
                  )
                : t(
                    "Ce message est-il authentique ?",
                    "Is this message genuine?",
                  )}
            </summary>
            {!warnings && (
              <p>
                {t(
                  "Aucun signe d’arnaque repéré. Cela ne prouve pas que le message est vrai : beaucoup d’arnaques passent inaperçues.",
                  "No scam sign found. That does not prove the message is real: many scams go unnoticed.",
                )}
              </p>
            )}
            {signals.length > 0 && (
              <ul className="signals">
                {signals.map((s) => (
                  <li key={s.id}>
                    {signalText[s.id][en ? 1 : 0]}
                    {s.detail && <q>{s.detail}</q>}
                  </li>
                ))}
              </ul>
            )}
            <p>
              {t(
                "AfterLeak ne peut pas authentifier un message, même sans signe suspect. N’utilisez ni ses liens ni ses numéros. Ouvrez vous-même le site officiel de l’organisme, ou appelez un numéro que vous connaissez déjà.",
                "AfterLeak cannot authenticate a message, even when nothing looks wrong. Do not use its links or phone numbers. Open the organization’s official site yourself, or call a number you already know.",
              )}
            </p>
          </details>
        </div>
      )}
      <div className="row actions">
        <button onClick={() => review([], warnings > 0)}>
          {t("Choisir les données à la main", "Pick the data by hand")}
        </button>
        <button
          className="primary"
          onClick={() => {
            if (input.trim()) review(found, warnings > 0);
            else document.getElementById("notice")?.focus();
          }}
        >
          {t("Vérifier le résultat", "Review the result")} →
        </button>
      </div>
    </div>
  );
}
