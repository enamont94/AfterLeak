import { useEffect, useMemo, useRef, useState } from "react";
import type { Analysis } from "./lib/analysis";
import { analyseAway, closeAnalysis } from "./lib/background";
import type { Proposal } from "./lib/proposal";
import {
  close,
  remove,
  install,
  installed,
  readLocally,
  type ReaderProblem,
} from "./lib/local-model";
import { total } from "./reader-files";
import { unwrap } from "./lib/spans";
import type { Signal } from "./lib/authenticity";
import { doubt, levels, wording, type Wording } from "./lib/wording";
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
const problems: Record<ImportError | "nothing", [string, string]> = {
  nothing: [
    "Collez d’abord le message reçu, ou importez-le.",
    "First paste the message you received, or import it.",
  ],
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
    "Le lecteur PDF n’a pas pu se charger. Vérifiez la connexion, fermez puis rouvrez AfterLeak, ou copiez le texte.",
    "The PDF reader could not load. Check your connection, close and reopen AfterLeak, or copy the text.",
  ],
};
const readerProblems: Record<ReaderProblem, [string, string]> = {
  network: [
    "Le téléchargement a échoué. Réessayez, ou continuez sans : l’analyse simple vous posera plus de questions.",
    "The download failed. Try again, or continue without it: the simple analysis will ask you more questions.",
  ],
  damaged: [
    "Le fichier reçu ne correspond pas à celui attendu. Il n’a pas été utilisé.",
    "The file received is not the expected one. It was not used.",
  ],
  failed: [
    "Le lecteur ne fonctionne pas sur cet appareil. L’analyse simple prend le relais.",
    "The reader does not work on this device. The simple analysis takes over.",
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
  review: (ids: Proposal[], suspect: boolean, unread: string[]) => void;
}) {
  const t = translate(en);
  const file = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<
    "" | "loading" | "done" | "cut" | "nothing" | ImportError
  >("");
  // The automatic check misses most scams: the person’s own reading counts.
  const [asks, setAsks] = useState(false);
  const [drag, setDrag] = useState(false);
  const [reader, setReader] = useState<
    "absent" | "loading" | "present" | "reading" | ReaderProblem
  >("absent");
  const [share, setShare] = useState(0);
  useEffect(() => {
    void installed().then((yes) => yes && setReader("present"));
    return () => {
      close();
      closeAnalysis();
    };
  }, []);
  // What the rules read, for the exact text on screen.
  const [seen, setSeen] = useState<{
    input: string;
    mail: Mail | undefined;
    analysis?: Analysis;
  }>();
  useEffect(() => {
    if (!input.trim()) return setSeen(undefined);
    const stale = new AbortController();
    const wait = setTimeout(
      () =>
        void analyseAway({ text: input, mail }, stale.signal).then(
          (analysis) => setSeen({ input, mail, analysis }),
          () => stale.signal.aborted || setSeen({ input, mail }),
        ),
      60,
    );
    return () => {
      clearTimeout(wait);
      stale.abort();
    };
  }, [input, mail]);
  const current = seen?.input === input && seen.mail === mail;
  const stuck = current && !seen.analysis;
  // The wording model loads with the first message, not with the page.
  const [words, setWords] = useState<Wording>();
  const typed = Boolean(input.trim());
  // On a phone the result sits below the screen: a paste or an example that
  // seems to do nothing loses people. Typing never moves the page.
  const result = useRef<HTMLDivElement>(null);
  const jump = useRef(false);
  useEffect(() => {
    if (!jump.current || !seen || seen.input !== input) return;
    jump.current = false;
    result.current?.scrollIntoView({
      block: "nearest",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  }, [seen, input]);
  useEffect(() => {
    if (!typed || words) return;
    let here = true;
    import("./lib/wording-data").then(
      (m) => here && setWords(m.default),
      // The other signs still work without it.
      () => undefined,
    );
    return () => {
      here = false;
    };
  }, [typed, words]);
  const tone = useMemo(
    () => (words && typed ? wording(input, words) : undefined),
    [input, typed, words],
  );
  const size = Math.round(total / 1e6);
  async function download() {
    setShare(0);
    setReader("loading");
    try {
      await install(setShare);
      setReader("present");
    } catch (problem) {
      setReader(problem as ReaderProblem);
    }
  }
  async function proceed() {
    if (!input.trim()) {
      setState("nothing");
      return document.getElementById("notice")?.focus();
    }
    let readings;
    // Someone quick may get here before the reader was found on the device.
    if (reader === "present" || (reader === "absent" && (await installed()))) {
      setReader("reading");
      try {
        readings = await readLocally(unwrap(input));
      } catch (problem) {
        setReader(problem as ReaderProblem);
      }
    }
    try {
      const { proposals, unread } =
        !readings && current && seen.analysis
          ? seen.analysis
          : await analyseAway({ text: input, mail, readings });
      review(proposals, suspect, unread);
    } catch {
      if (readings) setReader("present");
      setSeen({ input, mail });
    }
  }
  const proposals = seen?.analysis?.proposals ?? [];
  const found = proposals.filter((p) => !p.cited);
  const signals = seen?.analysis?.signals ?? [];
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
    [
      t("Santé", "Health"),
      t(
        "Exemple fictif. Un tiers a consulté votre nom, votre date de naissance, votre numéro de Sécurité sociale et le nom de votre mutuelle. Vos données bancaires ne sont pas concernées. Nous ignorons encore si vos ordonnances ont été copiées.",
        "Fictional example. A third party viewed your name, date of birth, Social Security number and health insurer. Your bank details were not affected. We do not know yet whether your prescriptions were copied.",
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
  const caution = doubt(signals, tone);
  const warnings = caution === "likely";
  const doubtful = caution === "doubtful";
  const suspect = warnings || asks;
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
          onPaste={() => (jump.current = true)}
          onChange={(e) => {
            setMail(undefined);
            setState("");
            if (!e.target.value.trim()) setAsks(false);
            edit(e.target.value);
          }}
          placeholder={t(
            "Exemple : « Un accès non autorisé a exposé votre IBAN et votre adresse e-mail… »",
            "Example: “Unauthorized access exposed your bank details and email address…”",
          )}
          aria-describedby="hint notice-status"
          aria-invalid={state === "nothing" || undefined}
        />
        {input.length >= maxText && (
          <p role="alert">
            {t(
              "Limite de 30 000 caractères atteinte : la fin n’est pas analysée. Collez plutôt la partie qui cite les données.",
              "30,000-character limit reached: the end is not analyzed. Paste the part that names the data instead.",
            )}
          </p>
        )}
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
        {input && (
          <button
            onClick={() => {
              setMail(undefined);
              setState("");
              setAsks(false);
              edit("");
            }}
          >
            {t("Effacer le texte", "Clear text")}
          </button>
        )}
      </div>
      {!input && (
        <div className="samples">
          <p id="samples">
            {t(
              "Pas envie de coller votre message ? Voyez d’abord avec un exemple fictif :",
              "Not ready to paste your message? Try a fictional example first:",
            )}
          </p>
          <div className="toolbar" role="group" aria-labelledby="samples">
            {samples.map(([label, text]) => (
              <button
                key={label}
                className="sample"
                onClick={() => {
                  setMail(undefined);
                  setState("");
                  jump.current = true;
                  edit(text);
                  document.getElementById("notice")?.focus();
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
      <p
        id="notice-status"
        role="status"
        className={state in problems ? "problem" : "status"}
      >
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
        <div className="insight" ref={result} aria-busy={!current}>
          <h3 role="status">
            {stuck
              ? t(
                  "Texte trop complexe à analyser",
                  "Text too complex to analyze",
                )
              : !seen
                ? t("Lecture en cours…", "Reading…")
                : found.length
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
                <li key={r.id} data-status={r.check ? "UNKNOWN" : r.status}>
                  {category(r.id, en)}
                  {reader !== "present" && reader !== "reading" && (
                    <>
                      {" · "}
                      {r.check
                        ? t("à confirmer", "to confirm")
                        : labels[r.status][en ? 1 : 0]}
                    </>
                  )}
                </li>
              ))}
            </ul>
          ) : stuck ? (
            <p className="problem">
              {t(
                "L’analyse a été arrêtée : rien n’en est conclu. Un vrai courrier ne la bloque presque jamais : méfiez-vous de ce message. Collez seulement le passage qui cite les données, ou choisissez-les à la main.",
                "The analysis was stopped: nothing is concluded from it. A real letter hardly ever does this: be wary of this message. Paste only the passage that names the data, or pick the data by hand.",
              )}
            </p>
          ) : !seen ? null : (
            <p>
              {t(
                "Cela ne signifie pas que rien n’a fuité. Continuez pour choisir les données vous-même.",
                "This does not mean nothing leaked. Continue to pick the data yourself.",
              )}
            </p>
          )}
          <details className="authenticity" data-doubt={caution} open>
            <summary>
              {warnings
                ? t(
                    "Prudence : ce message peut être une arnaque",
                    "Caution: this message may be a scam",
                  )
                : doubtful
                  ? t(
                      "Un doute subsiste : vérifiez avant d’agir",
                      "There is some doubt: check before you act",
                    )
                  : t(
                      "Ce message est-il authentique ?",
                      "Is this message genuine?",
                    )}
            </summary>
            {doubtful && (
              <p>
                {t(
                  "Sa formulation ressemble en partie à celle d’arnaques connues. De vrais messages y ressemblent aussi : ce n’est pas une preuve.",
                  "Its wording partly resembles known scams. Genuine messages can look like this too: it is not proof.",
                )}
              </p>
            )}
            {!warnings && !doubtful && (
              <p>
                {t(
                  "Aucun signe d’arnaque repéré, mais cela ne prouve rien : une arnaque bien écrite peut passer sans alerte.",
                  "No scam sign found, but that proves nothing: a well-written scam can go unnoticed.",
                )}
              </p>
            )}
            {tone !== undefined && tone >= levels.likely && (
              <p>
                {t(
                  "Sa formulation ressemble à celle d’arnaques connues. Ce n’est pas une preuve.",
                  "Its wording resembles known scams. This is not proof.",
                )}
              </p>
            )}
            {signals.length > 0 && caution !== "none" && (
              <ul className="signals">
                {signals.map((s) => (
                  <li key={s.id}>
                    {signalText[s.id][en ? 1 : 0]}
                    {s.detail && <q>{s.detail}</q>}
                  </li>
                ))}
              </ul>
            )}
            <label className="item">
              <input
                type="checkbox"
                id="asks"
                checked={asks}
                onChange={(e) => setAsks(e.target.checked)}
              />
              {t(
                "Ce message me demande de payer, de rappeler, d’envoyer un code ou de remplir des informations.",
                "This message asks me to pay, call back, send a code or fill in information.",
              )}
            </label>
            {asks && !warnings && (
              <p role="status" className="problem">
                {t(
                  "Méfiez-vous : c’est le but de la plupart des arnaques. N’y répondez pas avant d’avoir vérifié auprès de l’organisme.",
                  "Be careful: this is what most scams want. Do not respond until you have checked with the organization.",
                )}
              </p>
            )}
            <p>
              {t(
                "AfterLeak ne peut pas authentifier un message, même sans signe suspect. N’utilisez ni ses liens ni ses numéros. Ouvrez vous-même le site officiel de l’organisme, ou appelez un numéro que vous connaissez déjà.",
                "AfterLeak cannot authenticate a message, even when nothing looks wrong. Do not use its links or phone numbers. Open the organization’s official site yourself, or call a number you already know.",
              )}
            </p>
          </details>
          <details
            className="reader"
            id="reader"
            open={reader !== "absent" || undefined}
          >
            <summary>
              {t(
                "Lecture plus précise (facultatif)",
                "More precise reading (optional)",
              )}
            </summary>
            {reader === "present" || reader === "reading" ? (
              <>
                <p role="status">
                  {reader === "reading"
                    ? t("Lecture en cours…", "Reading…")
                    : t(
                        "Lecture précise activée sur cet appareil.",
                        "Precise reading is on for this device.",
                      )}
                </p>
                {reader === "present" && (
                  <button
                    id="remove-reader"
                    onClick={() =>
                      void remove().then((gone) => gone && setReader("absent"))
                    }
                  >
                    {t(
                      `Supprimer le lecteur (${size} Mo)`,
                      `Delete the reader (${size} MB)`,
                    )}
                  </button>
                )}
              </>
            ) : (
              <>
                <p>
                  {t(
                    `Télécharge un lecteur de ${size} Mo, une seule fois. Il lit le texte sur votre appareil, même sans Internet. Votre message n’est jamais envoyé.`,
                    `Downloads a ${size} MB reader, once. It reads the text on your device, even offline. Your message is never sent.`,
                  )}
                </p>
                {reader === "loading" ? (
                  <progress
                    aria-label={t("Téléchargement", "Download")}
                    max={1}
                    value={share}
                  />
                ) : (
                  <button onClick={() => void download()}>
                    {t(`Télécharger (${size} Mo)`, `Download (${size} MB)`)}
                  </button>
                )}
                <p
                  role="status"
                  className={reader in readerProblems ? "problem" : "status"}
                >
                  {reader in readerProblems
                    ? readerProblems[reader as ReaderProblem][en ? 1 : 0]
                    : ""}
                </p>
              </>
            )}
          </details>
        </div>
      )}
      <div className="row actions">
        <button onClick={() => review([], suspect, [])}>
          {t("Choisir les données à la main", "Pick the data by hand")}
        </button>
        <button
          className="primary"
          disabled={reader === "reading"}
          onClick={() => void proceed()}
        >
          {t("Vérifier le résultat", "Review the result")} →
        </button>
      </div>
    </div>
  );
}
