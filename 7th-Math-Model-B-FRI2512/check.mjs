import { chromium } from "playwright";
import chrome from "@sparticuz/chromium";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import fs from "node:fs";
const browser = await chromium.launch({
  args: ["--no-sandbox", "--disable-gpu"],
  executablePath: await chrome.executablePath(),
});
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
p.setDefaultTimeout(30000);
p.on("pageerror", console.error);
const btn = (name) => p.getByRole("button", { name, exact: true });
const click = (name) => btn(name).click();
const shot = async (n, m = false) => {
  await p.setViewportSize(
    m ? { width: 390, height: 844 } : { width: 1440, height: 900 },
  );
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(250);
  await p.screenshot({
    path: `${n}.png`,
    fullPage: n === "mob" || n === "geometry",
  });
  execSync(`convert ${n}.png -resize '740x880>' ${n}.jpg`);
};
try {
  await p.goto("http://localhost:5173");
  await p.waitForSelector(".start");
  await p.waitForLoadState("networkidle");
  await shot("home");
  await shot("small", true);
  assert.equal(
    await p.locator("footer a").first().getAttribute("href"),
    "tel:0930215022",
  );
  assert.equal(
    await p.locator("footer a").last().getAttribute("href"),
    "https://wa.me/963930215022",
  );
  await click("كتم الصوت");
  await click("تشغيل الصوت");
  await p.fill("input", "نور");
  await click("بدء الاختبار");
  await p.locator(".option").nth(1).click();
  await p.locator(".keys button").first().click();
  await shot("desk");
  await shot("mob", true);
  await p.reload();
  await p.waitForSelector(".picked");
  assert.equal(await p.inputValue("textarea"), "7");
  await click("التالي");
  assert.equal(await p.inputValue("textarea"), "");
  await click("السابق");
  assert.equal(await p.inputValue("textarea"), "7");
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.locator(".numbers button").nth(3).click();
  const steps = p.locator("textarea").first();
  await steps.focus();
  for (const n of ["8", "×", "3", "=", "2", "4"])
    await p.locator(".keys button").filter({ hasText: n }).first().click();
  assert.equal(await steps.inputValue(), "8×3=24");
  await p.locator("textarea").last().fill("6");
  await p.reload();
  assert.equal(await p.locator("textarea").last().inputValue(), "6");
  assert.equal(await steps.inputValue(), "8×3=24");
  await shot("step");
  await click("القوى والكسور");
  await p.locator(".keys button").first().click();
  await click("تراجع");
  assert.equal(await p.locator("textarea").last().inputValue(), "6");
  await p.locator(".numbers button").nth(7).click();
  const grid = p.locator("svg.diagram");
  let box = await grid.boundingBox();
  for (const [x, y] of [
    [1, 1],
    [5, 1],
    [7, 5],
    [3, 5],
  ])
    await grid.click({
      position: {
        x: ((32 + x * 36) * box.width) / 360,
        y: ((240 - y * 36) * box.height) / 280,
      },
    });
  assert.equal(await grid.locator("circle").count(), 4);
  await p.locator("textarea").last().fill("D(3,5)");
  await click("التالي");
  await shot("geometry");
  await p.locator(".numbers button").nth(8).click();
  await shot("angles");
  await p.addStyleTag({ content: "*{transition:none!important}" });
  for (const j of [0, 1, 2]) {
    await p.locator(".tabs button").nth(j).click();
    const keys = p.locator(".keys button");
    for (let k = 0; k < (await keys.count()); k++) {
      await keys.nth(k).click();
      assert.ok((await p.locator("textarea").last().inputValue()).length);
      await click("تراجع");
      assert.equal(await p.locator("textarea").last().inputValue(), "");
    }
  }
  let n = 0;
  for (let j = 0; j < 10; j++) {
    await p.locator(".numbers button").nth(j).click();
    for (let k = 0; k < (await p.locator(".branches button").count()); k++) {
      await p.locator(".branches button").nth(k).click();
      assert.equal(await p.locator(".pad").count(), 1);
      assert.equal(await p.locator(".review").count(), 0);
      n++;
    }
  }
  assert.equal(n, 32);
  await shot("last", true);
  await p.setViewportSize({ width: 1440, height: 900 });
  await click("تسليم الاختبار");
  await p.waitForSelector(".review");
  await shot("result");
  console.log(await p.innerText("h1"));
  assert.match(await p.innerText("h1"), /10%/);
  const file = p.waitForEvent("download");
  await click("تقرير TXT");
  const down = await file;
  assert.ok(fs.readFileSync(await down.path(), "utf8").includes("نور"));
  await click("منطقة المعلّم");
  await p.fill("input", "somer173");
  await click("دخول");
  await click("دليل التصحيح");
  assert.equal(await p.locator("article").count(), 32);
  await click("ورقة الاختبار");
  assert.equal(await p.locator("article").count(), 32);
  await click("محاولات الطلاب");
  await p.locator("section button").first().click();
  assert.equal(await p.locator(".submission").count(), 32);
  console.log("browser checks complete");
} finally {
  await browser.close();
}
