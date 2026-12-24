const { chromium } = require("playwright");
const fs=require("fs");
(async()=>{
 const b=await chromium.launch({executablePath:"/tmp/chromium",args:["--no-sandbox","--headless=new","--disable-gpu"]});
 const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});
 const p=await ctx.newPage(); const log=[];
 let dialogs=0; p.on("dialog",d=>{dialogs++;d.dismiss()});
 p.on("pageerror",e=>log.push("PAGEERR "+e));
 await p.goto("http://localhost:4173/");
 // empty / whitespace name
 await p.fill("#student","   "); await p.click(".start");
 log.push("whitespace name blocked: "+ (await p.locator('[role=alert]').count()>0 || await p.locator('#student').isVisible()));
 await p.fill("#student","ليلى"); await p.click(".start");
 await p.waitForSelector(".sheet");
 // Q1 choice
 await p.click(".choices button:nth-child(3)");
 const txt0=await p.innerText("body");
 log.push("no solution words before submit: "+!/الحل والشرح|الإجابة النموذجية|معيار التصحيح/.test(txt0));
 log.push("no keyboard on MC: "+(await p.locator(".pad").count()===0));
 // go to Q7 (group 2 first branch) via nav
 await p.click('.nav button:nth-of-type(2)');
 log.push("keyboard on q7: "+(await p.locator(".pad").count()===1));
 // type with keyboard into field 0 (numerator), then field1
 const ta=p.locator("textarea");
 // fields order: scratch, f0, f1, f2
 await ta.nth(1).click();
 await p.click('.keys button[aria-label="9"]');
 await ta.nth(2).click();
 for (const k of ["0",".","6"]) await p.click(`.keys button[aria-label="${k}"]`);
 // undo and delete
 await p.click('.actions button:has-text("تراجع")');
 let v=await ta.nth(2).inputValue(); log.push("after undo: "+v);
 await p.click('.keys button[aria-label="حذف"]'); v=await ta.nth(2).inputValue(); log.push("after del: '"+v+"'");
 for (const k of [".","6"]) await p.click(`.keys button[aria-label="${k}"]`);
 await ta.nth(3).click(); await p.click('.keys button:has-text(">")');
 log.push("fields: "+JSON.stringify([await ta.nth(1).inputValue(),await ta.nth(2).inputValue(),await ta.nth(3).inputValue()]));
 // fraction key test on q17
 await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem("g5u2:draft"));d.i=16;localStorage.setItem("g5u2:draft",JSON.stringify(d))}); await p.reload();
 await p.locator("textarea").nth(1).click();
 await p.click('.keys button[aria-label="3"]'); await p.click('.keys button[aria-label="عدد مركب"]');
 await p.click('.keys button[aria-label="عدد مركب"]');
 log.push("mixed after 3: '"+await p.locator("textarea").nth(1).inputValue()+"'");
 await p.locator("textarea").nth(1).fill(""); await p.locator("textarea").nth(1).click();
 await p.click('.keys button[aria-label="عدد مركب"]'); 
 await p.click('.keys button[aria-label="3"]');
 await p.click('.fraction-next'); await p.click('.keys button[aria-label="2"]'); await p.click('.fraction-next'); await p.click('.keys button[aria-label="5"]');
 log.push("mixed built: '"+await p.locator("textarea").nth(1).inputValue()+"'");
 // persistence
 await p.reload(); await p.waitForSelector(".sheet");
 log.push("persist mixed: '"+await p.locator("textarea").nth(1).inputValue()+"'");
 // set model-ish answers then submit
 await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem("g5u2:draft"));Object.assign(d.w,{"0:0":"7/8","6:0":"9","6:1":"0.6","6:2":">","12:0":"6×5=30","12:1":"22470","18:0":"B>A>D>C>E","25:0":"مستطيل وبعداه متساويان"});d.i=28;localStorage.setItem("g5u2:draft",JSON.stringify(d))});
 await p.reload(); await p.waitForSelector(".sheet");
 const answeredTxt=await p.locator(".bottom small").innerText(); log.push("progress: "+answeredTxt);
 const sb=p.getByRole("button",{name:"تسليم الاختبار",exact:true}); log.push("submit btn count "+await sb.count());
 await sb.click();
 await p.waitForSelector(".summary");
 log.push("dialogs: "+dialogs);
 const sum=await p.locator(".summary").innerText(); log.push(sum.replace(/\n/g," | ").slice(0,300));
 await p.screenshot({path:"qa/shots/result-d.png",fullPage:true});
 // download
 const [dl]=await Promise.all([p.waitForEvent("download"),p.click("text=تنزيل تقرير TXT")]);
 const path=await dl.path(); const buf=fs.readFileSync(path); log.push("BOM: "+(buf[0]===0xEF&&buf[1]===0xBB&&buf[2]===0xBF)+" name "+dl.suggestedFilename());
 const t=buf.toString("utf8"); fs.writeFileSync("qa/report.txt",t);
 log.push("report has name/score/Arabic: "+/اسم الطالب: ليلى/.test(t)+" "+/الدرجة النهائية: \d+ \/ 100/.test(t)+" "+/السؤال التاسع/.test(t)+" lines "+t.split("\n").length);
 // print
 await p.evaluate(()=>{window.__pr=0;window.print=()=>{window.__pr++}}); await p.click("text=طباعة"); log.push("print called: "+await p.evaluate(()=>window.__pr));
 // teacher
 await p.click("text=الرئيسية"); await p.click("text=منطقة المعلّم");
 await p.fill("#student","wrong"); await p.click(".start"); log.push("wrong pw alert: "+await p.locator("[role=alert]").innerText());
 await p.fill("#student","somer173"); await p.click(".start"); await p.waitForSelector("text=المحاولات");
 await p.screenshot({path:"qa/shots/teacher-attempts.png",fullPage:true});
 for (const t2 of ["سلم التصحيح","ورقة الاختبار","المصادر والتدقيق"]) { await p.click(`.box.screen button:has-text("${t2}")`); await p.screenshot({path:`qa/shots/teacher-${t2.length}.png`,fullPage:true}); const n=await p.locator(".review article").count(); log.push(t2+" articles "+n+" overflowX "+await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)); }
 console.log(log.join("\n")); await b.close();
})().catch(e=>{console.log("ERR",e);process.exit(1)});
