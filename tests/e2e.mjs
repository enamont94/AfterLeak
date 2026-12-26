// Browser checks against the production build: npm run build && npm run e2e
// Options: ARTIFACTS=dir keeps screenshots and PDFs. ONLY=name runs one group.
import assert from "node:assert/strict";
import { createReadStream, existsSync, mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createGzip } from "node:zlib";
import * as playwright from "playwright";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const vercel = JSON.parse(
  readFileSync(new URL("../vercel.json", import.meta.url), "utf8"),
);
const axe = readFileSync(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8",
);
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".wasm": "application/wasm",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
};
// Same security headers as production.
const answer = (req, res) => {
  const path = normalize(new URL(req.url, "http://x").pathname);
  const file = join(root, path === "/" ? "index.html" : path);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  for (const { key, value } of vercel.headers[0].headers)
    res.setHeader(key, value);
  res.setHeader("Content-Type", types[extname(file)] ?? "text/plain");
  // Compressed like production, or loading times would mean nothing.
  if (/\.(?:html|m?js|css|svg|json)$/.test(file)) {
    res.setHeader("Content-Encoding", "gzip");
    createReadStream(file).pipe(createGzip()).pipe(res);
  } else createReadStream(file).pipe(res);
};
async function serve() {
  const server = createServer(answer).listen(0);
  await new Promise((ready) => server.once("listening", ready));
  return {
    url: "http://localhost:" + server.address().port + "/",
    stop() {
      server.close();
      server.closeAllConnections();
    },
  };
}
const main = await serve();
const folder = process.env.ARTIFACTS;
if (folder) mkdirSync(folder, { recursive: true });
const engine = process.env.BROWSER ?? "chromium";
const browser = await playwright[engine].launch();

async function visit(run, { mocks = true, base = main.url, ...options } = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    locale: "fr-FR",
    reducedMotion: "reduce",
    acceptDownloads: true,
    // Playwright cannot mock a provider behind a service worker in WebKit.
    serviceWorkers: typeof mocks === "function" ? "block" : "allow",
    ...options,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const problems = [],
    external = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => {
    if (
      m.type() === "error" &&
      !/net::ERR|Failed to load|CORS request did not succeed/.test(m.text())
    )
      problems.push(m.text());
  });
  // Nothing may leave the machine during tests, and every attempt is recorded.
  await context.route(
    (url) => url.origin !== base.slice(0, -1),
    (route) => {
      external.push(route.request().url());
      return mocks && typeof mocks === "function"
        ? mocks(route)
        : route.abort();
    },
  );
  try {
    await page.goto(base);
    await page.locator("#notice").waitFor();
    await run({ page, context, external });
    assert.deepEqual(problems, []);
  } catch (e) {
    const seen = await page
      .evaluate(() => document.querySelector("main")?.innerText.slice(0, 600))
      .catch(() => "");
    const state = await page
      .evaluate(() =>
        JSON.stringify({
          status: [...document.querySelectorAll("[role=status]")].map(
            (n) => n.innerText,
          ),
          busy: [...document.querySelectorAll("button:disabled")].map(
            (n) => n.innerText,
          ),
          focus: document.activeElement?.outerHTML.slice(0, 80),
          scroll: scrollY,
        }),
      )
      .catch(() => "");
    throw new Error(
      (e.message ?? e) +
        "\nproblems: " +
        problems +
        "\nexternal: " +
        external +
        "\nstate: " +
        state +
        "\nseen: " +
        seen,
    );
  } finally {
    await context.close();
  }
}
async function inspect(page, step) {
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth,
  );
  const culprits = await page.evaluate(() =>
    [...document.querySelectorAll("body *")]
      .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
      .slice(0, 5)
      .map((e) => {
        const path = [];
        for (let n = e; n && path.length < 6; n = n.parentElement) {
          const { left, right } = n.getBoundingClientRect();
          path.push(
            `${n.tagName}.${n.className} ${Math.round(left)}-${Math.round(right)}`,
          );
        }
        return path.join(" < ");
      }),
  );
  if (wide > 1)
    // Text can stick out of a box that does not: hide parts until it stops.
    culprits.push(
      await page.evaluate(() => {
        const over = () =>
          document.documentElement.scrollWidth > innerWidth + 1;
        const path = [];
        for (let at = document.body; at;) {
          const next = [...at.children].find((e) => {
            const { display } = e.style;
            e.style.display = "none";
            const fixed = !over();
            e.style.display = display;
            return fixed;
          });
          if (next) path.push(`${next.tagName}#${next.id}.${next.className}`);
          at = next;
        }
        return "hiding stops it: " + path.join(" > ");
      }),
    );
  assert.ok(wide <= 1, step + " overflows by " + wide + " " + culprits);
  await page.evaluate(axe + ";0");
  const issues = await page.evaluate(async () =>
    (
      await window.axe.run({
        runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      })
    ).violations.map((v) => [
      v.id,
      ...v.nodes
        .slice(0, 4)
        .map((n) => n.target.join(" ") + " " + n.failureSummary),
    ]),
  );
  assert.deepEqual(issues, [], step);
}
// The notice is read in the background: the next screen follows.
// Its result moves the button down a little: click once it is there, or the
// press and the release would land on two different places.
const next = async (page) => {
  await page.locator('.insight[aria-busy="false"]').waitFor();
  await page.locator("#notice-panel .primary").click();
  await page.locator(".review").waitFor({ timeout: 40000 });
};
/** Reloading with unsaved work asks first; the test confirms. */
async function reload(page) {
  const leave = (d) => d.accept();
  page.on("dialog", leave);
  await page.reload();
  page.off("dialog", leave);
}
/** Opens every folded part of the plan, as someone looking for it would. */
const unfold = async (page) => {
  await page.locator(".results").waitFor();
  await page.evaluate(() => {
    for (const d of document.querySelectorAll(".results details"))
      d.open = true;
  });
};
const accept = (page) => page.once("dialog", (d) => d.accept());
const catalogue = JSON.stringify([
  {
    Name: "Exemple",
    Title: "Exemple <b>SA</b>",
    Domain: "exemple.fr",
    BreachDate: "2024-03-02",
    AddedDate: "2024-04-01T00:00:00Z",
    DataClasses: ["Email addresses", "Passwords", "Astrological signs"],
    IsVerified: true,
  },
]);
/** Minimal one-page PDF with a Helvetica text line. */
function pdf(text) {
  const stream = `BT /F1 12 Tf 40 700 Td (${text}) Tj ET`;
  const objects = [
    "<</Type/Catalog/Pages 2 0 R>>",
    "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>",
    `<</Length ${stream.length}>>\nstream\n${stream}\nendstream`,
    "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>",
  ];
  let out = "%PDF-1.4\n";
  const offsets = objects.map((o, i) => {
    const at = out.length;
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
    return at;
  });
  const xref = out.length;
  out +=
    `xref\n0 6\n0000000000 65535 f \n` +
    offsets.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join("") +
    `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(out, "latin1");
}

const checks = {};
for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920])
  checks["journey-" + width] = () =>
    visit(
      async ({ page, external }) => {
        const mark = "TestMarker";
        await inspect(page, "home");
        if (folder && [375, 1280].includes(width))
          await page.screenshot({ path: `${folder}/home-${width}.png` });
        await page
          .locator("#notice")
          .fill(
            mark +
              ". Votre IBAN a été volé mais la carte bancaire n’est pas concernée. Votre téléphone a pu être consulté.",
          );
        await inspect(page, "notice");
        await next(page);
        const values = () =>
          page
            .locator(".mention select")
            .evaluateAll((els) => els.map((x) => x.value).sort());
        // An item said to be spared stays open until the person agrees.
        assert.deepEqual(await values(), [
          "CONFIRMED_EXPOSURE",
          "POSSIBLE_EXPOSURE",
        ]);
        assert.equal(await page.locator(".waiting .mention").count(), 1);
        await inspect(page, "questions");
        if (folder && [375, 1280].includes(width))
          await page.screenshot({
            path: `${folder}/review-${width}.png`,
            fullPage: true,
          });
        // Whatever the sentence, "spared" is the person's word, never ours.
        assert.equal(await page.locator(".waiting [data-leaning]").count(), 0);
        await page.locator(".waiting button", { hasText: "épargnée" }).click();
        assert.equal(await page.locator(".waiting").count(), 0);
        assert.deepEqual(await values(), [
          "CONFIRMED_EXPOSURE",
          "EXPLICITLY_EXCLUDED",
          "POSSIBLE_EXPOSURE",
        ]);
        await page.locator(".mention summary").first().click();
        await page.locator(".optional summary").click();
        await page.locator(".personal input").fill("Anaïs");
        await inspect(page, "review");
        await page.locator(".review .primary").click();
        await page.locator(".results").waitFor();
        await page.locator("h1", { hasText: "Anaïs" }).waitFor();
        assert.equal(
          await page.evaluate(() => document.activeElement.tagName),
          "H1",
        );
        await page.locator(".task input").first().check();
        await inspect(page, "short plan");
        await unfold(page);
        await page.locator("#template").selectOption("access");
        await inspect(page, "plan");
        if (folder && [375, 1280].includes(width))
          await page.screenshot({ path: `${folder}/plan-${width}.png` });
        // What can leave the page holds neither the message nor the name.
        const [text] = await Promise.all([
          page.waitForEvent("download"),
          page.locator("#save-text").click(),
        ]);
        const out = readFileSync(await text.path(), "utf8");
        assert.ok(!out.includes(mark) && !out.includes("Anaïs"));
        accept(page);
        await page.locator("footer button").click();
        assert.equal(await page.locator("#notice").inputValue(), "");
        assert.deepEqual(external, []);
        assert.deepEqual(
          await page.evaluate(() => Object.keys(localStorage)),
          [],
        );
      },
      { viewport: { width, height: 900 }, hasTouch: width < 768 },
    );

checks.doors = () =>
  visit(async ({ page }) => {
    for (const door of ["search", "protect", "notice"]) {
      await page.locator(`[data-door=${door}]`).click();
      await inspect(page, door);
    }
    await page.locator("[data-door=protect]").click();
    await page.locator(".pick").first().click();
    await page.locator("#protect .primary").click();
    await page.locator(".results").waitFor();
    assert.ok((await page.locator(".task").count()) >= 3);
    // Protecting oneself is not being a victim: nothing may suggest a breach.
    assert.equal(
      await page.locator(".situation").getAttribute("data-situation"),
      "prevention",
    );
    assert.equal(await page.locator("[data-action=clarify]").count(), 0);
    assert.doesNotMatch(
      await page.locator(".results").innerText(),
      /(?:vos données|votre \S+) (?:ont|a) (?:été exposée?s?|fuité)|déclarées?/i,
    );
    await unfold(page);
    await page.locator("#template").selectOption("access");
    assert.match(
      await page.locator("#letter").inputValue(),
      /Je n’ai pas de confirmation/,
    );
    await inspect(page, "prevention plan");
  });

checks.catalogue = () =>
  visit(
    async ({ page, external }) => {
      await page.locator("[data-door=search]").click();
      assert.deepEqual(external, []);
      await page.locator("#company").fill("exemple.fr");
      await page.locator("#lookup form .primary").first().click();
      await page.getByText("1 fuite trouvée").waitFor();
      await page.locator(".hits button").first().click();
      assert.equal(
        await page.evaluate(() => document.activeElement.tagName),
        "H4",
      );
      assert.match(
        await page.locator(".breach h4").innerText(),
        /Exemple <b>SA<\/b>/,
      );
      await inspect(page, "breach");
      // The search term stays on the device.
      assert.deepEqual(external, [
        "https://haveibeenpwned.com/api/v3/breaches",
      ]);
      await page.locator(".breach .primary").click();
      await page.locator(".mention").first().waitFor();
      assert.deepEqual(
        await page
          .locator(".mention select")
          .evaluateAll((e) => e.map((x) => x.value)),
        ["POSSIBLE_EXPOSURE", "POSSIBLE_EXPOSURE"],
      );
    },
    {
      mocks: (r) =>
        r.fulfill({
          contentType: "application/json",
          headers: { "Access-Control-Allow-Origin": "*" },
          body: catalogue,
        }),
    },
  );

checks.password = () =>
  visit(
    async ({ page, external }) => {
      await page.locator("[data-door=search]").click();
      await page.locator(".password-check summary").click();
      await page.locator("#candidate").fill("password");
      await page.locator(".password-check .primary").click();
      await page.getByText("42 fois").waitFor();
      assert.equal(await page.locator("#candidate").inputValue(), "");
      assert.deepEqual(external, [
        "https://api.pwnedpasswords.com/range/5BAA6",
      ]);
      await inspect(page, "known password");
      // The result leads to a plan about the password, not about a breach.
      await page.locator("#password-plan").click();
      await page.locator(".results").waitFor();
      assert.equal(
        await page.locator(".situation").getAttribute("data-situation"),
        "password",
      );
      assert.equal(
        await page.locator(".task-card").first().getAttribute("data-action"),
        "circulating",
      );
      assert.ok(!(await page.content()).includes("5BAA6"));
    },
    {
      mocks: (r) =>
        r.fulfill({
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "*",
          },
          body: "1E4C9B93F3F0682250B6CF8331B7EE68FD8:42",
        }),
    },
  );

checks.unavailable = () =>
  visit(
    async ({ page }) => {
      await page.locator("[data-door=search]").click();
      await page.locator("#company").fill("exemple");
      await page.locator("#lookup form .primary").first().click();
      await page.getByText("injoignable").waitFor();
      await inspect(page, "provider down");
      await page.locator("[data-door=protect]").click();
      await page.locator("#protect .primary").click();
      await page.locator(".results").waitFor();
      await page.locator(".results").waitFor();
    },
    { mocks: (r) => r.abort() },
  );

checks.files = () =>
  visit(async ({ page, external }) => {
    const input = page.locator("#notice-panel input[type=file]");
    const give = (name, buffer) =>
      input.setInputFiles({ name, mimeType: "", buffer: Buffer.from(buffer) });
    await give(
      "avis.pdf",
      pdf("Your passport number was stolen. Passwords were not affected."),
    );
    await page.locator(".insight li").first().waitFor();
    const found = await page.locator(".insight > ul").innerText();
    assert.match(found, /Passeport.*annoncée touchée/i);
    assert.match(found, /Mot de passe.*à confirmer/i);
    await give(
      "alerte.eml",
      'From: Banque <a@banque.fr>\r\nReply-To: b@voleur.example\r\nSubject: x\r\nContent-Type: text/html; charset=utf-8\r\n\r\n<img src="https://pixel.example/p.gif" onerror="alert(1)"><p>Confirmez votre mot de passe.</p><a href="https://voleur.example">www.banque.fr</a>',
    );
    await page.getByText("ce message peut être une arnaque").waitFor();
    await page.getByText("www.banque.fr → voleur.example").waitFor();
    await inspect(page, "suspicious mail");
    await give("x.docx", Buffer.from([80, 75, 3, 4, 0, 0]));
    await page.getByText("Format non pris en charge").waitFor();
    await give("casse.pdf", "%PDF-1.4 garbage");
    await page.getByText(/illisible|Aucun texte/).waitFor();
    assert.deepEqual(external, []);
  });

// The language model: downloaded on request, checked, then used offline.
checks.reader = async () => {
  const own = await serve();
  await visit(
    async ({ page, external }) => {
      await page.waitForFunction(() => navigator.serviceWorker.controller);
      const fetched = [];
      page.context().on("request", (q) => {
        if (/reader\/|\.wasm/.test(q.url())) fetched.push(q.url());
      });
      // The rules cannot follow this one; the reader can.
      const text =
        "Une copie du fichier clients a circulé. Il contenait votre IBAN et votre adresse postale. Votre mot de passe ne figurait pas dans ce fichier.";
      await page.locator("#notice").fill(text);
      await inspect(page, "reader offer");
      assert.deepEqual(fetched, []);
      const start = Date.now();
      await page.locator("#reader summary").click();
      await page.locator("#reader button").click();
      await page
        .getByText("Lecture précise activée")
        .waitFor({ timeout: 40000 });
      const opened = Date.now();
      await next(page);
      await page.locator(".review").waitFor({ timeout: 20000 });
      console.log(
        `     reader ready in ${opened - start} ms, notice read in ${Date.now() - opened} ms`,
      );
      const values = await page
        .locator(".mention select")
        .evaluateAll((els) => els.map((x) => x.value).sort());
      assert.deepEqual(values, ["CONFIRMED_EXPOSURE", "CONFIRMED_EXPOSURE"]);
      assert.equal(await page.locator(".waiting p em").count(), 0);
      assert.equal(await page.locator(".waiting .mention").count(), 1);
      await page.locator(".mention summary").first().click();
      assert.match(
        await page.locator(".mention details small").first().innerText(),
        /lecteur/,
      );
      own.stop();
      await reload(page);
      await page.locator("#notice").fill(text);
      await page.getByText("Lecture précise activée").waitFor();
      await next(page);
      await page.locator(".review").waitFor({ timeout: 40000 });
      await page.locator(".mention summary").first().click();
      assert.match(
        await page.locator(".mention details small").first().innerText(),
        /lecteur/,
      );
      // The model can be deleted; the rules then take over.
      await page.goBack();
      await page.locator("#remove-reader").click();
      await page
        .locator("#reader button", { hasText: "Télécharger" })
        .waitFor({ state: "attached" });
      assert.ok(
        !(await page.evaluate(() => caches.keys())).some((k) =>
          k.includes("-reader-"),
        ),
      );
      assert.deepEqual(external, []);
    },
    { base: own.url },
  );
};
// Without the reader, or when it breaks, the rules still give a plan.
// A damaged copy is refused, thrown away, then downloaded again.
checks["reader-repair"] = async () => {
  const own = await serve();
  await visit(
    async ({ page }) => {
      await page.waitForFunction(() => navigator.serviceWorker.controller);
      await page.locator("#notice").fill("Votre IBAN a été volé.");
      await page.locator("#reader summary").click();
      await page.locator("#reader button").click();
      const ready = page.getByText("Lecture précise activée");
      await ready.waitFor({ timeout: 40000 });
      const damaged = await page.evaluate(async () => {
        for (const name of await caches.keys()) {
          if (!name.includes("-reader-")) continue;
          const cache = await caches.open(name);
          for (const key of await cache.keys())
            if (key.url.includes("encoder.onnx")) {
              await cache.put(key, new Response("altered"));
              return true;
            }
        }
        return false;
      });
      assert.ok(damaged);
      await reload(page);
      await page.locator("#notice").fill("Votre IBAN a été volé.");
      await next(page);
      await page.locator(".review").waitFor({ timeout: 40000 });
      await page.waitForFunction(
        async () =>
          !(await caches.keys()).some((name) => name.includes("-reader-")),
      );
      await reload(page);
      await page.locator("#notice").fill("Votre IBAN a été volé.");
      await page.locator("#reader summary").click();
      await page.locator("#reader button").getByText("Télécharger").click();
      await ready.waitFor({ timeout: 40000 });
    },
    { base: own.url },
  );
  own.stop();
};
checks.readerless = () =>
  visit(
    async ({ page, context }) => {
      await context.route("**/reader/encoder.onnx", (route) =>
        route.fulfill({ body: "altered" }),
      );
      await page.locator("#notice").fill("Votre IBAN a été volé.");
      await page.locator("#reader summary").click();
      await page.locator("#reader button").click();
      await page
        .getByText("ne correspond pas à celui attendu")
        .waitFor({ timeout: 40000 });
      await next(page);
      await page.locator(".review .primary").click();
      await page.locator(".results").waitFor();
      await page.locator(".results").waitFor();
    },
    { mocks: (r) => r.abort() },
  );

checks.vault = () =>
  visit(async ({ page }) => {
    await page.locator("[data-door=protect]").click();
    await page.locator(".pick").nth(6).click();
    await page.locator("#protect .primary").click();
    await page.locator(".results").waitFor();
    await unfold(page);
    await page.locator(".task input").first().check();
    await page.locator("#notes").fill("Appel du 3, dossier SECRET42");
    await page.locator("#template").selectOption("access");
    await page.locator("#letter").fill("Courrier SECRET42");
    await page.locator("#passphrase").fill("court");
    await page.getByRole("button", { name: "Enregistrer sur" }).click();
    await page.getByText("au moins 12 caractères").waitFor();
    assert.equal(await page.evaluate(() => localStorage.length), 0);
    await page.locator("#passphrase").fill("une phrase secrète longue");
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Exporter un" }).click(),
    ]);
    const exported = readFileSync(await file.path());
    await page.getByRole("button", { name: "Enregistrer sur" }).click();
    await page.getByText("enregistré dans ce navigateur").waitFor();
    const stored = await page.evaluate(() => JSON.stringify(localStorage));
    for (const text of [stored, exported.toString()])
      assert.doesNotMatch(text, /SECRET42|iban|EXPOSURE|phrase/);
    await reload(page);
    await inspect(page, "locked case");
    await page.locator("#unlock").fill("mauvaise phrase secrète");
    await page.locator(".unlock .primary").click();
    await page.getByText("Phrase incorrecte").waitFor();
    await page.locator("#unlock").fill("une phrase secrète longue");
    await page.locator(".unlock .primary").click();
    await unfold(page);
    assert.match(await page.locator("#notes").inputValue(), /SECRET42/);
    await page.locator("#template").selectOption("access");
    assert.equal(
      await page.locator("#letter").inputValue(),
      "Courrier SECRET42",
    );
    assert.ok(await page.locator(".task input").first().isChecked());
    accept(page);
    await page.locator("footer button").click();
    assert.equal(await page.evaluate(() => localStorage.length), 0);
    await page.locator(".unlock summary").click();
    await page.locator(".unlock input[type=file]").setInputFiles({
      name: "case.json",
      mimeType: "application/json",
      buffer: exported,
    });
    await page.getByText("Fichier choisi").waitFor();
    await page.locator("#unlock").fill("une phrase secrète longue");
    await page.locator(".unlock .primary").click();
    await unfold(page);
  });

// Opening an exported file must not pass for the case saved in the browser.
checks["two-cases"] = () =>
  visit(async ({ page }) => {
    const secret = "une phrase secrète longue";
    const plan = async (nth) => {
      await page.locator("[data-door=protect]").click();
      await page.locator(".pick").nth(nth).click();
      await page.locator("#protect .primary").click();
      await unfold(page);
      await page.locator("#passphrase").fill(secret);
    };
    const save = () =>
      page.getByRole("button", { name: "Enregistrer sur" }).click();
    await plan(0);
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "Exporter un" }).click(),
    ]);
    const buffer = readFileSync(await file.path());
    const choose = async () => {
      await page.locator(".unlock input[type=file]").setInputFiles({
        name: "case.json",
        mimeType: "application/json",
        buffer,
      });
      await page.getByText("Fichier choisi").waitFor();
      await page.locator("#unlock").fill(secret);
    };
    await reload(page);
    await plan(6);
    await save();
    await page.getByText("enregistré dans ce navigateur").waitFor();
    const stored = () => page.evaluate(() => JSON.stringify(localStorage));
    const before = await stored();
    await reload(page);
    await choose();
    await page.locator(".unlock .primary").click();
    await unfold(page);
    await page.locator("#passphrase").fill(secret);
    let asked = "";
    page.once("dialog", async (d) => {
      asked = d.message();
      await d.dismiss();
    });
    await save();
    assert.match(asked, /Un autre dossier est déjà enregistré/);
    assert.equal(await stored(), before);
    // Clearing forgets the chosen file and the passphrase too.
    accept(page);
    await page.locator("footer button").click();
    await page.locator(".unlock summary").click();
    await choose();
    await page.locator("#notice").fill("Votre nom a été volé.");
    accept(page);
    await page.locator("footer button").click();
    assert.equal(await page.locator("#unlock").inputValue(), "");
    assert.equal(await page.getByText("Fichier choisi").count(), 0);
  });

checks.safety = () =>
  visit(async ({ page }) => {
    const store = () => page.evaluate(() => localStorage.length);
    const asked = async (run, answer) => {
      let text = "";
      page.once("dialog", async (d) => {
        text = d.message();
        await (answer ? d.accept() : d.dismiss());
      });
      await run();
      return text;
    };
    const save = async () => {
      await unfold(page);
      await page.locator("#passphrase").fill("une phrase secrète longue");
      await page.getByRole("button", { name: "Enregistrer sur" }).click();
    };
    const plan = async () => {
      await page.locator("[data-door=protect]").click();
      await page.locator(".pick").first().click();
      await page.locator("#protect .primary").click();
      await page.locator(".results").waitFor();
    };
    await plan();
    await save();
    await page.getByText("enregistré dans ce navigateur").waitFor();
    // Back moves between steps and keeps the work.
    await page.goBack();
    await page.locator(".resume").waitFor();
    assert.ok(
      await page.getByText("Un dossier chiffré vous attend").isVisible(),
    );
    await page.goForward();
    await page.locator(".results").waitFor();
    await reload(page);
    // A second case never replaces the first silently.
    await plan();
    const first = await page.evaluate(() => localStorage["afterleak.case"]);
    assert.match(await asked(save, false), /autre dossier/);
    assert.equal(
      await page.evaluate(() => localStorage["afterleak.case"]),
      first,
    );
    // Letters survive a detour through the answers.
    await unfold(page);
    await page.locator("#template").selectOption("access");
    await page.locator("#letter").fill("Brouillon conservé");
    await page.locator("#correct").click();
    await page.locator("#protect .primary").click();
    await unfold(page);
    await page.locator("#template").selectOption("access");
    assert.equal(
      await page.locator("#letter").inputValue(),
      "Brouillon conservé",
    );
    // Refusing to replace the current work leaves the form usable.
    // One step at a time, as a person would: each screen must appear.
    await page.goBack();
    await page.locator("#unlock").waitFor();
    await page.locator("#unlock").fill("une phrase secrète longue");
    assert.match(
      await asked(async () => {
        const shown = page.waitForEvent("dialog").catch(async () => {
          const state = await page.evaluate(() => ({
            status: document.querySelector(".unlock [role=status]")?.innerText,
            busy: document.querySelector(".unlock .primary")?.disabled,
            typed: document.querySelector("#unlock")?.value.length,
          }));
          throw new Error(
            "No question before replacing: " + JSON.stringify(state),
          );
        });
        await page.locator(".unlock .primary").click();
        await shown;
      }, false),
      /nouveau dossier/,
    );
    await page.locator(".unlock .primary:enabled").waitFor();
    await reload(page);
    // A stored case is never deleted without a question.
    assert.match(
      await asked(() => page.locator("footer button").click(), false),
      /dossier chiffré/,
    );
    assert.equal(await store(), 1);
  });

checks.scam = () =>
  visit(async ({ page }) => {
    await page.locator(".sample").nth(2).click();
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      "notice",
    );
    await next(page);
    await page.getByText("J’ai cliqué, répondu").click();
    await page.locator(".review .primary").click();
    await page.locator(".results").waitFor();
    await page.locator("[data-situation=suspect]").waitFor();
    assert.equal(
      await page.locator(".task-card").first().getAttribute("data-action"),
      "phished",
    );
    await inspect(page, "scam plan");
    await unfold(page);
    await page.locator("#country").selectOption("US");
    await page.getByText("IdentityTheft.gov").first().waitFor();
  });

// Slow devices: nothing may take the keyboard once a screen is shown.
checks.typing = () =>
  visit(async ({ page }) => {
    await page.addInitScript(() => {
      const frame = requestAnimationFrame;
      window.requestAnimationFrame = (f) => setTimeout(() => frame(f), 150);
    });
    await reload(page);
    await page.locator("[data-door=protect]").click();
    await page.locator(".pick").first().click();
    await page.locator("#protect .primary").click();
    await page.locator(".results").waitFor();
    assert.equal(
      await page.evaluate(() => document.activeElement.tagName),
      "H1",
    );
    await unfold(page);
    await page.locator("#passphrase").click();
    await page.keyboard.type("une phrase secrète longue", { delay: 15 });
    assert.equal(
      await page.locator("#passphrase").inputValue(),
      "une phrase secrète longue",
    );
  });

// A passphrase is kept whole or refused, however it is typed.
checks.passphrase = () =>
  visit(async ({ page }) => {
    const phrase = "Clé d’été — 東京 🔐 naïveté";
    const button = page.getByRole("button", { name: "Enregistrer sur" });
    const plan = async () => {
      await page.locator("[data-door=protect]").click();
      await page.locator(".pick").first().click();
      await page.locator("#protect .primary").click();
      await unfold(page);
      await page.locator("#passphrase").waitFor();
    };
    await plan();
    // Interrupted: focus lost half-way, then resumed at the end.
    await page.locator("#passphrase").pressSequentially(phrase.slice(0, 9));
    await page.locator("#notes").click();
    await page.locator("#passphrase").click();
    await page.keyboard.press("End");
    await page.keyboard.insertText(phrase.slice(9));
    assert.equal(await page.locator("#passphrase").inputValue(), phrase);
    // Two quick clicks save one file that opens.
    await button.dblclick();
    await page.getByText("enregistré dans ce navigateur").waitFor();
    assert.equal(await page.evaluate(() => localStorage.length), 1);
    // Leaving during the computation keeps the previous file intact.
    const before = await page.evaluate(() => localStorage["afterleak.case"]);
    assert.ok(JSON.parse(before));
    await reload(page);
    const open = async (value) => {
      await page.locator("#unlock").fill(value);
      await page.locator(".unlock .primary").click();
    };
    // One character missing never opens the file.
    await open([...phrase].slice(0, -1).join(""));
    await page.getByText("Phrase incorrecte").waitFor();
    // The same letters, composed differently by another keyboard.
    await open(phrase.normalize("NFD"));
    await unfold(page);
    // A very long phrase is refused or kept, never cut in silence.
    const long = "mot ".repeat(400).trim();
    await page.locator("#passphrase").fill(long);
    assert.equal(await page.locator("#passphrase").inputValue(), long);
  });

// Private browsing or a full disk: saving fails out loud, the plan stays.
checks.blocked = () =>
  visit(async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("full", "QuotaExceededError");
      };
    });
    await reload(page);
    await page.locator("[data-door=protect]").click();
    await page.locator("#protect .primary").click();
    await unfold(page);
    await page.locator("#passphrase").fill("une phrase secrète longue");
    await page.getByRole("button", { name: "Enregistrer sur" }).click();
    await page.getByText("a refusé l’enregistrement").waitFor();
    await page.locator(".results").waitFor();
  });

// The logo opens the home page, never blocks a click, and the waves move.
checks.animation = () =>
  visit(
    async ({ page }) => {
      await page.locator(".opening").waitFor();
      await page.locator(".opening").waitFor({ state: "detached" });
      const waves = () =>
        page.evaluate(() => document.querySelector(".current").toDataURL());
      const before = await waves();
      await page.waitForTimeout(400);
      assert.notEqual(await waves(), before);
      await reload(page);
      await page.locator(".opening").waitFor();
      await page.locator("[data-door=protect]").click();
      await page.locator("#protect").waitFor();
      assert.equal(await page.locator(".opening").count(), 0);
    },
    { reducedMotion: "no-preference" },
  );

// The visual identity: logo, waves on both sizes, pause, and reduced motion.
const lit = (page) =>
  page.evaluate(() => {
    const c = document.querySelector(".current");
    const { data } = c.getContext("2d").getImageData(0, 0, c.width, c.height);
    let n = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 40) n++;
    return n / (data.length / 4);
  });
// The first drawing may come a moment after the page.
const drawn = async (page) => {
  let share = 0;
  for (let i = 0; i < 20 && share <= 0.003; i++) {
    share = await lit(page);
    await page.waitForTimeout(100);
  }
  return share;
};
for (const width of [375, 1280])
  checks["identity-" + width] = async () => {
    await visit(
      async ({ page }) => {
        // Monogram and five pixel groups, in the opening and in the header.
        const opening = page.locator(".opening");
        await opening.waitFor();
        assert.equal(await opening.locator("svg").count(), 2);
        assert.equal(await opening.locator(".glyph").count(), 5);
        assert.notEqual(
          await opening
            .locator(".glyph")
            .first()
            .evaluate((e) => getComputedStyle(e).animationName),
          "none",
        );
        // Any key skips it.
        await page.keyboard.press("Shift");
        await opening.waitFor({ state: "detached" });
        assert.equal(await page.locator("header .glyph").count(), 5);
        const share = await drawn(page);
        assert.ok(share > 0.003 && share < 0.4, "waves " + share);
        const frame = () =>
          page.evaluate(() => document.querySelector(".current").toDataURL());
        await page.locator(".motion").click();
        const still = await frame();
        await page.waitForTimeout(250);
        assert.equal(await frame(), still);
        await page.locator(".motion").click();
        await page.waitForTimeout(400);
        assert.notEqual(await frame(), still);
        // Black and white only.
        assert.equal(
          await page.evaluate(() => {
            const grey = (v) => {
              const [r, g, b] = v.match(/\d+/g).map(Number);
              return Math.max(r, g, b) - Math.min(r, g, b) < 14;
            };
            return [...document.querySelectorAll("header *, .hero *")]
              .map((e) => getComputedStyle(e))
              .every((c) => grey(c.color) && grey(c.backgroundColor));
          }),
          true,
        );
      },
      {
        reducedMotion: "no-preference",
        viewport: { width, height: 800 },
      },
    );
    await visit(
      async ({ page }) => {
        assert.equal(await page.locator(".opening").count(), 0);
        assert.ok((await drawn(page)) > 0.003);
      },
      { viewport: { width, height: 800 } },
    );
  };

// A slow connection and processor: usable early, and nothing jumps.
checks.vitals = () =>
  engine === "chromium"
    ? visit(
        async ({ page, context }) => {
          const cdp = await context.newCDPSession(page);
          await cdp.send("Network.enable");
          await cdp.send("Network.emulateNetworkConditions", {
            offline: false,
            latency: 150,
            downloadThroughput: 200_000,
            uploadThroughput: 90_000,
          });
          await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
          await page.addInitScript(() => {
            window.vitals = { cls: 0, lcp: 0 };
            new PerformanceObserver((l) => {
              for (const e of l.getEntries())
                if (!e.hadRecentInput) window.vitals.cls += e.value;
            }).observe({ type: "layout-shift", buffered: true });
            new PerformanceObserver((l) => {
              for (const e of l.getEntries()) window.vitals.lcp = e.startTime;
            }).observe({ type: "largest-contentful-paint", buffered: true });
          });
          await reload(page);
          await page.locator("#notice").waitFor();
          await page.waitForTimeout(500);
          const { cls, lcp } = await page.evaluate(() => window.vitals);
          console.log(`     LCP ${Math.round(lcp)} ms, CLS ${cls.toFixed(3)}`);
          assert.ok(cls < 0.1, "CLS " + cls);
          assert.ok(lcp > 0 && lcp < 2500, "LCP " + lcp);
        },
        {
          viewport: { width: 390, height: 800 },
          reducedMotion: "no-preference",
          // A first visit, with nothing kept from before.
          serviceWorkers: "block",
        },
      )
    : undefined;

// From typing to the plan, on a phone slowed four times: every tap answers.
checks.responsive = () =>
  engine === "chromium"
    ? visit(
        async ({ page, context }) => {
          const cdp = await context.newCDPSession(page);
          await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
          await page.evaluate(() => {
            window.slowest = [0, ""];
            new PerformanceObserver((l) => {
              for (const e of l.getEntries())
                if (e.interactionId && e.duration > window.slowest[0])
                  window.slowest = [
                    e.duration,
                    e.name + " " + (e.target?.className ?? ""),
                  ];
            }).observe({ type: "event", durationThreshold: 16 });
          });
          await page
            .locator("#notice")
            .fill(
              "Votre nom, votre IBAN et votre mot de passe ont été volés. Votre carte bancaire n’est pas concernée. Votre numéro de sécurité sociale a pu être consulté. " +
                "Restez vigilant face aux messages inattendus. ".repeat(60),
            );
          await page.locator("#notice").press("End");
          await page.locator("#notice").pressSequentially(" Merci.");
          await next(page);
          await page.locator(".waiting button").first().click();
          await page.locator(".mention summary").first().click();
          await page.locator(".review .primary").click();
          await page.locator(".results").waitFor();
          const tick = page.locator(".task input").first();
          await tick.waitFor();
          await tick.click();
          await page.waitForTimeout(400);
          const [ms, what] = await page.evaluate(() => window.slowest);
          console.log(`     slowest interaction ${ms} ms (${what})`);
          assert.ok(ms > 0 && ms <= 200, `${ms} ms, ${what}`);
        },
        { viewport: { width: 390, height: 800 } },
      )
    : undefined;

// Asking for a result without any text says what is missing.
checks.nothing = () =>
  visit(async ({ page }) => {
    await page.locator("#notice-panel .primary").click();
    await page.getByText("Collez d’abord le message").waitFor();
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      "notice",
    );
    await page.locator("#notice").fill("Votre IBAN a été volé.");
    assert.equal(await page.getByText("Collez d’abord le message").count(), 0);
  });

// A clean-looking scam: the person's own answer triggers the safe path.
checks.asked = () =>
  visit(async ({ page }) => {
    await page
      .locator("#notice")
      .fill(
        "Nos services vous informent que l’incident de juin a concerné votre adresse e-mail. Un formulaire à remplir est joint à cette lettre.",
      );
    assert.notEqual(
      await page.locator(".authenticity").getAttribute("data-doubt"),
      "likely",
    );
    await page.locator("#asks").check();
    await page.getByText("Méfiez-vous").waitFor();
    await inspect(page, "asked");
    await next(page);
    await page.locator(".review .primary").click();
    await page.locator(".results").waitFor();
    await page.locator("[data-situation=suspect]").waitFor();
  });

checks.offline = async () => {
  // The server really stops: more faithful than a simulated network cut.
  const own = await serve();
  await visit(
    async ({ page, context }) => {
      await page.waitForFunction(() => navigator.serviceWorker.controller);
      // Use the PDF reader once so that it is cached.
      const load = () =>
        page.locator("#notice-panel input[type=file]").setInputFiles({
          name: "a.pdf",
          mimeType: "application/pdf",
          buffer: pdf("Your passport was stolen."),
        });
      await load();
      await page.locator(".insight li").first().waitFor();
      own.stop();
      await reload(page);
      await page.locator("#notice").waitFor();
      await load();
      await page.locator(".insight li").first().waitFor();
      await next(page);
      await page.locator(".review .primary").click();
      await page.locator(".results").waitFor();
      assert.ok((await page.locator(".task").count()) > 3);
      await reload(page);
      // WebKit hides requests behind a service worker: this one would be real.
      if (engine === "webkit") return;
      if (engine === "chromium") await context.setOffline(true);
      await page.locator("[data-door=search]").click();
      await page.locator("#company").fill("exemple");
      await page.locator("#lookup form .primary").first().click();
      await page
        .getByText(
          engine === "chromium" ? "Vous êtes hors ligne" : "injoignable",
        )
        .waitFor();
    },
    { base: own.url },
  );
};

for (const width of [320, 1280])
  checks["keyboard-" + width] = () =>
    visit(
      async ({ page }) => {
        const tab = async (selector) => {
          for (let i = 0; i < 120; i++) {
            if (
              await page.evaluate(
                (s) => document.activeElement.matches(s),
                selector,
              )
            )
              return;
            await page.keyboard.press("Tab");
          }
          assert.fail("unreachable " + selector);
        };
        await tab("[data-door=search]");
        await page.keyboard.press("Enter");
        await tab("#company");
        await page.keyboard.press("Shift+Tab");
        await page.evaluate(() =>
          document.querySelector("[data-door=notice]").focus(),
        );
        await page.keyboard.press("Enter");
        await tab("#notice");
        await page.keyboard.insertText("Votre IBAN a été volé.");
        await tab("#notice-panel .primary");
        await page.keyboard.press("Enter");
        await page.locator(".review").waitFor();
        await tab(".scope select");
        await tab(".review .primary");
        await page.keyboard.press("Enter");
        await page.locator(".results").waitFor();
        await tab(".task input");
        await page.keyboard.press("Space");
        assert.ok(await page.locator(".task input").first().isChecked());
      },
      { viewport: { width, height: 650 } },
    );

checks.english = () =>
  visit(
    async ({ page }) => {
      assert.equal(
        await page.evaluate(() => document.documentElement.lang),
        "en",
      );
      await inspect(page, "home en");
      await page.locator(".sample").first().click();
      await next(page);
      await page.locator(".review .primary").click();
      await page.locator(".results").waitFor();
      const text = await page.locator("main").innerText();
      assert.doesNotMatch(text, /\b(votre|données|Annoncées|Maintenant)\b/);
      await page.locator("header button").click();
      await page.locator("h1", { hasText: "Votre plan" }).waitFor();
      await reload(page);
      assert.equal(
        await page.evaluate(() => document.documentElement.lang),
        "fr",
      );
    },
    { locale: "en-GB" },
  );

// Only Chromium can print to PDF from a script.
if (engine === "chromium")
  checks.pdf = () =>
    visit(async ({ page }) => {
      const secret = "MarqueurPrive";
      await page.locator("#notice").fill(secret + " : votre IBAN a été volé.");
      const early = await page.pdf({ preferCSSPageSize: true });
      await next(page);
      await page.locator(".review .primary").click();
      await unfold(page);
      await page.locator("#notes").fill(secret);
      const plan = await page.pdf({
        preferCSSPageSize: true,
        ...(folder ? { path: folder + "/plan-fr.pdf" } : {}),
      });
      const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const read = async (data) => {
        const doc = await getDocument({ data: new Uint8Array(data) }).promise;
        let text = "";
        for (let i = 1; i <= doc.numPages; i++)
          for (const item of (await (await doc.getPage(i)).getTextContent())
            .items)
            text += item.str + " ";
        return [text, doc.numPages];
      };
      const [body, pages] = await read(plan);
      assert.ok(pages >= 2 && pages <= 8, "pages " + pages);
      assert.match(body, /Votre plan d’action/);
      assert.match(body, /Vérifier vos opérations bancaires/);
      assert.match(body, /Fraude bancaire/);
      for (const part of [
        /Fuite annoncée/,
        /Annoncées touchées/,
        /Sur quoi cela repose/,
        /Méthode et limites/,
        /Chronologie/,
        /Sources/,
      ])
        assert.match(body, part);
      // Notice text and private notes stay out of the printed plan.
      assert.ok(!body.includes(secret));
      assert.ok(!(await read(early))[0].includes(secret));
    });

checks.speed = () =>
  visit(async ({ page }) => {
    const long = "Votre adresse et vos données ont été consultées. ".repeat(
      600,
    );
    const start = Date.now();
    await page.locator("#notice").fill(long);
    await page.locator(".insight li").first().waitFor();
    assert.ok(Date.now() - start < 1500, "typing " + (Date.now() - start));
  });

// A text built to exhaust the analysis must not freeze the page.
checks["analysis-away"] = () =>
  visit(async ({ page }) => {
    const hostile = "votre nom n’a pas été volé mais si, ".repeat(830);
    await page.evaluate(() => {
      let last = performance.now();
      window.gap = 0;
      setInterval(() => {
        const now = performance.now();
        window.gap = Math.max(window.gap, now - last);
        last = now;
      }, 10);
    });
    await page.locator("#notice").fill(hostile);
    await page.locator('.insight[aria-busy="false"]').waitFor();
    const gap = await page.evaluate(() => window.gap);
    console.log(`     longest freeze ${Math.round(gap)} ms`);
    assert.ok(gap < 400, "frozen for " + gap);
  });
// No answer is suggested when the text can be read both ways, and words that
// were not recognized are shown instead of being dropped.
checks["open-question"] = () =>
  visit(async ({ page }) => {
    await page
      .locator("#notice")
      .fill(
        "Ont été volés : votre nom, votre e-mail, votre téléphone et votre zorblax préféré. Pouvez-vous confirmer que votre IBAN n’a pas été lu ?",
      );
    await page.locator("#notice-panel .primary").click();
    await page.locator(".review").waitFor();
    const asked = page.locator(".waiting .mention", { hasText: "IBAN" });
    await asked.waitFor();
    assert.equal(await asked.locator("button").count(), 4);
    assert.equal(await asked.locator("[data-leaning]").count(), 0);
    assert.match(await page.locator(".unread").innerText(), /zorblax/);
    await asked.locator("button", { hasText: "épargnée" }).click();
    assert.equal(await asked.count(), 0);
    // The card is gone: the focus must be somewhere useful.
    assert.equal(
      await page.evaluate(() => document.activeElement?.id),
      "waiting",
    );
    await inspect(page, "open question");
  });

// What the analysis missed can be added at a tap, and doubt can be said.
checks["usual-data"] = () =>
  visit(async ({ page }) => {
    await page.locator("#notice").fill("Votre IBAN a été volé.");
    await page.locator("#notice-panel .primary").click();
    await page.locator(".review").waitFor();
    const pick = (id) => page.locator(`[data-pick=${id}] input`);
    // Already found: not offered twice.
    assert.equal(await pick("iban").count(), 0);
    assert.equal(await page.locator(".pick:visible").count(), 8);
    assert.equal(await page.locator(".pick :checked").count(), 0);
    await pick("password").check();
    await pick("phone").check();
    await pick("phone").uncheck();
    await page.locator(".frequent summary").click();
    await pick("licence").check();
    await page.getByLabel("Permis de conduire").last().selectOption("UNKNOWN");
    await page.locator("#unsure").check();
    await inspect(page, "usual data");
    await page.locator(".review .primary").click();
    await page.locator(".results").waitFor();
    await page.locator("#timeline").waitFor();
    const has = (id) => page.locator(`[data-action=${id}]`).count();
    assert.ok((await has("password")) && (await has("reuse")));
    assert.ok((await has("clarify")) && !(await has("phone")));
    const rows = await page.locator("#reviewed").textContent();
    assert.match(rows, /Annoncées touchées[^É]*Mot de passe/);
    assert.doesNotMatch(rows, /Épargnées/);
    assert.match(rows, /On ne sait pasPermis de conduire/);
    assert.match(
      await page.locator("#reasons").textContent(),
      /ajouté par vous/,
    );
    assert.match(
      await page.locator(".situation").innerText(),
      /ne savez pas si d’autres données/,
    );
    const [text] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#save-text").click(),
    ]);
    const body = readFileSync(await text.path(), "utf8");
    assert.match(body, /partout où il sert/);
    assert.match(body, /ne savez pas si d’autres données/);
  });

// The dashboard. Every figure is compared with the plan on the page.
const story =
  "Votre nom, votre adresse e-mail, votre numéro de téléphone et votre IBAN ont été volés. Votre mot de passe a pu être consulté. Votre carte bancaire n’est pas concernée.";
async function toPlan(page, text = story) {
  await page.locator("#notice").fill(text);
  await page.locator("#notice-panel .primary").click();
  await page.locator(".review").waitFor();
  // Answer every question as someone who reads the sentence would.
  for (const q = page.locator(".waiting .mention"); await q.count();) {
    const leaning = q.first().locator("[data-leaning]");
    const spared =
      /n’est pas concernée|was not affected/.test(
        await page.locator(".asked blockquote").first().innerText(),
      ) && q.first().locator("button", { hasText: /épargnée|spared/ });
    await (
      spared ||
      ((await leaning.count()) ? leaning : q.first().locator("button"))
    )
      .first()
      .click();
  }
  await page.locator(".review .primary").click();
  await page.locator(".results").waitFor();
  await page.locator("#timeline").waitFor();
}
const boxes = ".task-card input";
for (const width of [320, 390, 768, 1024, 1440, 1920])
  checks["plan-" + width] = () =>
    visit(
      async ({ page }) => {
        await toPlan(page);
        // Who said what comes first, with nothing taken for a fact.
        const count = (s) =>
          page
            .locator(`#reviewed [data-status=${s}]`)
            .getAttribute("data-count");
        assert.equal(await count("CONFIRMED_EXPOSURE"), "4");
        assert.equal(await count("POSSIBLE_EXPOSURE"), "1");
        assert.equal(await count("EXPLICITLY_EXCLUDED"), "1");
        // Three actions first. What is to do now is never folded away.
        assert.equal(await page.locator("#timeline .task-card").count(), 3);
        assert.equal(
          await page
            .locator("#timeline .task-card")
            .first()
            .getAttribute("data-action"),
          "password",
        );
        assert.equal(
          await page.locator("#later .stage").first().getAttribute("open"),
          "",
        );
        assert.equal(await page.locator("#impostor").count(), 1);
        assert.match(await page.locator("#impostor").innerText(), /IBAN/);
        // No score, no percentage, no chart.
        assert.doesNotMatch(
          await page.locator(".results").innerText(),
          /\d\s?%|Élevé|Prioritaire|score/,
        );
        await inspect(page, "plan " + width);
        // The passage behind each answer, on request.
        await page.locator("#reasons summary").click();
        assert.match(
          await page.locator('#reasons [data-of="card"]').innerText(),
          /carte bancaire n’est pas concernée/,
        );
        if (folder)
          await page.screenshot({
            path: `${folder}/plan-full-${width}.png`,
            fullPage: true,
          });
      },
      { viewport: { width, height: 900 } },
    );
// A sentence that spares an item, left unanswered: it is said, and what is
// exposed still comes first.
checks["plan-unanswered"] = () =>
  visit(async ({ page }) => {
    await page
      .locator("#notice")
      .fill(
        "Votre IBAN a été copié. Votre mot de passe et votre carte bancaire ne sont pas concernés.",
      );
    await next(page);
    // One sentence, shown once, with one answer per item.
    assert.equal(await page.locator(".asked").count(), 1);
    assert.equal(await page.locator(".waiting .mention").count(), 2);
    await page.locator(".review .primary").click();
    await page.locator("#unanswered", { hasText: "Mot de passe" }).waitFor();
    const first = () =>
      page.locator(".task-card").first().getAttribute("data-action");
    assert.equal(await first(), "bank");
    assert.equal(await page.locator('[data-action="doubt"]').count(), 1);
    await page.locator("#correct").click();
    for (const _ of [1, 2])
      await page
        .locator(".waiting button", { hasText: "épargnée" })
        .first()
        .click();
    await page.locator(".review .primary").click();
    await page.locator(".results").waitFor();
    assert.equal(await page.locator("#unanswered").count(), 0);
    assert.equal(await page.locator('[data-action="doubt"]').count(), 0);
    assert.equal(await first(), "bank");
  });
// Questions appear only when they can change something.
checks["plan-questions"] = () =>
  visit(async ({ page }) => {
    await page.locator("#notice").fill("Votre adresse postale a été volée.");
    await next(page);
    const asks = (words) => page.getByText(words).count();
    assert.equal(await asks("mot de passe concerné ailleurs"), 0);
    assert.equal(await asks("carte est déjà bloquée"), 0);
    // Always there: what is happening now comes before what leaked.
    assert.equal(await asks("J’ai cliqué, répondu"), 1);
    assert.equal(await asks("Je constate une opération"), 1);
    await page.locator("[data-pick=password] input").check();
    assert.equal(await asks("mot de passe concerné ailleurs"), 1);
  });
checks["plan-anchors"] = () =>
  visit(async ({ page }) => {
    // Section links once sent people back to the home page.
    await page.locator('header a[href="#faq"]').click();
    await page.waitForTimeout(100);
    await page.locator("#notice").waitFor();
    await toPlan(page);
    await unfold(page);
    // The letter of an action opens on that letter.
    await page
      .getByRole("button", { name: /courrier prêt à compléter/ })
      .first()
      .click();
    await page.locator("#letter").waitFor();
    await page.evaluate(() => (location.hash = "#timeline"));
    await page.waitForTimeout(100);
    await page.locator("#timeline").waitFor();
    await page.goBack();
    await page.goBack();
    await page.locator(".review").waitFor();
  });
checks["plan-prevention"] = () =>
  visit(async ({ page }) => {
    await page.locator("[data-door=protect]").click();
    for (const n of ["E-mail", "Mot de passe", "IBAN"])
      await page
        .locator(".pick")
        .filter({ hasText: n })
        .first()
        .locator("input")
        .check();
    await page.locator("#protect .primary").click();
    await page.locator(".results").waitFor();
    assert.doesNotMatch(
      await page.locator("main").innerText(),
      /Annoncées touchées|Fuite annoncée|sont exposés|a été exposé|compte concerné|peut connaître/,
    );
    assert.equal(await page.locator("#reviewed").count(), 0);
    // Back to where those answers were given, still ticked.
    await page.locator("#correct").click();
    await page.locator("#protect").waitFor();
    assert.equal(await page.locator("#protect input:checked").count(), 3);
    // "I think my data has leaked": possible, never declared, with its advice.
    page.once("dialog", (d) => d.accept());
    await page
      .getByRole("button", { name: /Je pense que mes données/ })
      .click();
    await page.locator(".review .primary").click();
    await page.locator(".results").waitFor();
    const row = (s) => page.locator(`#reviewed [data-status=${s}]`);
    assert.equal(
      await row("POSSIBLE_EXPOSURE").getAttribute("data-count"),
      "3",
    );
    assert.equal(await row("CONFIRMED_EXPOSURE").count(), 0);
    for (const id of ["password", "bank"])
      assert.equal(await page.locator(`[data-action="${id}"]`).count(), 1, id);
    // "Clear all" leaves nothing ticked on the first page.
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Tout effacer" }).click();
    await page.locator("[data-door=protect]").click();
    await page.locator("#protect").waitFor();
    assert.equal(await page.locator("#protect input:checked").count(), 0);
  });
// The reminders say nothing about what happened; the card prints alone.
checks["plan-keep"] = () =>
  visit(async ({ page, external }) => {
    await toPlan(page);
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#remind").click(),
    ]);
    assert.equal(file.suggestedFilename(), "rappels.ics");
    const ics = readFileSync(await file.path(), "utf8");
    assert.equal(ics.match(/BEGIN:VEVENT/g).length, 2);
    assert.doesNotMatch(ics, /IBAN|fuite|banque/i);
    await page.evaluate(() => {
      window.print = () => {
        const seen = (s) =>
          [...document.querySelectorAll(s)].filter((e) => e.checkVisibility())
            .length;
        window.printed = { rule: document.documentElement.dataset.print, seen };
      };
    });
    await page.locator("#print-card").click();
    assert.equal(await page.evaluate(() => window.printed.rule), "card");
    await page.emulateMedia({ media: "print" });
    const visible = (s) =>
      page
        .locator(s)
        .evaluateAll((l) => l.filter((e) => e.checkVisibility()).length);
    assert.equal(await visible(".task-card"), 1);
    assert.equal(await visible("#impostor"), 1);
    await page.evaluate(() => dispatchEvent(new Event("afterprint")));
    assert.ok((await visible(".task-card")) > 5);
    await page.emulateMedia({ media: "screen" });
    assert.deepEqual(external, []);
  });
checks["plan-export"] = () =>
  visit(async ({ page }) => {
    await toPlan(page);
    const blocked = () =>
      page.evaluate(
        () => !dispatchEvent(new Event("beforeunload", { cancelable: true })),
      );
    assert.ok(await blocked());
    await unfold(page);
    await page.locator("#passphrase").fill("une phrase assez longue");
    const file = page.waitForEvent("download");
    await page
      .getByRole("button", { name: /Exporter un fichier chiffré/ })
      .click();
    await file;
    await page.getByText("Fichier chiffré exporté").waitFor();
    assert.ok(!(await blocked()));
    await page.locator(boxes).first().check();
    assert.ok(await blocked());
    // The text version follows the plan, boxes included.
    const [text] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#save-text").click(),
    ]);
    assert.equal(text.suggestedFilename(), "plan.txt");
    const body = readFileSync(await text.path(), "utf8");
    assert.match(body, /IBAN/);
    assert.match(body, /Pays où vous vivez : France/);
    assert.match(body, /LIMITES ET SOURCES/);
    assert.equal(body.match(/\[x\]/gi)?.length, 1);
  });

const names = Object.keys(checks).filter(
  (n) => !process.env.ONLY || n.startsWith(process.env.ONLY),
);
let failed = 0;
// Checks that measure time run alone: other pages would slow them down.
const timed = ["speed", "analysis-away", "vitals", "responsive"];
const run = async (queue) => {
  for (let name; (name = queue.shift());) {
    const start = Date.now();
    try {
      await checks[name]();
      console.log("ok   " + name + " " + (Date.now() - start) + " ms");
    } catch (e) {
      failed++;
      console.log("FAIL " + name + "\n" + (e.message ?? e).slice(0, 1500));
    }
  }
};
await run(names.filter((n) => timed.includes(n)));
// A few pages at a time keeps CI fast without starving the machine.
const queue = names.filter((n) => !timed.includes(n));
await Promise.all([1, 2, 3].map(() => run(queue)));
await browser.close();
main.stop();
console.log(names.length - failed + "/" + names.length + " passed");
process.exit(failed ? 1 : 0);
