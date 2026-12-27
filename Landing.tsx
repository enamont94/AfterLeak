import { translate } from "./ui";
import { useEffect, useRef, useState } from "react";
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

export function How({ en }: { en: boolean }) {
  const t = translate(en);
  const steps = [
    [
      t("Comprenez", "Understand"),
      t(
        "AfterLeak repère les données citées. En cas de doute, il montre la phrase et vous laisse trancher.",
        "AfterLeak finds the data named in the message. When in doubt, it shows the sentence and lets you decide.",
      ),
    ],
    [
      t("Agissez", "Act"),
      t(
        "Trois actions d’abord, la suite ensuite. Chacune dit pourquoi, cite sa source et donne ses limites.",
        "Three actions first, the rest later. Each says why, cites its source and gives its limits.",
      ),
    ],
    [
      t("Suivez", "Follow up"),
      t(
        "Cochez, imprimez, ajoutez des rappels à votre agenda. Des courriers sont prêts à compléter.",
        "Tick, print, add reminders to your calendar. Letters are ready to fill in.",
      ),
    ],
  ];
  return (
    <div className="guide">
      <div id="steps">
        <h2>{t("Comment ça marche", "How it works")}</h2>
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
      <div className="boundaries">
        <h2>{t("Ce qui quitte votre appareil", "What leaves your device")}</h2>
        <p>
          {t(
            "Vos messages, vos fichiers et votre plan : jamais. Vérifiez-le : chargez la page, coupez Internet, puis collez votre message. Aucun compte, aucune publicité, aucune mesure d’audience.",
            "Your messages, files and plan: never. Check it yourself: load the page, go offline, then paste your message. No account, no ads, no analytics.",
          )}
        </p>
        <p>
          {t(
            "Deux vérifications facultatives contactent Have I Been Pwned, et seulement si vous cliquez. L’écran précise ce qui est transmis.",
            "Two optional checks contact Have I Been Pwned, and only if you click. The screen says exactly what is sent.",
          )}
        </p>
        <a
          href="https://github.com/enamont94/AfterLeak"
          target="_blank"
          rel="noreferrer"
        >
          {t("Examiner le code", "Inspect the code")} ↗
        </a>
      </div>
    </div>
  );
}

export function Questions({ en }: { en: boolean }) {
  const t = translate(en);
  const questions = [
    [
      t("Qui a fait AfterLeak, et pourquoi ?", "Who made AfterLeak, and why?"),
      t(
        "Une personne seule, en open source, pour aider les victimes de fuites à s’y retrouver. Le projet n’est lié ni à l’État, ni à une banque, ni à une assurance, et ne vend rien. Aucun spécialiste extérieur n’a encore relu ses conseils : chacun montre une page officielle à lire, ou dit que c’est un usage courant.",
        "One person, as open source, to help breach victims find their way. The project has no link with any government, bank or insurer, and sells nothing. No outside specialist has reviewed its advice yet: each item shows an official page to read, or says it is common practice.",
      ),
    ],
    [
      t("Pourquoi pas simplement ChatGPT ?", "Why not just use ChatGPT?"),
      t(
        "Si vous acceptez de lui confier votre message, une bonne IA conseille mieux : nos tests le montrent. Ici, le message reste sur votre appareil, les mêmes réponses donnent le même plan, et chaque action montre sa source ou dit qu’elle n’en a pas.",
        "If you are willing to give it your message, a good AI gives better advice: our tests show it. Here, the message stays on your device, the same answers give the same plan, and each action shows its source or says it has none.",
      ),
    ],
    [
      t("L’analyse est-elle fiable ?", "Is the analysis reliable?"),
      t(
        "Elle se trompe parfois, surtout sur les phrases ambiguës. Les résultats des tests, erreurs comprises, sont publiés avec le code. Relisez toujours la sélection avant de créer votre plan.",
        "It makes mistakes, especially with ambiguous wording. Test results, including errors, are published with the code. Always review the selection before creating your plan.",
      ),
    ],
    [
      t(
        "AfterLeak confirme-t-il une fuite ?",
        "Does AfterLeak confirm a breach?",
      ),
      t(
        "Non. Il explique ce qu’un message ou un catalogue public affirme. Seul l’organisme concerné peut confirmer ce qui vous touche.",
        "No. It explains what a message or public catalogue claims. Only the organization can confirm what affects you.",
      ),
    ],
    [
      t(
        "Pourquoi ne pas chercher mon e-mail ici ?",
        "Why can’t I search my email here?",
      ),
      t(
        "Cette recherche exige une clé payante et un serveur qui verrait votre adresse. Nous vous envoyons plutôt vers deux services reconnus et gratuits.",
        "That search needs a paid key and a server that would see your address. We send you to two recognized free services instead.",
      ),
    ],
    [
      t("Le site fonctionne-t-il hors ligne ?", "Does it work offline?"),
      t(
        "Oui, après une première visite, sauf les vérifications en ligne. L’import PDF fonctionne hors ligne s’il a déjà servi une fois.",
        "Yes, after a first visit, except the online checks. PDF import works offline once it has been used.",
      ),
    ],
    [
      t("Et hors de France ?", "What about outside France?"),
      t(
        "Les gestes de base valent partout. Des démarches propres existent pour la France, les États-Unis, le Royaume-Uni, le Canada et la Suisse. Ailleurs, le plan reste général et ses pages officielles sont souvent françaises ou britanniques.",
        "The basics apply everywhere. Specific steps exist for France, the United States, the United Kingdom, Canada and Switzerland. Elsewhere, the plan stays general and its official pages are often French or British.",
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
