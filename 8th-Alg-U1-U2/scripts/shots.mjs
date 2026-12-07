import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(__dirname, "..", "shots");
fs.mkdirSync(SHOTS, { recursive: true });
const BASE = "http://127.0.0.1:8099/index.html";
const KEY = [
  ["1", "3", "4"],
  ["4", "1", "2"],
  ["3", "4", "2"],
  ["4", "3", "1"],
  ["2", "1", "4"],
  ["3", "4", "1"],
  ["2", "3", "4"],
  ["2", "3", "4"],
  ["2", "1", "1"],
  ["3", "2", "1"],
];

const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(900);
await page.fill("#student-name", "أحمد خالد");
await page.getByRole("button", { name: "بدء الاختبار" }).click();
await page.waitForTimeout(400);

for (let qi = 0; qi < KEY.length; qi++) {
  const secs = await page.$$("article section");
  for (let bi = 0; bi < 3; bi++) {
    const btns = await secs[bi].$$("ul li button");
    const labels = await secs[bi].$$eval("ul li button > span:first-child", (els) =>
      els.map((e) => e.textContent.trim())
    );
    const idx = labels.indexOf(KEY[qi][bi]);
    if (idx >= 0) await btns[idx].click();
    await page.waitForTimeout(30);
  }
  if (qi < KEY.length - 1) {
    await page.getByRole("button", { name: "التالي", exact: true }).click();
    await page.waitForTimeout(80);
  }
}
await page.getByRole("button", { name: "تسليم الاختبار" }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(SHOTS, "11-results-top.png") });
await page.evaluate(() => window.scrollTo(0, 900));
await page.waitForTimeout(250);
await page.screenshot({ path: path.join(SHOTS, "12-review-branch.png") });

await page.evaluate(() => {
  window.location.hash = "#teacher";
});
await page.waitForTimeout(300);
await page.fill("#teacher-pass", "somer173");
await page.getByRole("button", { name: "دخول" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: path.join(SHOTS, "13-teacher-top.png") });
await page.evaluate(() => window.scrollTo(0, 700));
await page.waitForTimeout(250);
await page.screenshot({ path: path.join(SHOTS, "14-teacher-branch.png") });

const m = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const mp = await m.newPage();
await mp.goto(BASE, { waitUntil: "networkidle" });
await mp.waitForTimeout(800);
await mp.fill("#student-name", "سارة العلي");
await mp.getByRole("button", { name: "بدء الاختبار" }).click();
await mp.waitForTimeout(400);
await mp.screenshot({ path: path.join(SHOTS, "15-question-mobile.png") });

await browser.close();
console.log("shots done");
