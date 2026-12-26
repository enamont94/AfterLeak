import { translate } from "./ui";
/** Prints this card alone, to keep near the phone. */
function printCard() {
  const root = document.documentElement;
  root.dataset.print = "card";
  addEventListener("afterprint", () => delete root.dataset.print, {
    once: true,
  });
  window.print();
}
/**
 * The scam that follows a leak: a caller who knows true details. The card
 * lists the ones this person's data gives away, inside the action about it.
 */
export function Impostor({
  en,
  sure,
  maybe,
  suspect,
}: {
  en: boolean;
  /** Names of the data reported exposed, then of the uncertain data. */
  sure: string[];
  maybe: string[];
  suspect: boolean;
}) {
  const t = translate(en);
  const known = suspect ? [] : sure;
  const perhaps = suspect ? [...sure, ...maybe] : maybe;
  return (
    <div id="impostor">
      {known.length > 0 && (
        <p>
          {t("Un escroc peut connaître : ", "A scammer may know: ")}
          <strong className="named">{known.join(", ")}</strong>.
        </p>
      )}
      {perhaps.length > 0 && (
        <p>
          {t("Peut-être aussi : ", "Perhaps also: ")}
          {perhaps.join(", ")}.
        </p>
      )}
      <p>
        {t(
          "Donner ces détails ne prouve pas que l’appel vient de votre banque ou d’un service officiel.",
          "Quoting these details does not prove that the call comes from your bank or an official service.",
        )}
      </p>
      <blockquote className="say">
        {t(
          "« Je raccroche. Je rappelle moi-même le numéro officiel. »",
          "“I am hanging up. I will call the official number myself.”",
        )}
      </blockquote>
      <button className="screen-only" id="print-card" onClick={printCard}>
        {t("Imprimer cette fiche", "Print this card")}
      </button>
    </div>
  );
}
