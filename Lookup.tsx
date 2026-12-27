import { useEffect, useRef, useState } from "react";
import type { Proposal } from "./lib/proposal";
import { breaches, passwords, type Breach, type Failure } from "./providers";
import { breachFindings, mapClasses, searchBreaches } from "./providers/hibp";
import { category, translate } from "./ui";

const failures: Record<Failure, [string, string]> = {
  disabled: ["Ce service est désactivé ici.", "This service is disabled here."],
  offline: ["Vous êtes hors ligne.", "You are offline."],
  timeout: ["Le service ne répond pas.", "The service is not responding."],
  "rate-limited": [
    "Trop de demandes. Réessayez dans quelques secondes.",
    "Too many requests. Try again in a few seconds.",
  ],
  unavailable: [
    "Le service est injoignable.",
    "The service cannot be reached.",
  ],
  invalid: [
    "Le service a renvoyé une réponse inattendue.",
    "The service returned an unexpected answer.",
  ],
};
export function Lookup({
  en,
  review,
  replace,
}: {
  en: boolean;
  review: (findings: Proposal[], origin: string) => void;
  /** Plan for a password found in a public list. The password is not passed. */
  replace: () => void;
}) {
  const t = translate(en);
  const [query, setQuery] = useState("");
  const [state, setState] = useState<"" | "loading" | Failure>("");
  const [all, setAll] = useState<Breach[]>();
  const [asked, setAsked] = useState("");
  const [picked, pick] = useState<Breach>();
  const [personal, setPersonal] = useState(false);
  const found = all && asked ? searchBreaches(all, asked) : [];
  async function search() {
    if (query.trim().length < 2) return;
    pick(undefined);
    setPersonal(false);
    if (!all) {
      setState("loading");
      const answer = await breaches.catalogue();
      if (!answer.ok) {
        setState(answer.reason);
        return;
      }
      setAll(answer.data);
    }
    setState("");
    setAsked(query.trim());
  }
  const title = useRef<HTMLHeadingElement>(null);
  // The list disappears with the choice: keep keyboard users in place.
  useEffect(() => title.current?.focus(), [picked]);
  const mapped = picked && mapClasses(picked);
  return (
    <div id="lookup">
      <h3>{t("1. Votre adresse e-mail", "1. Your email address")}</h3>
      <p>
        {t(
          "Ces services reconnus, mais non officiels, la cherchent dans les fuites connues. Vous la saisissez chez eux : AfterLeak ne la voit pas.",
          "These well-known, unofficial services look it up in known breaches. You enter it on their site: AfterLeak never sees it.",
        )}
      </p>
      <div className="toolbar">
        <a
          className="button"
          href={breaches.personalSearch}
          target="_blank"
          rel="noreferrer"
        >
          Have I Been Pwned ↗
        </a>
        <a
          className="button"
          href="https://monitor.mozilla.org/"
          target="_blank"
          rel="noreferrer"
        >
          Mozilla Monitor ↗
        </a>
      </div>
      <p className="limit">
        <b className="plain">{t("Aucun résultat ?", "No result?")}</b>{" "}
        {t(
          "Cela ne prouve pas l’absence de fuite. Beaucoup d’incidents, surtout français, n’y figurent jamais.",
          "This does not prove that nothing leaked. Many incidents, especially outside the US, are never listed.",
        )}
      </p>
      <h3>{t("2. Un organisme", "2. A company")}</h3>
      <p>
        {t(
          "Retrouvez une fuite connue par le nom du site, puis transformez-la en plan d’action.",
          "Find a known breach by site name, then turn it into an action plan.",
        )}
      </p>
      <form
        className="searchbar"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <label htmlFor="company">
          {t("Nom ou site de l’organisme", "Company name or site")}
        </label>
        <div>
          <input
            id="company"
            className="field"
            type="text"
            autoComplete="off"
            maxLength={80}
            placeholder="Adobe"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="primary" disabled={state === "loading"}>
            {all
              ? t("Chercher", "Search")
              : t(
                  "Télécharger la liste et chercher",
                  "Download list and search",
                )}
          </button>
        </div>
        <small>
          {all
            ? t(
                all.length + " fuites chargées. La recherche reste locale.",
                all.length + " breaches loaded. Searching stays local.",
              )
            : t(
                "Ce bouton télécharge la liste publique de Have I Been Pwned. Ce site verra votre adresse IP, mais pas votre recherche.",
                "This button downloads the public list from Have I Been Pwned. That site will see your IP address, but not your search.",
              )}
        </small>
      </form>
      <div role="status">
        {state === "loading" && (
          <p>{t("Téléchargement de la liste…", "Downloading the list…")}</p>
        )}
        {!state && !picked && found.length > 0 && (
          <p>
            {found.length === 1
              ? t("1 fuite trouvée.", "1 breach found.")
              : t(
                  found.length + " fuites trouvées.",
                  found.length + " breaches found.",
                )}
          </p>
        )}
        {state && state !== "loading" && (
          <p className="problem">
            {failures[state][en ? 1 : 0]}{" "}
            {t(
              "Le reste d’AfterLeak fonctionne : choisissez « Je souhaite me protéger ».",
              "The rest of AfterLeak still works: choose “I want to protect myself”.",
            )}
          </p>
        )}
        {!state && asked && !found.length && (
          <p className="problem">
            {t(
              `Aucune fuite répertoriée pour « ${asked} ». L’incident peut exister sans figurer dans cette liste.`,
              `No listed breach for “${asked}”. An incident may exist without being on this list.`,
            )}
          </p>
        )}
      </div>
      {!picked && found.length > 0 && (
        <ul className="hits">
          {found.map((b) => (
            <li key={b.id}>
              <button onClick={() => pick(b)}>
                <span>{b.title}</span>
                <small>
                  {b.date}
                  {b.domain && " · " + b.domain}
                </small>
              </button>
            </li>
          ))}
        </ul>
      )}
      {picked && mapped && (
        <article className="breach">
          <h4 tabIndex={-1} ref={title}>
            {picked.title} · {picked.date}
          </h4>
          {(picked.fabricated || picked.spamList || !picked.verified) && (
            <p className="problem">
              {picked.fabricated
                ? t(
                    "La source considère ces données comme probablement fabriquées.",
                    "The source considers this data probably fabricated.",
                  )
                : picked.spamList
                  ? t(
                      "Il s’agit d’une liste de démarchage, pas du piratage d’un service.",
                      "This is a spam list, not a hacked service.",
                    )
                  : t(
                      "La source n’a pas pu vérifier cette fuite.",
                      "The source could not verify this breach.",
                    )}
            </p>
          )}
          {picked.sensitive && (
            <p>
              {t(
                "Fuite sensible : la recherche publique par e-mail ne l’affiche pas.",
                "Sensitive breach: public email searches do not show it.",
              )}
            </p>
          )}
          <p>
            {t("Données citées : ", "Data listed: ")}
            {mapped.ids.map((id) => category(id, en)).join(", ") ||
              t("aucune catégorie reconnue", "no recognized category")}
            .
          </p>
          {mapped.other.length > 0 && (
            <p className="limit">
              {t("Hors du plan : ", "Outside the plan: ")}
              <span lang="en" className="plain">
                {mapped.other.join(", ")}
              </span>
              .
            </p>
          )}
          <label className="item">
            <input
              type="checkbox"
              checked={personal}
              onChange={() => setPersonal(!personal)}
            />
            {t(
              "J’ai la confirmation que mon compte est concerné",
              "I have confirmation that my account is affected",
            )}
          </label>
          <small>
            {t("Source : ", "Source: ")}
            <a href={breaches.homepage} target="_blank" rel="noreferrer">
              Have I Been Pwned
            </a>
            , CC BY 4.0
            {picked.added && t(", ajoutée le ", ", added ") + picked.added}
          </small>
          <div className="row actions">
            <button onClick={() => pick(undefined)}>
              {t("Autre fuite", "Another breach")}
            </button>
            <button
              className="primary"
              onClick={() =>
                review(
                  breachFindings(picked, personal),
                  picked.title + " · " + picked.date,
                )
              }
            >
              {t("Préparer mon plan", "Prepare my plan")} →
            </button>
          </div>
        </article>
      )}
      <PasswordCheck en={en} replace={replace} />
    </div>
  );
}

function PasswordCheck({ en, replace }: { en: boolean; replace: () => void }) {
  const t = translate(en);
  const [result, setResult] = useState<number | "loading" | Failure | "">("");
  return (
    <details className="password-check">
      <summary>
        {t(
          "3. Un mot de passe circule-t-il ?",
          "3. Is a password in circulation?",
        )}
      </summary>
      <form
        className="searchbar"
        autoComplete="off"
        onSubmit={async (e) => {
          e.preventDefault();
          // Read once from the field and clear it: never kept in state.
          const field = e.currentTarget.elements.namedItem(
            "candidate",
          ) as HTMLInputElement;
          const value = field.value;
          field.value = "";
          if (!value) return;
          setResult("loading");
          const answer = await passwords.count(value);
          setResult(answer.ok ? answer.data : answer.reason);
        }}
      >
        <label htmlFor="candidate">
          {t("Mot de passe à vérifier", "Password to check")}
        </label>
        <div>
          <input
            id="candidate"
            name="candidate"
            className="field"
            type="password"
            autoComplete="off"
            aria-describedby="candidate-hint"
          />
          <button className="primary" disabled={result === "loading"}>
            {t("Vérifier", "Check")}
          </button>
        </div>
        <small id="candidate-hint">
          {t(
            "Votre navigateur calcule une empreinte et n’en envoie que 5 caractères sur 40 à Pwned Passwords. Votre mot de passe ne quitte pas l’appareil. Par prudence, préférez un ancien mot de passe.",
            "Your browser computes a hash and sends only 5 of its 40 characters to Pwned Passwords. Your password never leaves the device. To be careful, prefer an old password.",
          )}
        </small>
      </form>
      <p role="status">
        {result === "loading"
          ? t("Vérification…", "Checking…")
          : typeof result === "number"
            ? result
              ? t(
                  `Ce mot de passe apparaît ${result.toLocaleString("fr-FR")} fois dans des fuites connues. Ne l’utilisez plus.`,
                  `This password appears ${result.toLocaleString("en-GB")} times in known breaches. Stop using it.`,
                )
              : t(
                  "Ce mot de passe n’est pas dans cette liste. Cela ne prouve pas qu’il est sûr.",
                  "This password is not on this list. That does not prove it is safe.",
                )
            : result && failures[result][en ? 1 : 0]}
      </p>
      {typeof result === "number" && result > 0 && (
        <>
          <p>
            {t(
              "Cela ne veut pas dire que votre compte a été ouvert : une autre personne a pu choisir le même mot de passe. Mais des robots l’essaient sur de nombreux sites.",
              "This does not mean your account was opened: someone else may have chosen the same password. But bots try it on many websites.",
            )}
          </p>
          <button id="password-plan" className="primary" onClick={replace}>
            {t("Voir comment le remplacer", "See how to replace it")} →
          </button>
          <small>
            {t(
              "Le mot de passe n’est pas transmis au plan.",
              "The password is not passed to the plan.",
            )}
          </small>
        </>
      )}
      {result === 0 && (
        <p>
          {t(
            "Gardez-le seulement s’il est long et ne sert qu’à un seul compte.",
            "Only keep it if it is long and used for a single account.",
          )}
        </p>
      )}
    </details>
  );
}
