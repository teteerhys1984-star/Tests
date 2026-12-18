const assert=require('assert');
const m=require('/tmp/exam.cjs'); const {QUESTIONS, gradeExam, normaliseAnswer}=m;
function correctRaw(b){ if(b.format!=='order') return b.answer; const tokens=b.answer.replace(/[.!?]+$/,'').split(/\s+/); const used=new Set(); return tokens.map(t=>{ const i=b.words.findIndex((w,j)=>!used.has(j)&&w.toLowerCase()===t.toLowerCase()); if(i<0) throw new Error('no word '+t); used.add(i); return i; }).join(','); }
function wrongRaw(b){ if(b.format==='order'){ return correctRaw(b).split(',').map(Number).reverse().join(','); } return 'zzz definitely wrong'; }
const allCorrect={}; for(const q of QUESTIONS) for(const b of q.branches) allCorrect[b.id]=correctRaw(b);
const top=gradeExam(allCorrect);
assert.strictEqual(top.score,60); assert.strictEqual(top.correct,60); assert.strictEqual(top.incorrect,0); assert.strictEqual(top.unanswered,0); assert.strictEqual(top.percentage,100);
const blank=gradeExam({}); assert.strictEqual(blank.unanswered,60); assert.strictEqual(blank.score,0);
const half={}; for(const q of QUESTIONS){ half[q.branches[0].id]=correctRaw(q.branches[0]); half[q.branches[1].id]=correctRaw(q.branches[1]); half[q.branches[2].id]=wrongRaw(q.branches[2]); }
const h=gradeExam(half); console.log('partial:', h.score, h.correct, h.incorrect, h.unanswered, h.percentage);
assert.strictEqual(h.score,40); assert.strictEqual(h.correct,40); assert.strictEqual(h.incorrect,20); assert.strictEqual(h.unanswered,0); assert.strictEqual(h.percentage,66.7);
assert.strictEqual(normaliseAnswer('  These books are new. '),'these books are new');
assert.strictEqual(gradeExam({Q12a:'Favorite Subject'}).questions[11].score,1);
assert.strictEqual(gradeExam({Q05a:'grandpa'}).questions[4].score,1);
assert.strictEqual(gradeExam({Q01a:'goodmorning'}).questions[0].score,0);
assert.strictEqual(gradeExam({Q06c:'1,0,2,3'}).questions[5].score,1);
assert.strictEqual(gradeExam({Q06c:'Leila plays the piano.'}).questions[5].branches[2].grade.status,'unanswered');
console.log('MARKING ENGINE CHECKS PASSED');
