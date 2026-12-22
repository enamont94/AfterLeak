// Browser checks against the production build: npm run build && npm run e2e
// Options: ARTIFACTS=dir keeps screenshots and PDFs. ONLY=name runs one group.
import assert from "node:assert/strict";
import { createReadStream, existsSync, mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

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
  ".webmanifest": "application/manifest+json",
};
// Same security headers as production.
const server = createServer((req, res) => {
  const path = normalize(new URL(req.url, "http://x").pathname);
  const file = join(root, path === "/" ? "index.html" : path);
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  for (const { key, value } of vercel.headers[0].headers)
    res.setHeader(key, value);
  res.setHeader("Content-Type", types[extname(file)] ?? "text/plain");
  createReadStream(file).pipe(res);
}).listen(0);
await new Promise((ready) => server.once("listening", ready));
const base = "http://localhost:" + server.address().port + "/";
const folder = process.env.ARTIFACTS;
if (folder) mkdirSync(folder, { recursive: true });
const browser = await chromium.launch();

async function visit(run, { mocks = true, ...options } = {}) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    locale: "fr-FR",
    reducedMotion: "reduce",
    acceptDownloads: true,
    ...options,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const problems = [],
    external = [];
  page.on("pageerror", (e) => problems.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error" && !/net::ERR|Failed to load/.test(m.text()))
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
  } finally {
    await context.close();
  }
}
async function inspect(page, step) {
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth - innerWidth,
  );
  assert.ok(wide <= 1, step + " overflows by " + wide);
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
const next = (page) => page.locator("#notice-panel .primary").click();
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
for (const width of [320, 375, 768, 1280, 1920])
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
              ". L’IBAN a été volé mais la carte bancaire n’est pas concernée. Votre téléphone a pu être consulté.",
          );
        await inspect(page, "notice");
        await next(page);
        const values = await page
          .locator(".mention select")
          .evaluateAll((els) => els.map((x) => x.value).sort());
        assert.deepEqual(values, [
          "CONFIRMED_EXPOSURE",
          "EXPLICITLY_EXCLUDED",
          "POSSIBLE_EXPOSURE",
        ]);
        await page.locator(".mention summary").first().click();
        await page.locator(".personal input").fill("Anaïs");
        await inspect(page, "review");
        await page.locator(".review .primary").click();
        assert.match(await page.locator("h1").innerText(), /Anaïs/);
        assert.equal(
          await page.evaluate(() => document.activeElement.tagName),
          "H1",
        );
        await page.locator(".task input").first().check();
        for (const el of await page.locator(".results details").all())
          await el.evaluate((d) => (d.open = true));
        await page.locator("#letters select").selectOption("access");
        await inspect(page, "plan");
        if (folder && [375, 1280].includes(width))
          await page.screenshot({ path: `${folder}/plan-${width}.png` });
        await page.locator("[aria-controls=delivery]").click();
        await page.locator("input[type=email]").fill("invalid");
        assert.ok(await page.locator("#delivery .primary").isDisabled());
        const shared = await page.locator("#delivery textarea").inputValue();
        assert.ok(!shared.includes(mark) && !shared.includes("Anaïs"));
        await inspect(page, "sharing");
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
    assert.ok((await page.locator(".task").count()) >= 4);
    assert.ok(await page.locator("[data-action=clarify]").isVisible());
  });

checks.catalogue = () =>
  visit(
    async ({ page, external }) => {
      await page.locator("[data-door=search]").click();
      assert.deepEqual(external, []);
      await page.locator("#company").fill("exemple.fr");
      await page.locator("#lookup form .primary").first().click();
      await page.locator(".hits button").first().click();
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
  visit(async ({ page }) => {
    await page.locator("[data-door=search]").click();
    await page.locator("#company").fill("exemple");
    await page.locator("#lookup form .primary").first().click();
    await page.getByText("injoignable").waitFor();
    await inspect(page, "provider down");
    await page.locator("[data-door=protect]").click();
    await page.locator("#protect .primary").click();
    assert.ok(await page.locator(".results").isVisible());
  });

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
    assert.match(found, /Passeport.*déclarée/i);
    assert.match(found, /Mot de passe.*écartée/i);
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

checks.vault = () =>
  visit(async ({ page }) => {
    await page.locator("[data-door=protect]").click();
    await page.locator(".pick").nth(6).click();
    await page.locator("#protect .primary").click();
    await page.locator(".task input").first().check();
    await page.locator("#notes").fill("Appel du 3, dossier SECRET42");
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
    await page.reload();
    await inspect(page, "locked case");
    await page.locator("#unlock").fill("mauvaise phrase secrète");
    await page.locator(".unlock .primary").click();
    await page.getByText("Phrase incorrecte").waitFor();
    await page.locator("#unlock").fill("une phrase secrète longue");
    await page.locator(".unlock .primary").click();
    await page.locator("#notes").waitFor();
    assert.match(await page.locator("#notes").inputValue(), /SECRET42/);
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
    await page.locator("#notes").waitFor();
  });

checks.offline = () =>
  visit(async ({ page, context }) => {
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
    await context.setOffline(true);
    await page.reload();
    await page.locator("#notice").waitFor();
    await load();
    await page.locator(".insight li").first().waitFor();
    await next(page);
    await page.locator(".review .primary").click();
    assert.ok((await page.locator(".task").count()) > 3);
    await page.reload();
    await page.locator("[data-door=search]").click();
    await page.locator("#company").fill("exemple");
    await page.locator("#lookup form .primary").first().click();
    await page.getByText("Vous êtes hors ligne").waitFor();
  });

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
      const text = await page.locator("main").innerText();
      assert.doesNotMatch(text, /\b(votre|données|Déclarées|Sous 24)\b/);
      await page.locator("header button").click();
      assert.match(await page.locator("h1").innerText(), /Votre plan/);
      await page.reload();
      assert.equal(
        await page.evaluate(() => document.documentElement.lang),
        "fr",
      );
    },
    { locale: "en-GB" },
  );

checks.pdf = () =>
  visit(async ({ page }) => {
    const secret = "MarqueurPrive";
    await page.locator("#notice").fill(secret + " : votre IBAN a été volé.");
    const early = await page.pdf({ preferCSSPageSize: true });
    await next(page);
    await page.locator(".review .primary").click();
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

const names = Object.keys(checks).filter(
  (n) => !process.env.ONLY || n.startsWith(process.env.ONLY),
);
let failed = 0;
// A few pages at a time keeps CI fast without starving the machine.
const queue = [...names];
await Promise.all(
  [1, 2, 3].map(async () => {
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
  }),
);
await browser.close();
server.close();
console.log(names.length - failed + "/" + names.length + " passed");
process.exit(failed ? 1 : 0);
