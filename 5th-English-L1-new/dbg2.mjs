
import { chromium } from "playwright";
const b = await chromium.launch();
const c = await b.newContext({viewport:{width:1280,height:950}});
const p = await c.newPage();
await p.goto("http://127.0.0.1:8099", {waitUntil:"networkidle"});
await p.evaluate(() => localStorage.clear());
await p.reload({waitUntil:"networkidle"});
await p.fill("#student-name", "test");
await p.getByRole("button",{name:"ابدأ الاختبار"}).click();
await p.waitForTimeout(300);
await p.click('[aria-label="السؤال 7"]');
await p.waitForTimeout(300);

// Check what chips are visible
const chips = await p.locator("article button").allInnerTexts();
console.log("all chips:", JSON.stringify(chips));

// Click sentence 1
for (const w of ["I","borrow","books","from","the","library"]) {
  const btn = p.locator("article button").filter({hasText: new RegExp("^" + w + "$")}).first();
  const t = await btn.innerText();
  console.log("clicking:", t);
  await btn.click();
  await p.waitForTimeout(100);
}

// Check placed chips
const placed = await p.evaluate(() => {
  const divs = document.querySelectorAll("article .border-dashed button");
  return [...divs].map(d => d.textContent.trim());
});
console.log("placed 1:", JSON.stringify(placed));

// Click sentence 2
for (const w of ["We","play","in","the","playground","at","break"]) {
  const btn = p.locator("article button").filter({hasText: new RegExp("^" + w + "$")}).first();
  const t = await btn.innerText();
  console.log("clicking:", t);
  await btn.click();
  await p.waitForTimeout(100);
}

const placed2 = await p.evaluate(() => {
  const containers = document.querySelectorAll("article .border-dashed");
  return [...containers].map(c => [...c.querySelectorAll("button")].map(b => b.textContent.trim()));
});
console.log("placed 2:", JSON.stringify(placed2));

await b.close();
