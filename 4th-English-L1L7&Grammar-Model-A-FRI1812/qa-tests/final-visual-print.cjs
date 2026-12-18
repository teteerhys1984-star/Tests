const fs=require('fs'); const path=require('path');
const { chromium } = require('/home/user/sandbox/node_modules/playwright');
const { QUESTIONS } = require('/tmp/exam.cjs');
const BASE='http://127.0.0.1:4184/'; const OUT='/home/user/sandbox/qa-screens';
let fails=0; const check=(n,c,d)=>{ if(!c) fails++; console.log(`${c?'PASS':'FAIL'}  ${n}${c?'':'  → '+String(d).slice(0,300)}`); };
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  /* 1. mobile exam first-paint position & screenshot */
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
  await p.goto(BASE,{waitUntil:'load'}); await p.locator('#student-name').fill('Layth'); await p.getByRole('button',{name:'Start Exam',exact:true}).click(); await p.locator('article.question-card').waitFor(); await p.waitForTimeout(200);
  const pos=await p.evaluate(()=>{ const card=document.querySelector('article.question-card'); const firstBranch=document.querySelector('section.branch-card'); const arabic=document.querySelector('.arabic-word'); const r=(e)=>{const b=e.getBoundingClientRect(); return {top:Math.round(b.top+scrollY), bottom:Math.round(b.bottom+scrollY)};}; return {card:r(card), first:r(firstBranch), arabic:r(arabic), vh:innerHeight, banner:!!document.querySelector('.info-banner'), bannerDisplay:getComputedStyle(document.querySelector('.info-banner')).display}; });
  console.log('mobile layout metrics:', JSON.stringify(pos));
  check('info banner hidden on mobile', pos.bannerDisplay==='none', pos.bannerDisplay);
  check('first answer prompt starts within the first mobile screen (≤ 844px)', pos.arabic.top < pos.vh, pos.arabic.top);
  check('no horizontal overflow at 390px', await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.screenshot({path:path.join(OUT,'exam-mobile.png')});
  // choice + reading shots on mobile
  await p.getByRole('button',{name:'Show map',exact:true}).click();
  await p.locator('button[aria-label^="Question 2:"]').click(); await p.waitForFunction(()=>document.querySelector('article.question-card')?.id==='question-2'); await p.waitForTimeout(150);
  await p.screenshot({path:path.join(OUT,'exam-choice-mobile.png')});
  await p.getByRole('button',{name:'Show map',exact:true}).click();
  await p.locator('button[aria-label^="Question 3:"]').click(); await p.waitForFunction(()=>document.querySelector('article.question-card')?.id==='question-3'); await p.waitForTimeout(150);
  await p.screenshot({path:path.join(OUT,'exam-reading-mobile.png')});
  check('no Arabic outside the vocabulary prompts on the reading question', await p.evaluate(()=>{ const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())){ if(/[\u0600-\u06FF]/.test(n.nodeValue||'')){ return false; } } return true; }));
  await ctx.close();

  /* 2. desktop choice/reading shots + print preview under print media */
  const ctx2=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const q=await ctx2.newPage(); const errs2=[]; q.on('pageerror',e=>errs2.push(e.message)); q.on('console',m=>{if(m.type()==='error')errs2.push(m.text());});
  await q.goto(BASE,{waitUntil:'load'}); await q.locator('#student-name').fill('Visual QA'); await q.getByRole('button',{name:'Start Exam',exact:true}).click(); await q.locator('article.question-card').waitFor();
  await q.locator('button[aria-label^="Question 2:"]').click(); await q.waitForFunction(()=>document.querySelector('article.question-card')?.id==='question-2'); await q.waitForTimeout(400);
  await q.screenshot({path:path.join(OUT,'exam-choice-desktop.png')});
  await q.locator('button[aria-label^="Question 3:"]').click(); await q.waitForFunction(()=>document.querySelector('article.question-card')?.id==='question-3'); await q.waitForTimeout(400);
  await q.screenshot({path:path.join(OUT,'exam-reading-desktop.png')});
  // build the print PDF through the app's real flow
  await q.evaluate(()=>{ window.print=()=>{}; });
  await q.getByLabel('Open Teacher Area').click(); await q.locator('#teacher-password').fill('somer173'); await q.getByRole('button',{name:'Enter Teacher Area',exact:true}).click(); await q.locator('h1').filter({hasText:'Exam key, marking and results'}).waitFor();
  // open the attempt flow is not needed for the guide; intercept DOM through the print portal instead
  const captured = await q.evaluate(async () => {
    // clicking the print button schedules window.print via PrintPortal; capture the sheet just before print
    return await new Promise((resolve) => {
      window.print = () => { const root=document.getElementById('print-root'); resolve({ html: root ? root.innerHTML : '', css: Array.from(document.querySelectorAll('style')).map(s=>s.textContent).join('\n') }); };
      const btn = Array.from(document.querySelectorAll('button')).find(b => /Print teacher guide/i.test(b.textContent||''));
      btn.click();
    });
  });
  check('captured print sheet has 20 questions and 60 branches', (captured.html.match(/print-q/g)||[]).length===20 && (captured.html.match(/print-branch/g)||[]).length===60, (captured.html.match(/print-q/g)||[]).length+'/'+(captured.html.match(/print-branch/g)||[]).length);
  const pp=await ctx2.newPage();
  await pp.setViewportSize({width:816,height:1056});
  await pp.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${captured.css}</style></head><body><div id="print-root">${captured.html}</div></body></html>`,{waitUntil:'load'});
  await pp.emulateMedia({media:'print'});
  await pp.waitForTimeout(500);
  const sheetMetrics = await pp.evaluate(()=>{ const root=document.getElementById('print-root'); return { display:getComputedStyle(root).display, h:root.scrollHeight, w:root.scrollWidth }; });
  check('print sheet is visible under print media', sheetMetrics.display==='block' && sheetMetrics.h>1000, JSON.stringify(sheetMetrics));
  await pp.screenshot({path:path.join(OUT,'teacher-guide-print-preview.png')});
  await pp.pdf({path:path.join(OUT,'teacher-guide-print.pdf'),format:'A4',printBackground:true,margin:{top:'14mm',bottom:'14mm',left:'12mm',right:'12mm'}});
  const pdf=fs.readFileSync(path.join(OUT,'teacher-guide-print.pdf'));
  const pdfPages=(pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g)||[]).length;
  check('teacher guide PDF is multi-page and substantial', pdfPages>=8 && pdf.length>100000, `${pdfPages} pages, ${pdf.length} bytes`);
  console.log('console errors:', JSON.stringify(errs.concat(errs2)));
  check('no console/page errors in final visual QA', errs.length===0 && errs2.length===0, JSON.stringify(errs.concat(errs2)));
  await browser.close();
  console.log(fails? `\nFINAL VISUAL QA: ${fails} failure(s)` : '\nFINAL VISUAL QA: all checks passed');
  process.exit(fails?1:0);
})().catch(e=>{ console.error('CRASH',e); process.exit(2); });
