import { chromium } from "playwright";

const BASE = "http://127.0.0.1:8123/index.html";

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.fill("#student-name", "أحمد العلي");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(400);

  const report = [];
  for (const qIndex of [2, 3, 5, 6, 7, 9, 10]) {
    await page.locator(`button[aria-label="السؤال ${qIndex}"]`).click();
    await page.waitForTimeout(250);
    const figs = page.locator("figure");
    const count = await figs.count();
    for (let i = 0; i < count; i++) {
      const fig = figs.nth(i);
      const cap = (await fig.locator("figcaption").innerText().catch(() => "")) .slice(0, 70);
      await fig.scrollIntoViewIfNeeded();
      await page.waitForTimeout(60);
      const path = `qa-shots/diagram-q${qIndex}-${i}.png`;
      await fig.screenshot({ path });
      report.push({ qIndex, i, path, cap });
    }
  }

  await page.setViewportSize({ width: 320, height: 700 });
  await page.evaluate(() => {
    const raw = localStorage.getItem("physics7.exam.v1");
    if (!raw) return;
    const state = JSON.parse(raw);
    state.currentQuestion = 2;
    localStorage.setItem("physics7.exam.v1", JSON.stringify(state));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const overflow = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));
  await page.locator("figure").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  await page.locator("figure").first().screenshot({ path: "qa-shots/diagram-mobile-320.png" });

  await browser.close();
  console.log(JSON.stringify({ report, overflow, errors }, null, 2));
}

main().catch((e) => {
  console.error("QA2_FAILED", e);
  process.exit(1);
});
