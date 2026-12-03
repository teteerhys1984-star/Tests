import { chromium } from "playwright";
import fs from "node:fs";

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("http://localhost:4173", { waitUntil: "networkidle" });

const name = await page.evaluate(async () => {
  const blob = new Blob(["hello report"], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "تقرير-اختبار-الجبر-الصف-الثامن-سارة-العلي.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return a.download;
});

const [dl] = await Promise.all([
  page.waitForEvent("download", { timeout: 5000 }).catch(() => null),
  page.evaluate(() => {}),
]);
console.log("anchor.download attr =", name);
console.log("playwright suggested =", dl ? dl.suggestedFilename() : "none");
if (dl) {
  const p = await dl.path();
  console.log("temp path =", p);
}
await browser.close();
