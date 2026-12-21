import { useEffect, useRef, useState } from "react";
import { rules } from "./rules";
import "./landing.css";

export function Current({ en }: { en: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, pause] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const clock = useRef(0);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => pause(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      last = 0,
      visible = false,
      w = 0,
      h = 0;
    function paint() {
      if (!ctx) return;
      const t = clock.current;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "white";
      const mobile = w < 760,
        spacing = Math.max(mobile ? 5 : 7, w / 265);
      // Project successive rows of a rippling surface onto the hero.
      for (let x = 0; x < w; x += spacing) {
        const u = x / w,
          edge = Math.abs(2 * u - 1),
          f = Math.pow(edge, 1.35);
        const base = mobile ? 0.89 - 0.08 * f : 0.91 - 0.31 * f;
        const swell =
          Math.sin(u * 11 + t * 0.61) * 0.12 +
          Math.cos(u * 6 - t * 0.43) * 0.071;
        const rows = mobile ? 18 : 36;
        for (let r = 0; r < rows; r++) {
          const z = r / (rows - 1);
          const y =
            h *
            (base +
              (mobile ? 0.21 : f + 0.12) * swell +
              (z - 0.5) * (mobile ? 0.16 : 0.26) +
              (0.032 + f * (mobile ? 0.02 : 0.1)) *
                Math.sin(z * 4.6 + u * 13 - t * 0.68));
          const fade = Math.sin(Math.PI * z);
          const a =
            (0.14 + 0.7 * f) *
            fade *
            (0.65 + 0.35 * Math.cos(z * 8 + u * 18 + t));
          const size =
            0.85 + 1.6 * z + 0.65 * Math.sin(u * 26 - t * 1.6 + z * 2);
          ctx.globalAlpha = Math.max(0, Math.min(1, a));
          ctx.fillRect(x, y, size, size);
        }
      }
    }
    const tick = (now: number) => {
      if (now - last >= 32) {
        clock.current += Math.min(now - last, 55) / 1000;
        last = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    };
    function sync() {
      cancelAnimationFrame(frame);
      if (!paused && visible && !document.hidden)
        frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      const scale = Math.min(2, devicePixelRatio);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      paint();
    });
    resize.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [paused]);
  const label = paused
    ? en
      ? "Play animation"
      : "Animer le fond"
    : en
      ? "Pause animation"
      : "Suspendre l’animation";
  return (
    <>
      <canvas ref={ref} aria-hidden="true" className="current" />
      <button
        className="motion"
        title={label}
        aria-label={label}
        onClick={() => pause(!paused)}
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
          <path
            d={paused ? "M3 1L15 8L3 15Z" : "M3 2H6V14H3ZM10 2H13V14H10Z"}
          />
        </svg>
      </button>
    </>
  );
}

export function Guide({
  en,
  onChoose,
}: {
  en: boolean;
  onChoose: (id: number) => void;
}) {
  const [id, pick] = useState(0);
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const steps = [
    [
      t("Décrivez la fuite", "Describe the breach"),
      t(
        "Collez le passage utile en masquant vos identifiants, ou choisissez les catégories à la main.",
        "Paste a redacted excerpt or choose the data types manually.",
      ),
    ],
    [
      t("Vérifiez la sélection", "Review the matches"),
      t(
        "Un message peut préciser que vos mots de passe sont protégés. Décochez alors cette catégorie.",
        "A notice may say passwords were safe. If so, uncheck that category.",
      ),
    ],
    [
      t("Suivez le plan", "Follow your plan"),
      t(
        "Cochez les actions réalisées et gardez une copie en PDF, en texte ou dans votre messagerie.",
        "Tick off completed actions and keep a PDF, text or email copy.",
      ),
    ],
  ];
  return (
    <div className="guide">
      <div id="steps">
        <h2>
          {t(
            "De la notification au plan d’action",
            "From notice to action plan",
          )}
        </h2>
        <ol>
          {steps.map(([title, copy], i) => (
            <li key={i}>
              <code>0{i + 1}</code>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </div>
      <div id="examples">
        <h2>
          {t(
            "Que faire selon les données exposées ?",
            "What can you do about exposed data?",
          )}
        </h2>
        <p>
          {t(
            "Explorez les sept catégories. Sélectionnez-en une pour voir un exemple de recommandation.",
            "Explore the seven categories. Select one to preview an action.",
          )}
        </p>
        <div className="explorer">
          <div
            className="options"
            role="group"
            aria-label={t("Catégories", "Categories")}
          >
            {rules.map((r, i) => (
              <button key={i} aria-pressed={i === id} onClick={() => pick(i)}>
                {r[en ? 2 : 1]}
              </button>
            ))}
          </div>
          <article>
            <div aria-live="polite">
              <code>
                {id < 3 ? t("MAINTENANT", "NOW") : t("À SURVEILLER", "MONITOR")}{" "}
                / 0{id + 1}
              </code>
              <h3>{rules[id][en ? 2 : 1]}</h3>
              <p>{rules[id][en ? 4 : 3]}</p>
            </div>
            <button onClick={() => onChoose(id)}>
              {t("Partir de cet exemple", "Start with this example")} →
            </button>
          </article>
        </div>
      </div>
      <div className="boundaries">
        <h2>
          {t("Ce qui reste sur votre appareil", "What stays on your device")}
        </h2>
        <p>
          {t(
            "Le navigateur analyse votre texte et construit votre plan. AfterLeak ne garde que votre choix de langue. Un rechargement efface vos réponses.",
            "Your browser processes the text and builds the plan. AfterLeak only remembers your language. Reloading clears your answers.",
          )}
        </p>
        <p>
          {t(
            "Si vous partagez le plan, votre messagerie ou l’application choisie peut en conserver une copie. La notification d’origine est exclue.",
            "If you share the plan, your chosen app may keep a copy. The original notice is excluded.",
          )}
        </p>
        <a
          href="https://github.com/enamont94/AfterLeak"
          target="_blank"
          rel="noreferrer"
        >
          {t("Examiner le code sur GitHub", "Inspect the code on GitHub")} ↗
        </a>
      </div>
    </div>
  );
}

export function Questions({ en }: { en: boolean }) {
  const t = (fr: string, eng: string) => (en ? eng : fr);
  const questions = [
    [
      t(
        "Puis-je rechercher mon nom ou mon e-mail ?",
        "Can I look up my name or email?",
      ),
      t(
        "AfterLeak ne consulte aucune base de données de fuites. Le prénom facultatif sert uniquement à personnaliser votre plan.",
        "AfterLeak does not query breach databases. Your optional first name only personalizes the plan.",
      ),
    ],
    [
      t(
        "Je n’ai pas reçu de notification. Que faire ?",
        "What if I have no notice?",
      ),
      t(
        "Utilisez « Choisir manuellement ». Si vous ignorez quelles données sont touchées, laissez tout décoché et ouvrez le plan général.",
        "Choose “Select manually”. If the affected data is unknown, leave all boxes unchecked and open the general plan.",
      ),
    ],
    [
      t("L’analyse confirme-t-elle la fuite ?", "Does this confirm a breach?"),
      t(
        "Non. Les suggestions reposent sur des mots-clés. Confirmez le périmètre auprès de l’organisme concerné et corrigez la sélection avant de créer le plan.",
        "No. Suggestions rely on keywords. Check the scope with the organization and correct the selection before creating a plan.",
      ),
    ],
    [
      t(
        "Comment recevoir le plan par e-mail ?",
        "How do I get the plan by email?",
      ),
      t(
        "Ouvrez « Plan par e-mail » depuis le résultat. Relisez le brouillon puis envoyez-le depuis votre messagerie. Vous pouvez aussi copier le texte.",
        "Choose “Email plan” from the results. Review the draft, then send it in your mail app. You can also copy the text.",
      ),
    ],
    [
      t("Le site fonctionne-t-il hors ligne ?", "Does it work offline?"),
      t(
        "Après un premier chargement en ligne et la mise en cache des fichiers, rouvrez la même adresse dans le même navigateur. L’envoi d’e-mails et les liens externes nécessitent une connexion.",
        "Once the first online visit has cached the app, reopen the same URL in the same browser. Sending email and external links require a connection.",
      ),
    ],
  ];
  return (
    <>
      {questions.map(([q, a], i) => (
        <details key={i}>
          <summary>{q}</summary>
          {a}
        </details>
      ))}
      <div className="refs">
        <h3>
          {t(
            "Ressources officielles en France",
            "Official resources in France",
          )}
        </h3>
        <a
          href="https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles"
          target="_blank"
          rel="noreferrer"
        >
          Cybermalveillance.gouv.fr ↗
        </a>
        <a
          href="https://www.cnil.fr/fr/comment-reagir-face-une-usurpation-didentite"
          target="_blank"
          rel="noreferrer"
        >
          CNIL ↗
        </a>
      </div>
      <button
        className="back"
        onClick={() => document.getElementById("notice")?.focus()}
      >
        {t("Revenir à l’analyse", "Back to analysis")} ↑
      </button>
    </>
  );
}
