import express from "express";
import puppeteer from "puppeteer";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { dirname } from "path";

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json());
app.use(express.static("public"));

async function runAudit(url) {
  const browser = await puppeteer.launch({
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
    ],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });
  } catch (e) {
    await browser.close();
    throw new Error(`Impossible d'accéder à ce site : ${e.message}`);
  }

  // ── Capture d'écran en base64 ──
  let screenshotBase64 = null;
  try {
    const screenshotBuffer = await page.screenshot({
      fullPage: false,
      type: "jpeg",
      quality: 80,
      clip: { x: 0, y: 0, width: 1280, height: 800 },
    });
    screenshotBase64 = screenshotBuffer.toString("base64");
  } catch (e) {
    console.warn("Screenshot échoué :", e.message);
  }

  // ── Récupérer le nom du site ──
  const siteName = await page.evaluate(() => {
    return (
      document.querySelector('meta[property="og:site_name"]')?.content ||
      document.querySelector('meta[name="application-name"]')?.content ||
      document.title ||
      null
    );
  });

  const axePath = require.resolve("axe-core");
  await page.addScriptTag({ path: axePath });

  const axeResults = await page.evaluate(async () => {
    return await window.axe.run(document, {
      runOnly: ["wcag2a", "wcag2aa", "wcag21aa"],
    });
  });

  const rgaaChecks = await page.evaluate(() => {
    const bodyText = document.body.innerText.toLowerCase();
    const mentionPatterns = [
      "accessibilité : totalement conforme",
      "accessibilité : partiellement conforme",
      "accessibilité : non conforme",
      "accessibilite : totalement conforme",
      "accessibilite : partiellement conforme",
      "accessibilite : non conforme",
    ];
    const hasMention = mentionPatterns.some((p) => bodyText.includes(p));
    const links = Array.from(document.querySelectorAll("a"));
    const hasDeclarationLink = links.some((a) => {
      const href = (a.href || "").toLowerCase();
      const text = (a.innerText || "").toLowerCase();
      return (
        href.includes("accessibilit") ||
        text.includes("accessibilit") ||
        text.includes("déclaration")
      );
    });
    const images = Array.from(document.querySelectorAll("img"));
    const imagesWithoutAlt = images.filter(
      (img) => !img.alt && img.alt !== "",
    ).length;
    const inputs = Array.from(
      document.querySelectorAll(
        'input:not([type="hidden"]):not([type="submit"]):not([type="button"])',
      ),
    );
    const inputsWithoutLabel = inputs.filter((input) => {
      const id = input.id;
      const hasLabel = id && document.querySelector(`label[for="${id}"]`);
      const hasAriaLabel =
        input.getAttribute("aria-label") ||
        input.getAttribute("aria-labelledby");
      return !hasLabel && !hasAriaLabel;
    }).length;
    return {
      hasMention,
      hasDeclarationLink,
      imagesWithoutAlt,
      inputsWithoutLabel,
      htmlLang: document.documentElement.lang || null,
      pageTitle: document.title || null,
      h1Count: document.querySelectorAll("h1").length,
    };
  });

  await browser.close();

  const violations = axeResults.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    description: v.help,
    detail: v.description,
    count: v.nodes.length,
    helpUrl: v.helpUrl,
  }));

  const passCount = axeResults.passes.length;
  const totalChecks = passCount + violations.length;
  const score =
    totalChecks > 0 ? Math.round((passCount / totalChecks) * 100) : 0;

  // ── Score légal RGAA (sur 6 critères) ──
  const rgaaScore = (() => {
    let ok = 0;
    if (rgaaChecks.hasMention) ok++;
    if (rgaaChecks.hasDeclarationLink) ok++;
    if (rgaaChecks.htmlLang) ok++;
    if (rgaaChecks.h1Count === 1) ok++;
    if (rgaaChecks.imagesWithoutAlt === 0) ok++;
    if (rgaaChecks.inputsWithoutLabel === 0) ok++;
    return { ok, total: 6 };
  })();

  const byImpact = {
    critical: violations.filter((v) => v.impact === "critical"),
    serious: violations.filter((v) => v.impact === "serious"),
    moderate: violations.filter((v) => v.impact === "moderate"),
    minor: violations.filter((v) => v.impact === "minor"),
  };

  return {
    url,
    siteName,
    date: new Date().toLocaleString("fr-FR"),
    score,
    rgaaScore,
    passCount,
    screenshotBase64,
    rgaa: rgaaChecks,
    violations,
    byImpact,
    summary: {
      total: violations.length,
      critical: byImpact.critical.length,
      serious: byImpact.serious.length,
      moderate: byImpact.moderate.length,
      minor: byImpact.minor.length,
    },
  };
}

app.post("/api/audit", async (req, res) => {
  let { url } = req.body;
  if (!url) return res.status(400).json({ error: "URL manquante" });
  if (!url.startsWith("http")) url = "https://" + url;

  console.log(`🔍 Audit de ${url}...`);

  try {
    const results = await runAudit(url);
    console.log(`✅ Audit terminé — score : ${results.score}/100`);
    res.json(results);
  } catch (err) {
    console.error(`❌ Erreur : ${err.message}`);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚀 Serveur démarré sur le port ${PORT}\n`);
});
