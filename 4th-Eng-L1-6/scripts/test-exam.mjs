/* Functional acceptance tests for the Grade 4 English Exam (public/exam.html).
   Runs the real page in jsdom and exercises every flow end-to-end. */
import { JSDOM } from "jsdom";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../public/exam.html", import.meta.url), "utf8");
let checks = 0;
function ok(cond, msg){ checks++; if(!cond) throw new Error("FAIL: "+msg); }
function eq(a,b,msg){ checks++; if(a!==b) throw new Error("FAIL: "+msg+"  (got "+JSON.stringify(a)+", expected "+JSON.stringify(b)+")"); }
const sleep = ms => new Promise(r=>setTimeout(r,ms));

function makeDom(seed={}){
  return new JSDOM(html,{
    url:"http://localhost/",
    runScripts:"dangerously",
    pretendToBeVisual:true,
    beforeParse(window){
      window.__tones=0; window.__printed=0; window.__blobs=[];
      window.scrollTo=()=>{};
      window.print=()=>{ window.__printed++; };
      window.confirm=()=>{ throw new Error("confirm() must never be called"); };
      window.alert=()=>{ throw new Error("alert() must never be called"); };
      window.IntersectionObserver=class{ observe(){} unobserve(){} disconnect(){} };
      window.matchMedia=window.matchMedia||(()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}));
      window.AudioContext=class{
        constructor(){ this.state="running"; this.currentTime=0; this.destination={}; }
        createOscillator(){ const w=window; return {type:"",frequency:{value:0},connect(){},start(){w.__tones++;},stop(){}}; }
        createGain(){ return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}; }
        resume(){ return Promise.resolve(); }
      };
      let n=0;
      window.URL.createObjectURL=b=>{ window.__blobs.push(b); return "blob:mock-"+(++n); };
      window.URL.revokeObjectURL=()=>{};
      for(const [k,v] of Object.entries(seed)) window.localStorage.setItem(k,v);
    }
  });
}
const $=(d,s)=>d.window.document.querySelector(s);
const $$=(d,s)=>[...d.window.document.querySelectorAll(s)];
function click(d,s){ const el=$(d,s); ok(!!el,"element exists: "+s); el.click(); return el; }
function setInput(d,s,v){ const el=$(d,s); ok(!!el,"input exists: "+s); el.value=v; el.dispatchEvent(new d.window.Event("input",{bubbles:true})); }
function setSelect(d,s,v){ const el=$(d,s); ok(!!el,"select exists: "+s); el.value=v; el.dispatchEvent(new d.window.Event("change",{bubbles:true})); }
function start(d,name){ setInput(d,"#student-name",name); click(d,"#start-btn"); }
function opt(d,q,i,o){ click(d,`[data-action="opt"][data-q="${q}"][data-i="${i}"][data-o="${o}"]`); }
function nav(d,q){ click(d,`[data-action="nav"][data-q="${q-1}"]`); }
function visibleText(d){
  const doc=d.window.document;
  const w=doc.createTreeWalker(doc.body,d.window.NodeFilter.SHOW_TEXT);
  let out="";
  while(w.nextNode()){
    const t=w.currentNode, p=t.parentElement;
    if(p && (p.tagName==="SCRIPT"||p.tagName==="STYLE")) continue;
    out+=t.nodeValue+" ";
  }
  return out;
}
function arabicAudit(d){
  const doc=d.window.document;
  const w=doc.createTreeWalker(doc.body,d.window.NodeFilter.SHOW_TEXT);
  let count=0; const bad=[];
  while(w.nextNode()){
    const t=w.currentNode, p=t.parentElement;
    if(p && (p.tagName==="SCRIPT"||p.tagName==="STYLE")) continue;
    if(/[\u0600-\u06FF]/.test(t.nodeValue)){
      count++;
      if(!p||!p.closest(".arword,[lang='ar']")) bad.push(t.nodeValue.slice(0,50));
    }
  }
  return {count,bad};
}
const MC={1:{a:0,b:1,c:2,d:1},3:{e:1,f:0,g:3},4:{a:1,b:0,c:3,d:2},6:{a:1,b:0,c:2,d:0},7:{a:0,b:1,c:0,d:1},9:{a:1,b:0,c:0,d:1},10:{a:1,b:1,c:2,d:1,e:2,f:1}};
const MATCH={2:{a:"bedroom",b:"bedroom",c:"kitchen",d:"living room",e:"bathroom"},3:{a:"grandfather",b:"sister",c:"brother",d:"daughter"}};
const VOCAB={v1:"doctor",v2:"country",v3:"grandmother",v4:"blond",v5:"brush",v6:"quarter past",v7:"garden",v8:"refrigerator",v9:"science",v10:"fun",v11:"village",v12:"river"};
function answerAll(d,{skipQ1d=false,skipOrder=false,overrides={}}={}){
  const mc=q=>{ nav(d,q); for(const [i,o] of Object.entries(MC[q])){ if(skipQ1d&&q===1&&i==="d")continue; opt(d,q,i,o); } };
  mc(1);
  nav(d,2);
  for(const [i,v] of Object.entries(MATCH[2])) setSelect(d,`select[data-q="2"][data-i="${i}"]`,v);
  if(overrides.q2e) setSelect(d,'select[data-q="2"][data-i="e"]',overrides.q2e);
  nav(d,3);
  for(const [i,v] of Object.entries(MATCH[3])) setSelect(d,`select[data-q="3"][data-i="${i}"]`,v);
  for(const [i,o] of Object.entries(MC[3])) opt(d,3,i,o);
  mc(4);
  nav(d,5);
  const V={...VOCAB,...(overrides.vocab||{})};
  for(const [i,v] of Object.entries(V)) setInput(d,`input[data-q="5"][data-i="${i}"]`,v);
  mc(6); mc(7);
  nav(d,8);
  if(!skipOrder) solveOrder(d);
  mc(9); mc(10);
}
function solveOrder(d){
  const target=[0,1,2,3,4];
  for(let pos=0;pos<5;pos++){
    for(let guard=0;guard<12;guard++){
      const cards=$$(d,"#orderlist .ocard");
      const texts=cards.map(c=>c.querySelector(".otext").textContent);
      const want=d.window.__exam.QS[7].order.activities.find(a=>a.id===target[pos]).text;
      const idx=texts.indexOf(want);
      if(idx===pos) break;
      ok(idx>pos,"order solver progress");
      click(d,`#orderlist .ocard[data-idx="${idx}"] [data-action="ord-up"]`);
    }
  }
}

async function main(){
  /* ---------- T1: structure & curriculum scope ---------- */
  {
    const d=makeDom(); const X=d.window.__exam;
    eq(X.QS.length,10,"exactly 10 main questions");
    eq(X.TOTAL_ITEMS,55,"55 gradable items");
    const lessons=new Set(); X.QS.forEach(q=>q.lessons.forEach(l=>lessons.add(l)));
    eq(lessons.size,6,"all six lessons represented");
    const seq=X.QS.map(q=>q.lessons[0]);
    ok(JSON.stringify(seq)!==JSON.stringify([...seq].sort((a,b)=>a-b)),"questions are mixed, not in lesson order");
    const voc=X.QS.flatMap(q=>q.items).filter(i=>i.kind==="vocab");
    eq(voc.length,12,"exactly 12 vocabulary items");
    const per={}; voc.forEach(v=>per[v.lesson]=(per[v.lesson]||0)+1);
    eq(JSON.stringify(per),JSON.stringify({1:2,2:2,3:2,4:2,5:2,6:2}),"two vocabulary items per lesson");
    const expected=["طبيب","بلد","جدّة","أشقر","يفرش","والربع بعد الساعة","حديقة","ثلاجة","العلوم","ممتع","قرية","نهر"];
    eq(JSON.stringify(voc.map(v=>v.ar)),JSON.stringify(expected),"the 12 required Arabic prompts, verified against the repository");
    eq(X.QS.filter(q=>q.passage).length,1,"exactly one reading passage");
    const text=X.QS.map(q=>[q.instr,...q.items.map(i=>(i.prompt||"")+" "+(i.opts||[]).join(" "))].join(" ")).join(" ").toLowerCase();
    ok(!/write about|describe your|paragraph|compose|free.?writing/.test(text),"no writing/paragraph tasks");
    ok(!html.includes("Arena"),"no Arena branding");
    ok(!/name=["'](class|section|school|group)/i.test(html),"no class/section/school/group input fields in source");
    d.window.close();
  }
  console.log("T1 structure & scope ............ OK");

  /* ---------- T2: welcome screen ---------- */
  {
    const d=makeDom();
    eq($$(d,"input[type='text']").length,1,"student name is the only text field on welcome");
    ok($(d,"#student-name"),"name input present");
    ok($(d,"#start-btn").disabled,"Start disabled until a name is entered");
    ok(!$(d,"#timer-val"),"timer not shown before start");
    ok($(d,"a[href='tel:0930215022']"),"clickable phone link");
    const wa=$(d,"a[href='https://wa.me/963930215022']");
    ok(wa && wa.querySelector("svg"),"WhatsApp link with genuine SVG icon");
    ok(!/[\u{1F300}-\u{1FAFF}]/u.test(wa.textContent),"WhatsApp is not an emoji");
    ok($(d,"[data-action='t-open']"),"independent Teacher Area entry");
    eq(arabicAudit(d).count,0,"no Arabic on welcome");
    ok(!/\bClass\b|\bSection\b|School name/.test(visibleText(d)),"no class/section labels");
    d.window.close();
  }
  console.log("T2 welcome screen ............... OK");

  /* ---------- T3: start, timer, sounds, save ---------- */
  {
    const d=makeDom();
    start(d,"Sara Test");
    ok($(d,"#qcard"),"exam screen shown after Start");
    ok($(d,"#timer-val"),"timer running after Start");
    ok(d.window.__tones>=2,"start sound played (local synth)");
    const st=JSON.parse(d.window.localStorage.getItem("g4u1exam.state.v1"));
    eq(st.name,"Sara Test","state saved with name");
    ok(st.startTime>0,"start time recorded");
    eq($(d,"#submit-btn").textContent.trim(),"Submit Exam","submit button label is exactly 'Submit Exam'");
    eq($$(d,".qpill").length,10,"10 navigation pills");
    ok($(d,"#progress-text").textContent.includes("0 of 55"),"progress starts at 0/55");
    ok(!visibleText(d).includes("Correct answer"),"no answers revealed before submission");
    eq($$(d,".scorechip,.rstatus").length,0,"no correctness indicators before submission");
    d.window.close();
  }
  console.log("T3 start/timer/sound/save ....... OK");

  /* ---------- T4: full correct run, navigation, language policy ---------- */
  {
    const d=makeDom();
    start(d,"Sara Test");
    answerAll(d);
    ok($(d,"#progress-text").textContent.includes("55 of 55"),"all 55 items answered");
    eq($$(d,".qpill.done").length,10,"all pills show answered");
    const letters=new Set($$(d,".letter").map(e=>e.textContent));
    ok([...letters].every(l=>["A","B","C","D"].includes(l)),"MC labels are A–D only");
    for(let q=1;q<=10;q++){
      nav(d,q);
      const a=arabicAudit(d);
      eq(a.bad.length,0,"Arabic only inside marked spans (Q"+q+")");
      if(q===5){ ok(a.count>=12,"Arabic prompts present in vocabulary question"); }
      else eq(a.count,0,"no Arabic outside the vocabulary question (Q"+q+")");
      eq($$(d,".passage").length,q===10?1:0,"exactly one passage, only in Q10");
      ok(!visibleText(d).includes("Correct answer"),"answers hidden (Q"+q+")");
    }
    await sleep(1150);
    ok($(d,"#timer-val").textContent!=="00:00","timer advances");
    click(d,"[data-action='mute']");
    eq(d.window.localStorage.getItem("g4u1exam.sound.v1"),"1","mute persisted");
    ok($(d,"[data-action='mute']").getAttribute("aria-label")==="Unmute sounds","mute toggles icon/label");
    click(d,"[data-action='mute']");
    const tonesBefore=d.window.__tones;
    click(d,"#submit-btn");
    ok($(d,".scorehero"),"results page shown immediately after Submit Exam");
    ok(d.window.__tones>tonesBefore,"submission sound played");
    const st=JSON.parse(d.window.localStorage.getItem("g4u1exam.state.v1"));
    ok(st.submitted===true,"submitted state saved");
    eq(JSON.parse(d.window.localStorage.getItem("g4u1exam.attempts.v1")).length,1,"attempt recorded for teacher");
    ok(visibleText(d).includes("Sara Test"),"student name on results");
    ok(visibleText(d).includes("55 / 55"),"full score 55/55");
    ok(visibleText(d).includes("100%"),"percentage 100");
    const stats=$$(d,".stat .n").map(e=>e.textContent);
    eq(stats[0],"55","correct count"); eq(stats[1],"0","incorrect count"); eq(stats[2],"0","unanswered count");
    eq($$(d,".rq").length,10,"per-question review for all 10 questions");
    eq($$(d,".ritem").length,55,"per-item review for all 55 items");
    ok($$(d,".rexpl").length===55,"explanations for every item after submission");
    ok(visibleText(d).includes("Correct answer"),"correct answers shown after submission");
    eq(arabicAudit(d).bad.length,0,"results Arabic only in marked vocabulary spans");
    click(d,"[data-action='txt']");
    eq(d.window.__blobs.length,1,"TXT blob created");
    const bytes=new Uint8Array(await d.window.__blobs[0].arrayBuffer());
    ok(bytes[0]===0xEF&&bytes[1]===0xBB&&bytes[2]===0xBF,"UTF-8 BOM present in report bytes");
    const txt=await d.window.__blobs[0].text();
    ok(txt.includes("Sara Test")&&txt.includes("55 / 55")&&txt.includes("100%"),"TXT has name/score/percent");
    ok(txt.includes("طبيب")&&txt.includes("refrigerator"),"TXT includes vocabulary prompts and answers");
    ok(!/Section|Class name/.test(txt),"no class/section in TXT");
    click(d,"[data-action='new']");
    ok($(d,"#student-name"),"new attempt returns to welcome");
    eq(d.window.localStorage.getItem("g4u1exam.state.v1"),null,"state cleared for new attempt");
    eq(JSON.parse(d.window.localStorage.getItem("g4u1exam.attempts.v1")).length,1,"attempts kept");
    d.window.close();
  }
  console.log("T4 full run + results + TXT ..... OK");

  /* ---------- T5: partial credit, alternatives, unanswered ---------- */
  let stateJSON=null;
  {
    const d=makeDom();
    start(d,"Omar Partial");
    answerAll(d,{skipQ1d:true,skipOrder:true,overrides:{q2e:"kitchen",vocab:{v1:"doctorr",v3:"Grandma",v5:"brushes",v6:"A quarter past",v8:"fridge",v10:"interesting"}}});
    const res=d.window.__exam.grade(d.window.__exam.getState().answers);
    eq(res.score,47,"partial score 47/55");
    eq(res.correct,47,"47 correct"); eq(res.incorrect,2,"2 incorrect"); eq(res.unanswered,6,"6 unanswered (1 MC + 5 untouched order)");
    eq(res.percent,85.5,"percentage 85.5");
    const v8=res.perQ[4].rows.find(r=>r.item.id==="v8");
    eq(v8.status,"correct","'fridge' accepted for refrigerator");
    const v3=res.perQ[4].rows.find(r=>r.item.id==="v3");
    eq(v3.status,"correct","'Grandma' accepted (capitalization ignored)");
    const v6=res.perQ[4].rows.find(r=>r.item.id==="v6");
    eq(v6.status,"correct","'A quarter past' accepted (leading article ignored)");
    click(d,"#submit-btn");
    ok(visibleText(d).includes("47 / 55"),"results show 47/55");
    ok(visibleText(d).includes("85.5%"),"results show 85.5%");
    const stats=$$(d,".stat .n").map(e=>e.textContent);
    eq(stats[0],"47","correct stat"); eq(stats[1],"2","incorrect stat"); eq(stats[2],"6","unanswered stat");
    stateJSON=d.window.localStorage.getItem("g4u1exam.state.v1");
    const walk=o=>{ for(const k of Object.keys(o)){ ok(!/class|section|school|group/i.test(k),"no class/section keys in storage"); if(o[k]&&typeof o[k]==="object") walk(o[k]); } };
    walk(JSON.parse(stateJSON));
    d.window.close();
  }
  console.log("T5 partial credit & alternatives  OK");

  /* ---------- T6: restore mid-exam ---------- */
  {
    const d1=makeDom();
    start(d1,"Rana Restore");
    opt(d1,1,"a",0);
    nav(d1,3);
    setSelect(d1,'select[data-q="3"][data-i="a"]',"grandfather");
    const seed=d1.window.localStorage.getItem("g4u1exam.state.v1");
    d1.window.close();
    const d2=makeDom({"g4u1exam.state.v1":seed});
    ok($(d2,"#qcard"),"exam restored after refresh");
    eq($(d2,".qnum").textContent,"3","restored to the same question");
    ok($(d2,"#toast").textContent.includes("restored"),"restore toast shown");
    nav(d2,1);
    ok($(d2,"[data-action='opt'][data-q='1'][data-i='a'][data-o='0']").classList.contains("sel"),"MC answer restored");
    nav(d2,3);
    eq($(d2,"select[data-q='3'][data-i='a']").value,"grandfather","matching answer restored");
    ok($(d2,"#timer-val"),"timer continues after restore");
    d2.window.close();
  }
  console.log("T6 refresh restore .............. OK");

  /* ---------- T7: restore submitted results ---------- */
  {
    const d=makeDom({"g4u1exam.state.v1":stateJSON});
    ok($(d,".scorehero"),"submitted state restores to results");
    ok(visibleText(d).includes("Omar Partial"),"results name restored");
    d.window.close();
  }
  console.log("T7 submitted restore ............ OK");

  /* ---------- T8: teacher area ---------- */
  {
    const d=makeDom();
    click(d,"[data-action='t-open']");
    ok($(d,"#tpass"),"teacher password gate");
    eq(arabicAudit(d).count,0,"no Arabic on gate");
    setInput(d,"#tpass","wrong-pass");
    click(d,"[data-action='t-unlock']");
    ok($(d,"#terror").textContent.includes("Incorrect"),"wrong password rejected");
    ok(!$(d,".keyq"),"key not shown for wrong password");
    setInput(d,"#tpass","somer173");
    click(d,"[data-action='t-unlock']");
    eq($$(d,".keyq").length,10,"answer key covers all 10 questions");
    ok(visibleText(d).includes("Partial credit"),"partial-credit rules present");
    ok(visibleText(d).includes("refrigerator")&&visibleText(d).includes("quarter past"),"key answers present");
    ok($$(d,".keytable .arword").length>=12,"all 12 Arabic vocabulary items in key");
    ok(visibleText(d).includes("grade4-unit1-lesson6-vocabulary.html"),"curriculum references present");
    ok(visibleText(d).includes("not server-side security"),"honest security note");
    eq(arabicAudit(d).bad.length,0,"teacher Arabic only in marked spans");
    click(d,"[data-action='t-print-key']");
    eq(d.window.__printed,1,"answer key print invoked");
    ok($(d,"#print-root").textContent.includes("Question 10"),"printable key complete");
    click(d,"[data-action='t-tab'][data-tab='att']");
    ok($(d,".empty"),"empty attempts state");
    click(d,"[data-action='t-exit']");
    ok($(d,"#student-name"),"exit returns to welcome");
    start(d,"Tala Quick");
    click(d,"#submit-btn");
    ok(visibleText(d).includes("0 / 55"),"zero-answer submission grades 0/55");
    const stats=$$(d,".stat .n").map(e=>e.textContent);
    eq(stats[2],"55","all 55 items unanswered");
    click(d,"[data-action='t-open']");
    setInput(d,"#tpass","somer173");
    click(d,"[data-action='t-unlock']");
    click(d,"[data-action='t-tab'][data-tab='att']");
    ok(visibleText(d).includes("Tala Quick"),"attempt listed");
    click(d,"[data-action='t-view']");
    ok($(d,".attempt-detail .rq"),"attempt detail review opens");
    click(d,"[data-action='t-print-att']");
    ok($(d,"#print-root").textContent.includes("Tala Quick"),"printable student report");
    d.window.close();
  }
  console.log("T8 teacher area ................. OK");

  /* ---------- T9: muted start makes no sound ---------- */
  {
    const d=makeDom({"g4u1exam.sound.v1":"1"});
    start(d,"Quiet Kid");
    eq(d.window.__tones,0,"muted start plays no sound");
    d.window.close();
  }
  console.log("T9 mute persistence ............. OK");

  console.log("\nALL CHECKS PASSED — "+checks+" assertions.");
}
main().catch(e=>{ console.error("\n"+e.message); process.exit(1); });
