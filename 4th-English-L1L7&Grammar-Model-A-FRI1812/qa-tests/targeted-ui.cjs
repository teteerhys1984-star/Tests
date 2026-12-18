const fs=require('fs'); const path=require('path');
const { chromium } = require('/home/user/sandbox/node_modules/playwright');
const m=require('/tmp/exam.cjs'); const { QUESTIONS, gradeExam }=m;
const bank=Object.fromEntries(QUESTIONS.flatMap(q=>q.branches.map(b=>[b.id,b])));
let fails=0; const check=(n,c,d)=>{ if(!c) fails++; console.log(`${c?'PASS':'FAIL'}  ${n}${c?'':'  → '+String(d).slice(0,300)}`); };
const scoreOf=({[Object.keys(arguments)[0]]:x}={})=>0;
function sc(id,ans){ return gradeExam({[id]:ans}).questions[Number(id.slice(1,3))-1].branches.find(x=>x.branch.id===id).grade.score; }
/* --- engine-level: unintended alternatives must be rejected, legitimate ones accepted --- */
check('Q08b rejects "Those books are new." (near context forces These)', sc('Q08b','Those books are new.')===0 && sc('Q08b','These books are new.')===1, sc('Q08b','Those books are new.'));
check('Q07c rejects "on" and "in"; accepts "by"', sc('Q07c','on')===0 && sc('Q07c','in')===0 && sc('Q07c','by')===1);
check('Q07b rejects "in"/"under"; accepts "on"', sc('Q07b','in')===0 && sc('Q07b','under')===0 && sc('Q07b','on')===1);
check('Q12a accepts "The favourite subject", "the favorite subject" and the plain forms', ['The favourite subject','the favorite subject','favourite subject','favorite subject'].every(a=>sc('Q12a',a)===1));
check('Q05a accepts granddad / grandpa and rejects "grand father"', sc('Q05a','granddad')===1 && sc('Q05a','grandpa')===1 && sc('Q05a','grand father')===0);
check('Q16a accepts only "the" (not a/an)', sc('Q16a','the')===1 && sc('Q16a','a')===0 && sc('Q16a','an')===0);
check('Q16b accepts sheep and rejects sheeps/sheepes', sc('Q16b','sheep')===1 && sc('Q16b','sheeps')===0 && sc('Q16b','sheepes')===0);
check('Q16c accepts only pencil among the new options', sc('Q16c','pencil')===1 && sc('Q16c','tall')===0 && sc('Q16c','write')===0 && sc('Q16c','happy')===0);
check('Q20c accepts only young (the stated opposite of old)', sc('Q20c','young')===1 && sc('Q20c','strong')===0 && sc('Q20c','tall')===0 && sc('Q20c','fast')===0);
check('Q11c accepts only between', sc('Q11c','between')===1 && ['among','on','above'].every(a=>sc('Q11c',a)===0));
check('Q15a order engine: Hala brushes her teeth.', sc('Q15a','1,0,2,3')===1 && sc('Q15a','0,1,2,3')===0, sc('Q15a','1,0,2,3'));
check('Q15b order engine: Omar does his homework.', sc('Q15b','1,0,3,2')===1 && sc('Q15b','1,0,2,3')===0, sc('Q15b','1,0,3,2'));
check('Q15c order engine: Nour wakes up early.', sc('Q15c','1,0,2,3')===1 && sc('Q15c','1,2,0,3')===0, sc('Q15c','1,0,2,3'));
check('old ambiguous stems are gone from the bank', !/My mother watches TV|My sister does her homework|Dan brushes his teeth|"jump"|This books are new\.\s*"These/.test(fs.readFileSync('src/data/exam.ts','utf8')));
check('question order and counts unchanged (20 questions / 60 branches / 10+10)', QUESTIONS.length===20 && m.TOTAL_BRANCHES===60 && QUESTIONS.filter(q=>q.category==='curriculum').length===10);
check('all 60 key answers grade 60/60 through order indexes and text', QUESTIONS.every(q=>q.branches.every(b=>m.isAnswered(b, b.format==='order' ? orderRawFromAnswer(b) : b.answer))) && (()=>{ const ans={}; for(const q of QUESTIONS) for(const b of q.branches) ans[b.id]= b.format==='order' ? orderRawFromAnswer(b) : b.answer; return gradeExam(ans).score===60; })() );
function orderRawFromAnswer(b){ const tokens=b.answer.replace(/[.!?]+$/,'').split(/\s+/); return tokens.map(t=>b.words.findIndex(w=>w.toLowerCase()===t.toLowerCase())).join(','); }

(async()=>{
  const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const BASE='http://127.0.0.1:4186/'; const OUT='/home/user/sandbox/qa-screens';
  const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',x=>{if(x.type()==='error')errs.push(x.text());});
  await p.goto(BASE,{waitUntil:'load'}); await p.locator('#student-name').fill('Key QA'); await p.getByRole('button',{name:'Start Exam',exact:true}).click(); await p.locator('article.question-card').waitFor();
  async function go(n){ await p.locator(`button[aria-label^="Question ${n}:"]`).click(); await p.waitForFunction(x=>document.querySelector('article.question-card')?.id==='question-'+x,n); await p.waitForTimeout(120); }
  const cardText=async()=>await p.locator('article.question-card').innerText();
  await go(7); let t=await cardText();
  check('Q07 on screen: three word-box prompts with in/on/by, in/on/under and in/by/under; no answer values', t.includes('My cousins are farmers') && t.includes('dry land') && (await p.locator('article.question-card .word-bank').allInnerTexts()).join(' | ').replace(/\s+/g,' ') === 'Word box: in on by | Word box: in on under | Word box: in by under', (await p.locator('article.question-card .word-bank').allInnerTexts()).join(' | '));
  check('Q07 answers not revealed before submission', !t.includes('lives in the country') && !t.includes('live and work on a farm') && !t.includes('Our house is by the river'));
  await go(8); t=await cardText();
  check('Q08b on screen asks for the whole corrected sentence with the near-you context', t.includes('The books are right in front of you.') && t.includes('This books are new.') && !t.includes('These books are new.'));
  await go(11); t=await cardText();
  check('Q11c on screen contains the left/right context', t.includes('One chair is on its left and the other is on its right.'));
  await go(12); t=await cardText();
  check('Q12a Arabic prompt is the exact source phrase', t.includes('المادة المفضلة'));
  await go(15); t=await cardText();
  check('Q15 on screen shows only the new unambiguous word sets', t.includes('Hala') && t.includes('Omar') && t.includes('Nour') && !t.includes('My mother') && !t.includes('sister'));
  const branch1=p.locator('article.question-card section.branch-card').nth(1);
  await branch1.getByRole('button',{name:'Omar',exact:true}).click(); await branch1.getByRole('button',{name:'does',exact:true}).click(); await branch1.getByRole('button',{name:'his',exact:true}).click(); await branch1.getByRole('button',{name:'homework',exact:true}).click();
  await branch1.getByRole('button',{name:'Undo',exact:true}).click();
  check('ordering branch: Undo removes the last word', (await branch1.locator('.order-answer').innerText()).trim()==='Omar does his');
  await branch1.getByRole('button',{name:'Clear',exact:true}).click();
  await branch1.getByRole('button',{name:'Omar',exact:true}).click(); await branch1.getByRole('button',{name:'does',exact:true}).click(); await branch1.getByRole('button',{name:'his',exact:true}).click(); await branch1.getByRole('button',{name:'homework',exact:true}).click();
  check('ordering branch: all four words make the key sentence', (await branch1.locator('.order-answer').innerText()).trim()==='Omar does his homework' && (await branch1.locator('.answered-chip').count())===1);
  await p.screenshot({path:path.join(OUT,'exam-order-desktop.png')});
  await go(16); t=await cardText();
  check('Q16a on screen: "the only window" gap with a/an/the box', t.includes('This room has just one window. Please close') && t.includes('only window.') );
  check('Q16c on screen offers pencil / write / happy / tall only', t.includes('pencil') && t.includes('tall') && !/\bjump\b/.test(t));
  check('Q16 answers are not revealed before submission', !t.includes('the only window') && !t.includes('one sheep, three sheep'));
  await go(20); t=await cardText();
  check('Q20c on screen states the opposite task', t.includes('Choose the opposite for my little cousin'));
  const answersShown=await p.locator('article.question-card').innerText();
  check('no answer-key sentences from the edited items appear on the exam screen', !/These books are new\.|Omar does his homework\.|Nour wakes up early\.|My little cousin is young\./.test(answersShown));
  await ctx.close();

  /* mobile shot of the cloze/word-box question */
  const mctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const mp=await mctx.newPage(); const merrs=[]; mp.on('pageerror',e=>merrs.push(e.message)); mp.on('console',x=>{if(x.type()==='error')merrs.push(x.text());});
  await mp.goto(BASE,{waitUntil:'load'}); await mp.locator('#student-name').fill('Mobile QA'); await mp.getByRole('button',{name:'Start Exam',exact:true}).click(); await mp.locator('article.question-card').waitFor();
  await mp.getByRole('button',{name:'Show map',exact:true}).click(); await mp.locator('button[aria-label^="Question 16:"]').click(); await mp.waitForFunction(()=>document.querySelector('article.question-card')?.id==='question-16'); await mp.waitForTimeout(200);
  await mp.locator('article.question-card section.branch-card').first().locator('input').fill('the');
  await mp.screenshot({path:path.join(OUT,'exam-cloze-mobile.png')});
  const ov=await mp.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth}));
  check('Q16 mobile has no horizontal overflow', ov.sw<=ov.iw+1, JSON.stringify(ov));
  const inputs=await mp.locator('article.question-card input.cloze-input').count();
  check('Q16 mobile shows two inline cloze inputs for parts a and b', inputs===2, inputs);
  await mp.getByRole('button',{name:'Next',exact:true}).click(); await mp.waitForFunction(()=>document.querySelector('article.question-card')?.id==='question-17'); await mp.waitForTimeout(150);
  await mp.screenshot({path:path.join(OUT,'exam-vocab-mobile.png')});
  check('no console/page errors during targeted UI QA', errs.length===0 && merrs.length===0, JSON.stringify(errs.concat(merrs)));
  await browser.close();
  console.log(fails? `\nTARGETED QA: ${fails} failure(s)` : '\nTARGETED QA: all checks passed');
  process.exit(fails?1:0);
})().catch(e=>{ console.error('CRASH',e); process.exit(2); });
