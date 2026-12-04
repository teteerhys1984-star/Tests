/* Visual verification: opens the standalone exam via file:// (no server),
   screenshots every screen on desktop + mobile, and checks the served
   single-file bundle (iframe embed) over http. */
import { chromium } from "playwright";
import { mkdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, "dist");
const out = path.join(root, "shots");
mkdirSync(out, { recursive: true });
const errors = [];

const ANSWER = () => {
  const $ = s => document.querySelector(s);
  const click = s => { const e = $(s); if (e) e.click(); };
  const opt = (q,i,o) => click(`[data-action="opt"][data-q="${q}"][data-i="${i}"][data-o="${o}"]`);
  const nav = q => click(`[data-action="nav"][data-q="${q-1}"]`);
  const sel = (q,i,v) => { const e=$(`select[data-q="${q}"][data-i="${i}"]`); e.value=v; e.dispatchEvent(new Event("change",{bubbles:true})); };
  const inp = (q,i,v) => { const e=$(`input[data-q="${q}"][data-i="${i}"]`); e.value=v; e.dispatchEvent(new Event("input",{bubbles:true})); };
  const MC={1:{a:0,b:1,c:2,d:1},3:{e:1,f:0,g:3},4:{a:1,b:0,c:3,d:2},6:{a:1,b:0,c:2,d:0},7:{a:0,b:1,c:0,d:1},9:{a:1,b:0,c:0,d:1},10:{a:1,b:1,c:2,d:1,e:2,f:1}};
  const mc=q=>{ nav(q); for(const [i,o] of Object.entries(MC[q])) opt(q,i,o); };
  mc(1);
  nav(2); [["a","bedroom"],["b","bedroom"],["c","kitchen"],["d","living room"],["e","bathroom"]].forEach(([i,v])=>sel(2,i,v));
  nav(3); [["a","grandfather"],["b","sister"],["c","brother"],["d","daughter"]].forEach(([i,v])=>sel(3,i,v)); for(const [i,o] of Object.entries(MC[3])) opt(3,i,o);
  mc(4);
  nav(5); [["v1","doctor"],["v2","country"],["v3","grandmother"],["v4","blond"],["v5","brush"],["v6","quarter past"],["v7","garden"],["v8","refrigerator"],["v9","science"],["v10","fun"],["v11","village"],["v12","river"]].forEach(([i,v])=>inp(5,i,v));
  mc(6); mc(7);
  nav(8);
  const want=[0,1,2,3,4].map(id=>window.__exam.QS[7].order.activities.find(a=>a.id===id).text);
  for(let pos=0;pos<5;pos++){ for(let g=0;g<12;g++){ const cards=[...document.querySelectorAll("#orderlist .ocard")]; const texts=cards.map(c=>c.querySelector(".otext").textContent); const idx=texts.indexOf(want[pos]); if(idx===pos)break; cards[idx].querySelector('[data-action="ord-up"]').click(); } }
  mc(9); mc(10);
};

async function shoot(page, name, full=true){
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(out, name+".png"), fullPage: full });
  console.log("shot:", name);
}

const browser = await chromium.launch();

/* ---------- desktop, standalone file:// ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", e => errors.push("desktop pageerror: "+e.message));
  await page.goto("file://" + path.join(dist, "exam.html"));
  await page.waitForTimeout(900);
  await shoot(page, "01-desktop-welcome");
  await page.fill("#student-name", "Lina Hassan");
  await page.click("#start-btn");
  await shoot(page, "02-desktop-q1");
  for (const [q, name] of [[2,"03-desktop-q2-match"],[3,"04-desktop-q3-avatars"],[4,"05-desktop-q4-clocks"],[5,"06-desktop-q5-vocab"],[8,"07-desktop-q8-order"],[9,"08-desktop-q9-scene"],[10,"09-desktop-q10-reading"]]) {
    await page.click(`[data-action="nav"][data-q="${q-1}"]`);
    await shoot(page, name);
  }
  await page.evaluate(ANSWER);
  await page.click("#submit-btn");
  await page.waitForTimeout(1400);
  await shoot(page, "10-desktop-results");
  const score = await page.textContent(".scoreline");
  console.log("desktop score line:", score.trim());
  if (!score.includes("55 / 55")) errors.push("desktop full run did not score 55/55");
  await page.click("[data-action='t-open']");
  await page.fill("#tpass", "somer173");
  await page.click("[data-action='t-unlock']");
  await shoot(page, "11-desktop-teacher-key");
  await page.click("[data-action='t-tab'][data-tab='att']");
  await shoot(page, "12-desktop-teacher-attempts");
  await ctx.close();
}

/* ---------- mobile, standalone file:// ---------- */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.on("pageerror", e => errors.push("mobile pageerror: "+e.message));
  await page.goto("file://" + path.join(dist, "exam.html"));
  await page.waitForTimeout(900);
  await shoot(page, "20-mobile-welcome");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 1) errors.push("mobile welcome horizontal overflow: "+overflow+"px");
  await page.fill("#student-name", "Omar N");
  await page.click("#start-btn");
  await shoot(page, "21-mobile-q1");
  await page.click("[data-action='nav'][data-q='3']");
  await shoot(page, "22-mobile-q4-clocks");
  await page.click("[data-action='nav'][data-q='4']");
  await shoot(page, "23-mobile-q5-vocab");
  await page.click("[data-action='nav'][data-q='8']");
  await shoot(page, "24-mobile-q9-scene");
  const overflow2 = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow2 > 1) errors.push("mobile exam horizontal overflow: "+overflow2+"px");
  await page.evaluate(ANSWER);
  await page.click("#submit-btn");
  await page.waitForTimeout(1400);
  await shoot(page, "25-mobile-results");
  await ctx.close();
}

/* ---------- served single-file bundle (iframe embed) ---------- */
{
  const server = http.createServer((req,res)=>{
    let p = req.url.split("?")[0]; if (p==="/") p="/index.html";
    const f = path.join(dist, p);
    if (existsSync(f)) { res.setHeader("content-type","text/html; charset=utf-8"); res.end(readFileSync(f)); }
    else { res.statusCode=404; res.end("not found"); }
  });
  await new Promise(r=>server.listen(0,r));
  const port = server.address().port;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", e => errors.push("bundle pageerror: "+e.message));
  await page.goto("http://localhost:"+port+"/");
  await page.waitForTimeout(1200);
  const frame = page.frames().find(f => f !== page.mainFrame());
  if (!frame) errors.push("bundle: exam iframe missing");
  else {
    await frame.waitForSelector("#student-name");
    await frame.fill("#student-name", "Bundle Check");
    await frame.click("#start-btn");
    await frame.waitForSelector("#qcard");
    const saved = await frame.evaluate(() => localStorage.getItem("g4u1exam.state.v1"));
    if (!saved || !saved.includes("Bundle Check")) errors.push("bundle: localStorage not working in iframe");
    await page.screenshot({ path: path.join(out, "30-bundle-exam.png") });
    console.log("shot: 30-bundle-exam (served single-file bundle works)");
  }
  await ctx.close();
  server.close();
}

await browser.close();
if (errors.length) { console.error("\nVISUAL ERRORS:\n"+errors.join("\n")); process.exit(1); }
console.log("\nVISUAL CHECKS PASSED — no page errors, no mobile overflow, standalone + bundle both work.");
