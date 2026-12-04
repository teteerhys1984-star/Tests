import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";

const shots = "/tmp/shots";
fs.mkdirSync(shots, { recursive: true });
const url = "file://" + path.resolve("dist/index.html");
const errors = [];
let checks = 0, bad = 0;
const ok = (c, m) => { checks++; if (!c) { bad++; console.error("  ✗", m); } };

const browser = await chromium.launch();

/* ---------- desktop ---------- */
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push("pageerror: " + e));
page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });

await page.goto(url);
await page.waitForTimeout(1500);
ok(await page.locator("#student-name").count() === 1, "welcome renders from file://");
await page.screenshot({ path: shots + "/01-welcome-desktop.png" });

await page.fill("#student-name", "Lina Demo");
await page.getByRole("button", { name: "Start Exam" }).click();
await page.waitForTimeout(600);
ok(await page.locator('nav[aria-label="Question navigation"] button').count() === 10, "exam starts");
await page.locator('[aria-label="Options for part a)"] button').first().click();
await page.waitForTimeout(200);

/* real-browser reload restoration */
await page.reload();
await page.waitForTimeout(900);
ok(await page.locator('nav[aria-label="Question navigation"] button').count() === 10, "reload restores in-progress exam");
ok(await page.locator('[aria-label="Options for part a)"] button').first().getAttribute("aria-pressed") === "true", "reload restores selected answer");

const pill = (i) => page.locator('nav[aria-label="Question navigation"] button').nth(i);
await pill(1).click(); await page.waitForTimeout(450);
await page.screenshot({ path: shots + "/02-exam-map-desktop.png" });
await pill(3).click(); await page.waitForTimeout(450);
await page.screenshot({ path: shots + "/03-exam-timetable-desktop.png" });
await pill(6).click(); await page.waitForTimeout(450);
await page.screenshot({ path: shots + "/04-exam-passage-desktop.png" });
await pill(7).click(); await page.waitForTimeout(450);
await page.locator("section input[type=text]").nth(0).fill("between");
await page.locator("section input[type=text]").nth(1).fill("always");
await page.screenshot({ path: shots + "/05-exam-vocab-desktop.png" });

await page.getByRole("button", { name: "Submit Exam" }).first().click();
await page.waitForTimeout(1600);
ok(await page.getByText("3 / 56").count() > 0, "results score 3/56 shown");
await page.screenshot({ path: shots + "/06-results-desktop.png" });
await page.getByRole("button", { name: "Expand all" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: shots + "/07-results-expanded.png", fullPage: false });

await page.getByRole("button", { name: "Teacher Area" }).click();
await page.fill("#teacher-pw", "somer173");
await page.getByRole("button", { name: "Unlock" }).click();
await page.waitForTimeout(500);
ok(await page.locator(".key-card").count() === 10, "teacher key renders");
await page.screenshot({ path: shots + "/08-teacher-desktop.png" });
await ctx.close();

/* ---------- mobile ---------- */
const mctx = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const mp = await mctx.newPage();
mp.on("pageerror", (e) => errors.push("mobile pageerror: " + e));
await mp.goto(url);
await mp.waitForTimeout(1300);
await mp.screenshot({ path: shots + "/09-welcome-mobile.png" });
await mp.fill("#student-name", "Omar Mobile");
await mp.getByRole("button", { name: "Start Exam" }).click();
await mp.waitForTimeout(500);
await mp.screenshot({ path: shots + "/10-exam-q1-mobile.png" });
await mp.locator('nav[aria-label="Question navigation"] button').nth(7).click();
await mp.waitForTimeout(450);
await mp.locator("section input[type=text]").nth(0).fill("between");
await mp.screenshot({ path: shots + "/11-exam-vocab-mobile.png" });
/* horizontal overflow check */
const overflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
ok(overflow <= 1, "no horizontal overflow on mobile (was " + overflow + "px)");
await mp.getByRole("button", { name: "Submit Exam" }).first().click();
await mp.waitForTimeout(1500);
await mp.screenshot({ path: shots + "/12-results-mobile.png" });
const moverflow = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
ok(moverflow <= 1, "no horizontal overflow on mobile results");
await mctx.close();

await browser.close();
console.log(`visual checks: ${checks - bad}/${checks} ok`);
console.log("browser errors:", errors.length ? errors : "none");
process.exit(bad || errors.length ? 1 : 0);
