const fs=require('fs'); const assert=require('assert');
const m=require('/tmp/exam.cjs');
const {QUESTIONS, TOTAL_BRANCHES, TOTAL_MARKS, gradeExam, acceptedAnswers, normaliseAnswer} = m;
const fails=[]; const ok=(c,msg)=>{ if(!c) fails.push(msg); };
const AR=/[\u0600-\u06FF]/;
ok(QUESTIONS.length===20,'20 main questions');
ok(TOTAL_BRANCHES===60,'60 branches'); ok(TOTAL_MARKS===60,'60 marks');
for(const q of QUESTIONS){
  ok(q.branches.length===3, q.id+' has 3 branches');
  q.branches.forEach((b,i)=>{ ok(b.id===q.id+String.fromCharCode(97+i), b.id+' id'); ok(b.explanation && b.explanation.length>20, b.id+' explanation'); ok(b.source&&b.source.file&&b.source.url&&b.source.section&&b.source.lesson, b.id+' source');
    for(const k of ['prompt','options','answer','accepted','explanation','bank','words','wrong']) { const err=(k==='bank'||k==='words'||k==='options'||k==='accepted') ? (b[k]||[]).join(' ') : (b[k]||''); ok(!AR.test(err), b.id+' Arabic outside arabic field: '+k); }
  });
  ok(q.category===(['Q01','Q03','Q05','Q07','Q10','Q12','Q13','Q15','Q17','Q19'].includes(q.id)?'curriculum':'grammar'), q.id+' category');
}
const cur=QUESTIONS.filter(q=>q.category==='curriculum'), gra=QUESTIONS.filter(q=>q.category==='grammar');
ok(cur.length===10,'10 curriculum'); ok(gra.length===10,'10 grammar');
const pattern=QUESTIONS.map(q=>q.category[0].toUpperCase()).join('');
console.log('category pattern:', pattern);
let run=1,maxRun=1; for(let i=1;i<pattern.length;i++){ run=pattern[i]===pattern[i-1]?run+1:1; maxRun=Math.max(maxRun,run);} ok(maxRun<=2,'no long category run');
ok(pattern.slice(0,10)!=='CCCCCCCCCC' && pattern.slice(10)!=='GGGGGGGGGG','categories mixed');
const vocab=QUESTIONS.flatMap(q=>q.branches.map(b=>({q,b}))).filter(x=>x.b.format==='arabic-to-english');
ok(vocab.length===15,'15 vocabulary prompts');
ok(new Set(vocab.map(x=>x.b.arabic)).size===15,'15 distinct Arabic prompts');
ok(new Set(vocab.map(x=>x.b.answer.toLowerCase())).size===15,'15 distinct English answers');
const vocabQs=QUESTIONS.filter(q=>q.branches.some(b=>b.format==='arabic-to-english'));
ok(vocabQs.length===5,'5 vocabulary questions'); ok(vocabQs.every(q=>q.branches.length===3),'3 vocab items per question');
const reading=QUESTIONS.filter(q=>q.passage); ok(reading.length===2,'2 reading questions'); ok(reading.every(q=>q.branches.length===3 && q.branches.every(b=>b.format==='true-false')),'each passage has 3 T/F');
// authentic passages
const g4=n=>Object.values(require('/tmp/g4l'+n+'.cjs'))[0];
function sourceReading(lesson,title){ const L=g4(lesson); for(const s of L.sections) for(const b of s.blocks||[]) if(b.kind==='readingPassage'&&b.title===title) return (b.paragraphs||[]).join('\n'); throw new Error('passage not found '+title); }
ok(reading[0].passage.paragraphs.join('\n')===sourceReading(3,"Reading · Dan's daily routine"),'passage Q03 verbatim');
ok(reading[1].passage.paragraphs.join('\n')===sourceReading(4,"Reading · Linda's dream house"),'passage Q13 verbatim');
// curriculum sources only lessons 1-7
for(const q of cur) for(const b of q.branches){ const mm=/grade4Lesson(\d+)\.ts$/.exec(b.source.file); ok(mm && +mm[1]>=1 && +mm[1]<=7, b.id+' curriculum source 1-7'); }
// grammar coverage
const allowed=new Set([1,2,3,4,5,16,17,18,19,20,21,22]); const counts={};
for(const q of gra) for(const b of q.branches){ const mm=/^Grammar · Lesson (\d+) — /.exec(b.source.lesson); ok(mm && allowed.has(+mm[1]), b.id+' grammar source allowed'); const fm=/lesson(\d+)\/data\.ts$/.exec(b.source.file); ok(fm && +fm[1]===+mm[1], b.id+' grammar file matches lesson'); counts[+mm[1]]=(counts[+mm[1]]||0)+1; }
ok([...allowed].every(n=>counts[n]>=2),'all 12 grammar lessons covered at least twice');
// format variety
const formats=new Set(QUESTIONS.flatMap(q=>q.branches.map(b=>b.format))); ok(formats.size>=5,'varied formats '+[...formats].join(','));
const guides=['Q07','Q15','Q19'].map(id=>QUESTIONS.find(q=>q.id===id)); ok(new Set(guides.map(q=>q.branches[0].format)).size===3,'three guide questions varied');
// template hygiene
const src=fs.readFileSync('src/data/exam.ts','utf8'); ok(!/khalil|sara/i.test(src),'no prohibited names in bank');
const arLines=src.split('\n').filter(l=>AR.test(l)); ok(arLines.length===15 && arLines.every(l=>/^\s*arabic:/.test(l)),'only 15 arabic: lines contain Arabic ('+arLines.length+')');
console.log('grammar branch counts by lesson:', JSON.stringify(counts));
console.log('curriculum vocab words:', vocab.map(x=>x.b.answer+' (Q'+x.q.id.slice(1)+')').join(', '));
console.log('formats:', [...formats].join(', '));
console.log('question summary:'); for(const q of QUESTIONS) console.log(' ', q.id, q.category.padEnd(10), q.branches.map(b=>b.format.padEnd(18)).join(' '), '|', q.focus);
if(fails.length){ console.log('\nFAILURES:\n- '+fails.join('\n- ')); process.exit(1); }
console.log('\nBANK STRUCTURE / SOURCE / LANGUAGE / UNIQUENESS CHECKS PASSED');
