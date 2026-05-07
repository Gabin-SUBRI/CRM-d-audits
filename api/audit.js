const puppeteer = require("puppeteer-core");
const chromium = require("@sparticuz/chromium");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  let { url } = req.body;
  if (!url) return res.status(400).json({ error: "URL manquante" });
  if (!url.startsWith("http")) url = "https://" + url;

  const browser = await puppeteer.launch({
    args: chromium.args,
    defaultViewport: chromium.defaultViewport,
    executablePath: await chromium.executablePath(),
    headless: chromium.headless,
  });

  const page = await browser.newPage();

  try {
    await page.goto(url, { waitUntil: "networkidle2", timeout: 25000 });
  } catch (e) {
    await browser.close();
    return res
      .status(500)
      .json({ error: `Impossible d'accéder à ce site : ${e.message}` });
  }

  // Injecter axe-core
  const axeSource = require("fs").readFileSync(
    require.resolve("axe-core/axe.min.js"),
    "utf8",
  );
  await page.evaluate(axeSource);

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

  const byImpact = {
    critical: violations.filter((v) => v.impact === "critical"),
    serious: violations.filter((v) => v.impact === "serious"),
    moderate: violations.filter((v) => v.impact === "moderate"),
    minor: violations.filter((v) => v.impact === "minor"),
  };

  res.json({
    url,
    date: new Date().toLocaleString("fr-FR"),
    score,
    passCount,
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
  });
};
