/* ---------- Application ---------- */
(function(){
'use strict';

const LS_ATTEMPT='g5e_u1_attempt_v1',LS_RESULTS='g5e_u1_results_v1',LS_MUTE='g5e_u1_mute_v1',SS_TEACHER='g5e_u1_teacher_ok';
const TEACHER_PASSWORD='somer173';
const TOTAL_Q=EXAM.length;
const LET=i=>String.fromCharCode(65+i);

/* ----- storage (falls back to memory if unavailable) ----- */
const mem={};
const store={
  get(k){try{return localStorage.getItem(k)}catch(e){return mem[k]??null}},
  set(k,v){try{localStorage.setItem(k,v)}catch(e){mem[k]=v}},
  del(k){try{localStorage.removeItem(k)}catch(e){delete mem[k]}}
};
const sess={
  get(k){try{return sessionStorage.getItem(k)}catch(e){return mem['s'+k]??null}},
  set(k,v){try{sessionStorage.setItem(k,v)}catch(e){mem['s'+k]=v}},
  del(k){try{sessionStorage.removeItem(k)}catch(e){delete mem['s'+k]}}
};
const loadJSON=(k,d)=>{try{const v=store.get(k);return v?JSON.parse(v):d}catch(e){return d}};

/* ----- helpers ----- */
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
/* Render text; $...$ segments are typeset with KaTeX (LTR, isolated). */
const R=s=>esc(s).replace(/\$([^$]+)\$/g,(m,t)=>'<span class="m">'+katex.renderToString(t,{throwOnError:false})+'</span>');
const plain=s=>String(s).replace(/\$([^$]+)\$/g,(m,t)=>t.replace(/\{:\}/g,':'));
const fmtTime=ms=>{const t=Math.max(0,Math.round(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60,p=n=>String(n).padStart(2,'0');return h?h+':'+p(m)+':'+p(s):p(m)+':'+p(s)};
const fmtDate=iso=>{try{return new Date(iso).toLocaleString('en-GB')}catch(e){return iso}};
const pct=(a,b)=>b?+(a/b*100).toFixed(1):0;
const norm=s=>String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z' -]/g,'').replace(/\s+/g,' ').trim().replace(/^(the|a|an) /,'');

const svg=(d,s)=>'<svg viewBox="0 0 24 24" width="'+(s||20)+'" height="'+(s||20)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const ICON={
  cap:svg('<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5"/>'),
  clock:svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',18),
  volOn:svg('<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>'),
  volOff:svg('<path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/>'),
  left:svg('<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',18),
  right:svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',18),
  down:svg('<path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M5 20h14"/>',18),
  lock:svg('<rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',18),
  print:svg('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',18),
  user:svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',18),
  list:svg('<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',18),
  save:svg('<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><rect x="8" y="14" width="8" height="6"/>',18),
  eyeoff:svg('<path d="M3 3l18 18"/><path d="M10.6 6.1A10 10 0 0 1 12 6c5 0 8.500 4.500 9.500 6-.5.800-1.400 1.900-2.600 2.900M6.600 7.600C4.500 9 3 11 2.500 12c1 1.500 4.500 6 9.500 6 1.400 0 2.700-.3 3.800-.8"/>',18),
  clockA:svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',18),
  phone:svg('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',18),
  refresh:svg('<path d="M20 11a8 8 0 1 0-2.300 5.700"/><path d="M20 4v7h-7"/>',18),
  wa:'<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>'
};

/* ----- sounds (generated locally with Web Audio – no files, no network) ----- */
let muted=store.get(LS_MUTE)==='1',actx=null;
function tone(f,t0,d,vol){
  const o=actx.createOscillator(),g=actx.createGain();
  o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,actx.currentTime+t0);
  g.gain.exponentialRampToValueAtTime(vol||0.12,actx.currentTime+t0+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001,actx.currentTime+t0+d);
  o.connect(g);g.connect(actx.destination);
  o.start(actx.currentTime+t0);o.stop(actx.currentTime+t0+d+0.05);
}
function playSound(kind){
  if(muted)return;
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended')actx.resume();
    if(kind==='start'){tone(523.25,0,.18);tone(659.25,.14,.18);tone(783.99,.28,.32)}
    else{tone(783.99,0,.18);tone(659.25,.14,.18);tone(523.25,.28,.18);tone(659.25,.46,.4)}
  }catch(e){}
}
const muteBtn=()=>'<button class="icon-btn" data-act="mute" type="button" aria-pressed="'+muted+'" aria-label="'+(muted?'Unmute sounds':'Mute sounds')+'" title="'+(muted?'Unmute sounds':'Mute sounds')+'">'+(muted?ICON.volOff:ICON.volOn)+'</button>';

/* ----- state ----- */
let S=loadJSON(LS_ATTEMPT,null);       // current attempt (null = not started)
let lastTick=Date.now();
let restoredNote=!!(S&&S.started&&!S.submitted);
let tTab='overview',openAttempt=null,gateError='';
const app=document.getElementById('app');
const save=()=>{if(S)store.set(LS_ATTEMPT,JSON.stringify(S))};

/* ----- grading ----- */
function scorePart(p,a){
  const none={m:0,st:'un'};
  switch(p.type){
    case 'mcq':case 'select':
      if(a==null||a==='')return none;
      return a===p.answer?{m:p.marks,st:'ok'}:{m:0,st:'bad'};
    case 'multi':{
      if(!Array.isArray(a)||!a.length)return none;
      const right=a.filter(i=>p.answer.includes(i)).length,wrong=a.length-right;
      const m=Math.max(0,right-wrong);
      return {m,st:m===p.marks?'ok':(m>0?'part':'bad')};
    }
    case 'order':{
      if(!Array.isArray(a)||!a.length)return none;
      const s=a.map(i=>p.tokens[i]).join(' ');
      return p.accept.includes(s)?{m:p.marks,st:'ok'}:{m:0,st:'bad'};
    }
    case 'text':{
      if(typeof a!=='string'||!a.trim())return none;
      return p.accept.map(norm).includes(norm(a))?{m:p.marks,st:'ok'}:{m:0,st:'bad'};
    }
  }
  return none;
}
function ansInfo(p,a){
  switch(p.type){
    case 'mcq':case 'select':return a==null||a===''?null:{t:LET(a)+'. '+p.options[a]};
    case 'multi':return Array.isArray(a)&&a.length?{t:a.slice().sort().map(i=>LET(i)+'. '+p.options[i]).join('  |  ')}:null;
    case 'order':return Array.isArray(a)&&a.length?{t:a.map(i=>p.tokens[i]).join(' ')}:null;
    case 'text':return typeof a==='string'&&a.trim()?{t:a.trim(),raw:true}:null;
  }
  return null;
}
function correctInfo(p){
  switch(p.type){
    case 'mcq':case 'select':return LET(p.answer)+'. '+p.options[p.answer];
    case 'multi':return p.answer.map(i=>LET(i)+'. '+p.options[i]).join('  |  ');
    case 'order':return p.accept[0];
    case 'text':return p.show+(p.accept.length>1?'  (also accepted: '+p.accept.filter(x=>x!==p.show).join(', ')+')':'');
  }
  return '';
}
const partPrompt=(q,p)=>p.type==='select'?'Place: '+p.text:p.type==='text'?p.arabic:p.text;
function markingLine(p){
  switch(p.type){
    case 'mcq':case 'select':return p.marks+' mark for the correct option; 0 for a wrong option or no answer.';
    case 'multi':return 'Up to '+p.marks+' marks: +1 for each correct sentence selected, −1 for each wrong sentence selected, minimum 0.';
    case 'order':return p.marks+' mark only if the complete sentence is in the correct order; 0 otherwise.';
    case 'text':return p.marks+' mark for a correct English translation (accepted equivalents listed); 0 otherwise.';
  }
  return '';
}
function gradeAll(answers){
  const out={score:0,max:0,counts:{ok:0,bad:0,un:0},questions:[]};
  EXAM.forEach(q=>{
    const rq={q,score:0,max:0,parts:[]};
    q.parts.forEach(p=>{
      const a=answers[p.id],r=scorePart(p,a);
      rq.parts.push({p,a,m:r.m,st:r.st,stu:ansInfo(p,a)});
      rq.score+=r.m;rq.max+=p.marks;
      if(r.st==='ok')out.counts.ok++;else if(r.st==='un')out.counts.un++;else out.counts.bad++;
    });
    out.score+=rq.score;out.max+=rq.max;out.questions.push(rq);
  });
  return out;
}
const MAX_MARKS=EXAM.reduce((s,q)=>s+q.parts.reduce((t,p)=>t+p.marks,0),0);
const PART_COUNT=EXAM.reduce((s,q)=>s+q.parts.length,0);

/* ----- answered status (never reveals correctness) ----- */
function partState(p,a){
  switch(p.type){
    case 'multi':return Array.isArray(a)&&a.length?'done':'none';
    case 'order':return !Array.isArray(a)||!a.length?'none':(a.length===p.tokens.length?'done':'some');
    case 'text':return typeof a==='string'&&a.trim()?'done':'none';
    default:return a==null||a===''?'none':'done';
  }
}
function qState(q){
  const st=q.parts.map(p=>partState(p,S.answers[p.id]));
  if(st.every(x=>x==='done'))return 'done';
  if(st.every(x=>x==='none'))return 'none';
  return 'some';
}

/* ----- shared UI pieces ----- */
const contactStrip=()=>'<footer class="contact"><div class="row"><div class="who"><i></i><span>Eng. Somer Shaheen</span></div><div class="links"><a href="tel:0930215022" aria-label="Call Eng. Somer Shaheen">'+ICON.phone+'<span>Phone: 0930215022</span></a><a class="wa" href="https://wa.me/963930215022" target="_blank" rel="noopener noreferrer" aria-label="Chat with Eng. Somer Shaheen on WhatsApp" title="WhatsApp">'+ICON.wa+'</a></div></div></footer>';
const brand=(sub,cls)=>'<header class="topbar '+(cls||'')+'"><div class="row"><div class="brand"><div class="mark">'+ICON.cap+'</div><div class="t"><b>Grade 5 English Examination</b><span>'+esc(sub)+'</span></div></div>';

/* ----- views ----- */
function viewStart(){
  app.innerHTML='<div class="shell">'+brand('Unit 1 · Lessons 1 and 2')+muteBtn()+'</div></header>'+
  '<main class="wrap grow"><div class="hero"><span class="eyebrow">Grade 5 · Unit 1</span><h1>English Examination</h1><p>This examination covers Lesson 1 (At School) and Lesson 2 (Family). Read each question carefully and choose, match, order or type your answers.</p></div>'+
  '<div class="card"><ul class="facts">'+
  '<li><span class="i">'+ICON.list+'</span><div><b>10 questions in mixed order</b><span class="s">Move between questions at any time with the numbered buttons.</span></div></li>'+
  '<li><span class="i">'+ICON.save+'</span><div><b>Answers are saved automatically</b><span class="s">If you refresh or reopen this page, your attempt will be restored.</span></div></li>'+
  '<li><span class="i">'+ICON.clockA+'</span><div><b>The timer starts when you press Start Exam</b><span class="s">Please enter your name first.</span></div></li>'+
  '<li><span class="i">'+ICON.eyeoff+'</span><div><b>No feedback during the exam</b><span class="s">Marks, answers and explanations appear on the results page after you submit.</span></div></li></ul>'+
  '<label class="f" for="nameInput">Your name</label><input id="nameInput" class="txt" type="text" maxlength="60" autocomplete="name" placeholder="Type your full name" lang="en" dir="ltr"><div class="err" id="nameErr" role="alert"></div>'+
  '<div class="actions"><button class="btn primary" data-act="start" type="button">Start Exam</button></div></div>'+
  '<div style="text-align:center;margin-top:14px"><a class="linkbtn" href="#teacher">Teacher Area</a></div></main>'+contactStrip()+'</div>';
}

function stimHTML(q){
  const s=q.stim;if(!s)return '';
  if(s.kind==='list')return '<div class="stim"><h3>'+esc(s.heading)+'</h3><ul class="fn">'+s.items.map((t,i)=>'<li><b>'+LET(i)+'</b><span>'+R(t)+'</span></li>').join('')+'</ul></div>';
  if(s.kind==='tables')return s.tables.map(t=>'<div class="stim"><h3>'+esc(t.heading)+'</h3><div class="tbl-wrap"><table><thead><tr>'+t.head.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(r=>'<tr>'+r.map(c=>'<td>'+R(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></div>').join('');
  if(s.kind==='passage')return '<div class="stim passage"><h3>Reading text</h3><h4>'+R(s.title)+'</h4>'+s.paras.map(t=>'<p>'+R(t)+'</p>').join('')+'</div>';
  return '';
}
function partHTML(q,p){
  const a=S.answers[p.id];
  if(p.type==='mcq')return '<div class="part"><div class="phead"><span class="plabel">'+p.label+'</span><p class="ptext">'+R(p.text)+'</p></div><div class="opts" role="radiogroup" aria-label="Question '+q.id+p.label+'">'+
    p.options.map((o,i)=>'<label class="opt'+(a===i?' sel':'')+'"><input type="radio" name="'+p.id+'" data-p="'+p.id+'" value="'+i+'"'+(a===i?' checked':'')+'><span class="letter">'+LET(i)+'</span><span>'+R(o)+'</span></label>').join('')+'</div></div>';
  if(p.type==='select')return '<div class="part"><div class="sel-row"><span class="plabel">'+p.label+'</span><p class="ptext">'+esc(p.text.charAt(0).toUpperCase()+p.text.slice(1))+'</p><select data-p="'+p.id+'" aria-label="Situation for the '+esc(p.text)+'"><option value="">Choose A–'+LET(p.options.length-1)+'</option>'+p.options.map((o,i)=>'<option value="'+i+'"'+(a===i?' selected':'')+'>'+LET(i)+'</option>').join('')+'</select></div></div>';
  if(p.type==='multi'){const sel=Array.isArray(a)?a:[];return '<div class="part"><div class="phead"><span class="plabel">'+p.label+'</span><p class="ptext">'+R(p.text)+'</p></div><div class="opts" role="group" aria-label="Question '+q.id+p.label+'">'+
    p.options.map((o,i)=>'<label class="opt'+(sel.includes(i)?' sel':'')+'"><input type="checkbox" data-p="'+p.id+'" value="'+i+'"'+(sel.includes(i)?' checked':'')+'><span class="letter">'+LET(i)+'</span><span>'+R(o)+'</span></label>').join('')+'</div></div>'}
  if(p.type==='order'){
    const used=Array.isArray(a)?a:[];
    return '<div class="part"><div class="phead"><span class="plabel">'+p.label+'</span><p class="ptext">'+esc(p.text)+'</p></div><div class="order"><div class="slot" aria-label="Your sentence">'+
      (used.length?used.map((i,k)=>'<button type="button" class="tok placed" data-act="untok" data-p="'+p.id+'" data-k="'+k+'" title="Remove this word">'+esc(p.tokens[i])+'</button>').join(''):'<span class="ph">Tap the words below in order</span>')+
      '</div><div class="bank">'+p.perm.map(i=>'<button type="button" class="tok'+(used.includes(i)?' gone':'')+'" data-act="tok" data-p="'+p.id+'" data-i="'+i+'"'+(used.includes(i)?' tabindex="-1" aria-hidden="true"':'')+'>'+esc(p.tokens[i])+'</button>').join('')+
      '</div><div><button type="button" class="btn ghost sm" data-act="clear" data-p="'+p.id+'">Clear sentence</button></div></div></div>';
  }
  if(p.type==='text')return '<div class="vrow"><div class="phead" style="margin:0"><span class="plabel">'+p.label+'</span><span class="ar" lang="ar" dir="rtl">'+p.arabic+'</span></div><input class="txt" type="text" data-p="'+p.id+'" value="'+esc(a||'')+'" placeholder="Type the English word" aria-label="English translation for part '+p.label+'" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" lang="en" dir="ltr"></div>';
  return '';
}
function qBodyHTML(q){
  return '<div class="qhead"><div class="qnum">'+q.id+'</div><div><h2>'+esc(q.title)+'</h2><p>'+esc(q.instruction)+'</p></div></div>'+stimHTML(q)+
    (q.vocab?'<div class="vocab">'+q.parts.map(p=>partHTML(q,p)).join('')+'</div>':'<div class="parts">'+q.parts.map(p=>partHTML(q,p)).join('')+'</div>');
}
function chromeHTML(){
  const done=EXAM.filter(q=>qState(q)==='done').length;
  return '<div class="prog"><div class="meta"><span>Question '+(S.current+1)+' of '+TOTAL_Q+'</span><span>'+done+' of '+TOTAL_Q+' answered</span></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="'+TOTAL_Q+'" aria-valuenow="'+done+'"><i style="width:'+(done/TOTAL_Q*100)+'%"></i></div></div>'+
    '<nav class="chips" aria-label="Question navigation">'+EXAM.map((q,i)=>'<button type="button" class="chip '+qState(q)+(i===S.current?' cur':'')+'" data-act="goto" data-i="'+i+'" aria-label="Question '+q.id+', '+({done:'answered',some:'partly answered',none:'not answered'})[qState(q)]+'"'+(i===S.current?' aria-current="step"':'')+'>'+q.id+'</button>').join('')+'</nav>'+
    '<div class="legend"><span class="d"><i></i>Answered</span><span class="s"><i></i>Partly answered</span><span><i></i>Not answered</span></div>';
}
function viewExam(){
  const q=EXAM[S.current];
  app.innerHTML='<div class="shell">'+brand('Unit 1 · Lessons 1 and 2')+'<span class="pill" aria-label="Elapsed time">'+ICON.clock+'<span id="timer">'+fmtTime(S.elapsed)+'</span></span>'+muteBtn()+'</div></header>'+
    '<div id="chrome">'+chromeHTML()+'</div>'+
    (restoredNote?'<div class="restored" id="restoredNote" role="status">Your saved attempt has been restored. The timer continues from where you stopped.</div>':'')+
    '<main class="wrap grow"><article class="card" id="qcard">'+qBodyHTML(q)+'</article></main>'+
    '<div class="bottombar"><div class="row"><button class="btn" type="button" data-act="prev"'+(S.current===0?' disabled':'')+'>'+ICON.left+'<span>Previous</span></button><button class="btn" type="button" data-act="next"'+(S.current===TOTAL_Q-1?' disabled':'')+'><span>Next</span>'+ICON.right+'</button><button class="btn primary" type="button" data-act="submit">Submit Exam</button></div></div>'+contactStrip()+'</div>';
}
const refreshChrome=()=>{const c=$('#chrome');if(c)c.innerHTML=chromeHTML()};
const refreshQ=()=>{const c=$('#qcard');if(c)c.innerHTML=qBodyHTML(EXAM[S.current])};

/* ----- results ----- */
function resultCard(rq){
  const full=rq.score===rq.max,none=rq.parts.every(x=>x.st==='un');
  const cls=full?'ok':none?'un':rq.score>0?'part':'bad';
  return '<div class="card rq"><div class="rq-h"><h3>Question '+rq.q.id+' · '+esc(rq.q.title)+'</h3><span class="badge '+cls+'">'+rq.score+' / '+rq.max+'</span></div>'+
   '<div class="note">'+esc(rq.q.parts.map(p=>p.lessons).filter((v,i,a)=>a.indexOf(v)===i).map(l=>LESSON_LABEL[l]).join(' · '))+'</div>'+
   rq.parts.map(x=>{
     const p=x.p,label={ok:'Correct',part:'Partly correct',bad:'Incorrect',un:'Unanswered'}[x.st];
     return '<div class="rp"><div class="top"><p class="q"><b>'+rq.q.id+p.label+'.</b> '+(p.type==='text'?'<span class="ar" lang="ar" dir="rtl" style="font-size:1.2rem">'+p.arabic+'</span>':R(partPrompt(rq.q,p)))+'<span class="tag">'+esc(LESSON_LABEL[p.lessons])+'</span></p><span class="badge '+x.st+'">'+label+' · '+x.m+' / '+p.marks+'</span></div>'+
      '<dl class="kv"><div><dt>Your answer</dt><dd>'+(x.stu?(x.stu.raw?'<span dir="ltr">'+esc(x.stu.t)+'</span>':R(x.stu.t)):'<i>No answer</i>')+'</dd></div>'+
      '<div><dt>Correct answer</dt><dd>'+R(correctInfo(p))+'</dd></div>'+
      '<div><dt>Explanation</dt><dd class="ex">'+R(p.expl)+'</dd></div>'+
      '<div><dt>Marking</dt><dd>'+esc(markingLine(p))+'</dd></div></dl></div>';
   }).join('')+'</div>';
}
function viewResults(){
  const g=gradeAll(S.answers),per=pct(g.score,g.max),C=2*Math.PI*60;
  const col=per>=80?'var(--ok)':per>=50?'var(--accent)':'var(--warn)';
  app.innerHTML='<div class="shell">'+brand('Results')+muteBtn()+'</div></header>'+
   '<main class="wrap wide grow"><div class="card"><div class="score-hero"><div class="ring"><svg viewBox="0 0 150 150" width="150" height="150" aria-hidden="true"><circle cx="75" cy="75" r="60" fill="none" stroke="var(--surface2)" stroke-width="12"/><circle cx="75" cy="75" r="60" fill="none" stroke="'+col+'" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+(C*per/100).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 75 75)"/></svg><div class="v"><div><b>'+per+'%</b><span>Percentage</span></div></div></div>'+
   '<div><div class="note" style="margin-bottom:10px">Examination results for</div><h1 style="margin:0 0 14px;font-size:1.5rem;overflow-wrap:anywhere">'+esc(S.name)+'</h1><div class="stats">'+
   '<div class="stat"><span>Final score</span><b>'+g.score+' / '+g.max+'</b></div><div class="stat"><span>Percentage</span><b>'+per+'%</b></div><div class="stat"><span>Time taken</span><b>'+fmtTime(S.elapsed)+'</b></div>'+
   '<div class="stat"><span>Correct</span><b style="color:var(--ok)">'+g.counts.ok+'</b></div><div class="stat"><span>Incorrect</span><b style="color:var(--bad)">'+g.counts.bad+'</b></div><div class="stat"><span>Unanswered</span><b>'+g.counts.un+'</b></div></div></div></div>'+
   '<p class="note" style="margin:14px 0 0">Counts are for the '+PART_COUNT+' question parts. A partly correct answer is counted as incorrect.</p>'+
   '<div class="actions"><button class="btn primary" type="button" data-act="download">'+ICON.down+'<span>Download TXT report</span></button><button class="btn" type="button" data-act="restart">'+ICON.refresh+'<span>Start new attempt</span></button></div></div>'+
   '<h2 style="margin:24px 0 0;font-size:1.15rem">Marks, answers and explanations</h2>'+g.questions.map(resultCard).join('')+'</main>'+contactStrip()+'</div>';
}
function buildReport(name,answers,elapsed,iso){
  const g=gradeAll(answers),L=[];
  L.push('GRADE 5 ENGLISH EXAMINATION – UNIT 1 (LESSONS 1 AND 2)','Examination report','='.repeat(60));
  L.push('Student name: '+name,'Submitted: '+fmtDate(iso),'Time taken: '+fmtTime(elapsed));
  L.push('Final score: '+g.score+' / '+g.max,'Percentage: '+pct(g.score,g.max)+'%');
  L.push('Correct: '+g.counts.ok+'   Incorrect: '+g.counts.bad+'   Unanswered: '+g.counts.un+'   (question parts: '+PART_COUNT+')','='.repeat(60),'');
  g.questions.forEach(rq=>{
    L.push('QUESTION '+rq.q.id+' – '+rq.q.title+'   ['+rq.score+' / '+rq.max+']');
    rq.parts.forEach(x=>{
      const p=x.p;
      L.push('  '+rq.q.id+p.label+'. '+plain(partPrompt(rq.q,p))+'   ['+x.m+' / '+p.marks+' – '+({ok:'correct',part:'partly correct',bad:'incorrect',un:'unanswered'})[x.st]+']');
      L.push('     Student answer: '+(x.stu?(x.stu.raw?x.stu.t:plain(x.stu.t)):'(no answer)'));
      L.push('     Correct answer: '+plain(correctInfo(p)));
      L.push('     Explanation: '+plain(p.expl));
      L.push('     Marking: '+markingLine(p));
    });
    L.push('');
  });
  return L.join('\r\n');
}
function downloadReport(){
  const iso=S.submittedAt||new Date().toISOString();
  const txt='\uFEFF'+buildReport(S.name,S.answers,S.elapsed,iso);
  const blob=new Blob([txt],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='Grade5_English_Exam_Report_'+(S.name.replace(/[^A-Za-z0-9\u0600-\u06FF]+/g,'_').replace(/^_|_$/g,'')||'student')+'.txt';
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}

/* ----- teacher area ----- */
function teacherKeyPart(q,p){
  let body='';
  if(p.type==='mcq'||p.type==='select'||p.type==='multi'){
    const ok=i=>p.type==='multi'?p.answer.includes(i):p.answer===i;
    body+='<ul class="optlist">'+p.options.map((o,i)=>'<li class="'+(ok(i)?'c':'')+'"><b>'+LET(i)+'</b><span>'+R(o)+(ok(i)?' — <strong>correct</strong>':'')+'</span></li>').join('')+'</ul>';
  }
  if(p.type==='order')body+='<div class="meta-grid"><div><b>Words:</b> '+esc(p.tokens.join(' / '))+'</div><div><b>Correct sentence:</b> '+esc(p.accept[0])+'</div></div>';
  if(p.type==='text')body+='<div class="meta-grid"><div><b>Correct answer:</b> '+esc(p.show)+'</div><div><b>Accepted alternatives:</b> '+esc(p.accept.join(', '))+'</div></div>';
  const prompt=p.type==='text'?'<span class="ar" lang="ar" dir="rtl" style="font-size:1.2rem">'+p.arabic+'</span>':R(partPrompt(q,p));
  return '<div class="tpart"><p style="margin:0"><b>'+q.id+p.label+'.</b> '+prompt+' <span class="badge">'+p.marks+(p.marks>1?' marks':' mark')+'</span><span class="tag">'+esc(LESSON_LABEL[p.lessons])+'</span></p>'+body+
    '<div class="meta-grid"><div><b>Answer type:</b> '+({mcq:'Multiple choice (A–D)',select:'Matching (choose A–D)',multi:'Select the correct sentences (A–D)',order:'Word ordering',text:'Typed English translation'})[p.type]+'</div>'+
    '<div><b>Source:</b> '+esc(p.src)+'</div><div><b>Explanation:</b> '+R(p.expl)+'</div><div><b>Marking:</b> '+esc(markingLine(p))+'</div></div></div>';
}
function teacherAttempts(){
  const list=loadJSON(LS_RESULTS,[]);
  let rows='';
  if(S&&S.started&&!S.submitted){
    const ans=EXAM.filter(q=>qState(q)==='done').length;
    rows+='<tr><td>—</td><td>'+esc(S.name)+'</td><td>In progress</td><td>'+ans+' of '+TOTAL_Q+' questions answered</td><td>—</td><td>'+fmtTime(S.elapsed)+'</td><td></td></tr>';
  }
  list.slice().reverse().forEach((r,idx)=>{
    rows+='<tr><td>'+(list.length-idx)+'</td><td>'+esc(r.name)+'</td><td>'+esc(fmtDate(r.submittedAt))+'</td><td>'+r.score+' / '+r.max+'</td><td>'+r.pct+'%</td><td>'+fmtTime(r.elapsed)+'</td><td class="noprint"><button class="btn ghost sm" type="button" data-act="attempt" data-id="'+esc(r.id)+'">'+(openAttempt===r.id?'Hide details':'View details')+'</button></td></tr>';
    if(openAttempt===r.id){
      const g=gradeAll(r.answers);
      rows+='<tr><td colspan="7"><div class="attempt-detail">'+g.questions.map(rq=>'<div style="margin:8px 0"><b>Question '+rq.q.id+' — '+rq.score+' / '+rq.max+'</b>'+rq.parts.map(x=>'<div class="note" style="margin-left:10px">'+rq.q.id+x.p.label+': '+x.m+' / '+x.p.marks+' · student answer: '+(x.stu?(x.stu.raw?esc(x.stu.t):R(x.stu.t)):'<i>none</i>')+'</div>').join('')+'</div>').join('')+'</div></td></tr>';
    }
  });
  return '<div class="card"><h2 style="margin:0 0 6px;font-size:1.1rem">Student attempts and results</h2><p class="note" style="margin:0 0 12px">Attempts are stored in this browser only (localStorage). They are not sent anywhere, so results from other devices will not appear here.</p>'+
    (rows?'<div class="tbl-wrap"><table class="ov"><thead><tr><th>#</th><th>Student name</th><th>Submitted</th><th>Score</th><th>Percentage</th><th>Time</th><th class="noprint"></th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p>No attempts have been recorded in this browser yet.</p>')+'</div>';
}
function viewTeacher(){
  if(sess.get(SS_TEACHER)!=='1'){
    app.innerHTML='<div class="shell"><header class="topbar"><div class="row"><div class="brand"><div class="mark">'+ICON.lock+'</div><div class="t"><b>Teacher Area</b><span>Grade 5 English · Unit 1</span></div></div><a class="btn ghost sm" href="#">Back to exam</a></div></header>'+
      '<main class="wrap grow"><div class="card gate"><h1 style="margin:0 0 6px;font-size:1.3rem">Teacher sign-in</h1><p class="note" style="margin:0 0 16px">Enter the teacher password to open the answer key, marking criteria and student results.</p><label class="f" for="tpw">Password</label><input id="tpw" class="txt" type="password" autocomplete="off" lang="en" dir="ltr"><div class="err" role="alert">'+esc(gateError)+'</div><div class="actions"><button class="btn primary" type="button" data-act="tunlock">Unlock</button></div>'+
      '<p class="note" style="margin:16px 0 0">Note: this password is only a front-end interface barrier. This is a standalone HTML file with no server, so the exam data exists in the page source; it is not genuine security.</p></div></main></div>';
    return;
  }
  const rows=EXAM.map(q=>{const ls=q.parts.map(p=>p.lessons).filter((v,i,a)=>a.indexOf(v)===i).map(l=>LESSON_LABEL[l]).join('; ');return '<tr><td>'+q.id+'</td><td>'+esc(q.title)+'</td><td>'+esc(ls)+'</td><td>'+q.parts.length+'</td><td>'+q.parts.reduce((s,p)=>s+p.marks,0)+'</td></tr>'}).join('');
  const panes={
    overview:'<div class="card"><h2 style="margin:0 0 6px;font-size:1.1rem">Exam overview</h2><p class="note" style="margin:0 0 12px">'+TOTAL_Q+' main questions · '+PART_COUNT+' question parts · '+MAX_MARKS+' marks in total. Lessons are mixed throughout the paper; there is one reading text (Question 10) and one Arabic-to-English vocabulary question (Question 5). There is no writing task.</p><div class="tbl-wrap"><table class="ov"><thead><tr><th>Q</th><th>Title</th><th>Lesson coverage</th><th>Parts</th><th>Marks</th></tr></thead><tbody>'+rows+'<tr><td></td><td><b>Total</b></td><td></td><td><b>'+PART_COUNT+'</b></td><td><b>'+MAX_MARKS+'</b></td></tr></tbody></table></div>'+
      '<div class="callout"><b>Source files inspected:</b> '+Object.values(SRC).map(esc).join(', ')+'. Lesson test files were read only to avoid copying their questions. All questions and the reading text are original.</div>'+
      '<div class="callout"><b>Vocabulary question (Question 5):</b> the four Arabic prompts and their English meanings were checked against the Lesson 1 and Lesson 2 Vocabulary pages: المكتبة = library, ساحة اللعب = playground (Lesson 1); جدة = grandmother, ابن/ابنة العم أو الخال = cousin (Lesson 2).</div>'+
      '<div class="callout"><b>General marking rules:</b> every question is marked automatically using the criteria shown for each part. Multiple-choice options are labelled A–D. Unanswered parts score 0. Marks are shown to students only on the results page after they press Submit Exam.</div></div>',
    key:EXAM.map(q=>'<div class="card" style="margin-bottom:14px"><div class="rq-h"><h3 style="margin:0">Question '+q.id+' · '+esc(q.title)+'</h3><span class="badge">'+q.parts.reduce((s,p)=>s+p.marks,0)+' marks</span></div><p class="note" style="margin:0 0 8px">'+esc(q.instruction)+'</p>'+stimHTML(q)+'<div class="meta-grid" style="margin-bottom:6px"><div><b>Marking criteria:</b> '+esc(q.crit)+'</div><div><b>Partial-credit rule:</b> '+esc(q.partial)+'</div></div>'+q.parts.map(p=>teacherKeyPart(q,p)).join('')+'</div>').join(''),
    attempts:teacherAttempts()
  };
  app.innerHTML='<div class="shell"><header class="topbar xwide"><div class="row"><div class="brand"><div class="mark">'+ICON.lock+'</div><div class="t"><b>Teacher Area</b><span>Grade 5 English · Unit 1 · Lessons 1 and 2</span></div></div><button class="btn sm noprint" type="button" data-act="tprint">'+ICON.print+'<span>Print teacher report</span></button><button class="btn ghost sm noprint" type="button" data-act="tlock">Lock</button><a class="btn ghost sm noprint" href="#">Back to exam</a></div></header>'+
   '<main class="wrap xwide grow"><div class="callout noprint">The teacher password is a front-end interface barrier only. It does not provide server-side security.</div>'+
   '<div class="tabs" role="tablist">'+[['overview','Overview'],['key','Questions and answer key'],['attempts','Student attempts']].map(t=>'<button class="tab'+(tTab===t[0]?' on':'')+'" type="button" role="tab" data-act="ttab" data-t="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>'+
   '<h1 class="printonly" style="display:none">Grade 5 English Examination – Teacher report</h1>'+
   Object.keys(panes).map(k=>'<div class="tabpane'+(tTab===k?' on':'')+'">'+panes[k]+'</div>').join('')+'</main></div>';
}

/* ----- routing ----- */
function route(){
  if(location.hash==='#teacher'){viewTeacher();window.scrollTo(0,0);return}
  if(S&&S.submitted)viewResults();
  else if(S&&S.started)viewExam();
  else viewStart();
}
window.addEventListener('hashchange',route);

/* ----- actions ----- */
function goto(i){
  S.current=Math.max(0,Math.min(TOTAL_Q-1,i));restoredNote=false;save();viewExam();window.scrollTo(0,0);
}
function startExam(){
  const inp=$('#nameInput'),name=(inp.value||'').replace(/\s+/g,' ').trim();
  if(!name){$('#nameErr').textContent='Please enter your name to start the exam.';inp.focus();return}
  S={name,started:true,submitted:false,elapsed:0,current:0,answers:{},startedAt:new Date().toISOString()};
  lastTick=Date.now();restoredNote=false;save();playSound('start');viewExam();window.scrollTo(0,0);
}
function submitExam(){
  tick();
  const g=gradeAll(S.answers);
  S.submitted=true;S.submittedAt=new Date().toISOString();save();
  const list=loadJSON(LS_RESULTS,[]);
  list.push({id:String(Date.now()),name:S.name,submittedAt:S.submittedAt,elapsed:S.elapsed,score:g.score,max:g.max,pct:pct(g.score,g.max),counts:g.counts,answers:S.answers});
  store.set(LS_RESULTS,JSON.stringify(list));
  playSound('submit');viewResults();window.scrollTo(0,0);
}
function setAnswer(id,val){
  S.answers[id]=val;save();
}
function tick(){
  if(!S||!S.started||S.submitted)return;
  const now=Date.now();S.elapsed+=Math.max(0,now-lastTick);lastTick=now;save();
  const t=$('#timer');if(t)t.textContent=fmtTime(S.elapsed);
}
setInterval(tick,1000);
window.addEventListener('pagehide',tick);
document.addEventListener('visibilitychange',()=>{if(document.hidden)tick();else lastTick=Date.now()});

const partById=id=>{for(const q of EXAM)for(const p of q.parts)if(p.id===id)return p;return null};

app.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const act=b.dataset.act;
  switch(act){
    case 'start':startExam();break;
    case 'prev':goto(S.current-1);break;
    case 'next':goto(S.current+1);break;
    case 'goto':goto(+b.dataset.i);break;
    case 'submit':submitExam();break;
    case 'mute':muted=!muted;store.set(LS_MUTE,muted?'1':'0');$$('[data-act="mute"]').forEach(x=>x.outerHTML=muteBtn());break;
    case 'download':downloadReport();break;
    case 'restart':store.del(LS_ATTEMPT);S=null;restoredNote=false;viewStart();window.scrollTo(0,0);break;
    case 'tok':{const p=partById(b.dataset.p),cur=(S.answers[p.id]||[]).slice();cur.push(+b.dataset.i);setAnswer(p.id,cur);refreshQ();refreshChrome();break}
    case 'untok':{const p=partById(b.dataset.p),cur=(S.answers[p.id]||[]).slice();cur.splice(+b.dataset.k,1);setAnswer(p.id,cur);refreshQ();refreshChrome();break}
    case 'clear':setAnswer(b.dataset.p,[]);refreshQ();refreshChrome();break;
    case 'tunlock':unlockTeacher();break;
    case 'tlock':sess.del(SS_TEACHER);gateError='';viewTeacher();break;
    case 'tprint':window.print();break;
    case 'ttab':tTab=b.dataset.t;viewTeacher();break;
    case 'attempt':openAttempt=openAttempt===b.dataset.id?null:b.dataset.id;tTab='attempts';viewTeacher();break;
  }
});
function unlockTeacher(){
  const v=($('#tpw')||{}).value||'';
  if(v===TEACHER_PASSWORD){sess.set(SS_TEACHER,'1');gateError='';viewTeacher()}
  else{gateError='Incorrect password. Please try again.';viewTeacher();const i=$('#tpw');if(i)i.focus()}
}
app.addEventListener('change',e=>{
  const t=e.target,id=t.dataset&&t.dataset.p;if(!id||!S||!S.started)return;
  if(t.type==='radio'){
    setAnswer(id,+t.value);
    $$('input[name="'+id+'"]').forEach(r=>r.closest('.opt').classList.toggle('sel',r.checked));
    refreshChrome();
  }else if(t.type==='checkbox'){
    const sel=$$('input[type=checkbox][data-p="'+id+'"]').filter(c=>c.checked).map(c=>+c.value);
    setAnswer(id,sel);
    $$('input[type=checkbox][data-p="'+id+'"]').forEach(c=>c.closest('.opt').classList.toggle('sel',c.checked));
    refreshChrome();
  }else if(t.tagName==='SELECT'){
    setAnswer(id,t.value===''?null:+t.value);refreshChrome();
  }
});
app.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='nameInput'){const er=$('#nameErr');if(er)er.textContent='';return}
  if(t.type==='text'&&t.dataset.p&&S&&S.started){setAnswer(t.dataset.p,t.value);refreshChrome()}
});
app.addEventListener('keydown',e=>{
  if(e.key!=='Enter')return;
  if(e.target.id==='nameInput'){e.preventDefault();startExam()}
  if(e.target.id==='tpw'){e.preventDefault();unlockTeacher()}
});

route();
})();
