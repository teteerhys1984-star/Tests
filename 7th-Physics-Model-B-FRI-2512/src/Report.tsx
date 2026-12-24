import {useState} from 'react'
import {exam,source,total} from './exam'
import {grade,weights,abc,labels,MathView,Text,sum} from './math'
import {Diagram,letters,type Attempt} from './Workspace'
import {Download,Printer} from 'lucide-react'
const repo='https://github.com/calesteer-create/Physics_Chemistry_7th'
function evaluate(x?:Attempt){return exam.map((Q,i)=>{
 const parts=Q.items.map((b,j)=>{const w=x?.work[i+'-'+j]||[],points=grade(b,w),score=sum(points),max=weights(b),status=!(b.options?w[0]:w.some(s=>s?.trim()))?2:score===b.marks?0:1
 const rows=b.options?[['الاختيار',w[0]||'—',abc[b.key!]],['مساحة العمل',w[1]||'—','—']]:labels.map((l,k)=>[l,w[k]||'—',b.steps[k]||'—'])
 return {b,w,points,score,max,status,rows}})
 return {parts,score:sum(parts.map(p=>p.score))}})}
const states=['صحيح','غير صحيح أو جزئي','دون إجابة']
export function Teacher({attempts}:{attempts:Attempt[]}){const [id,set]=useState(-1);return <main className="wrap"><div className="card teacher"><h2>منطقة المعلم</h2><div className="flex flex-wrap gap-3 mt-4"><button className={id===-1?'current':''} onClick={()=>set(-1)}>دليل التصحيح</button>{attempts.map((a,i)=><button key={i} className={id===i?'current':''} onClick={()=>set(i)}>{a.name} • <bdi dir="ltr">{sum(evaluate(a).map(q=>q.score))} / 100</bdi></button>)}</div><p>محاولات هذا المتصفح: {attempts.length}</p></div><Report x={attempts[id]} teacher/></main>}
export function Report({x,teacher=false,reset}:{x?:Attempt,teacher?:boolean,reset?:()=>void}){
 const data=evaluate(x),score=sum(data.map(q=>q.score)),stats=states.map((s,k)=>`${s}: ${data.flatMap(q=>q.parts).filter(p=>p.status===k).length}`)
 function download(){if(!x)return;const out=['اختبار الفيزياء • الصف السابع',`اسم الطالب: ${x.name}`,`الدرجة: ${score} / 100    النسبة: ${score}%`,...stats]
 data.forEach(({parts,score},i)=>{out.push('',`السؤال ${i+1} : ${score} / ${total(i)}`,exam[i].intro);parts.forEach(({b,points,score,max,status,rows},j)=>{out.push('',`${letters[j]} • ${score} / ${b.marks} • ${states[status]}`,b.text,...(b.options||[]).map((o,k)=>abc[k]+': '+o));rows.forEach(([l,g,m],k)=>out.push(`${l}: ${g} | النموذج: ${m}`+(max[k]?` | ${points[k]} / ${max[k]}`:'')));out.push(b.why)})})
 const url=URL.createObjectURL(new Blob(['\ufeff',out.join('\r\n').replace(/`/g,'')],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='الفيزياء-'+x.name.replace(/[^\p{L}\d -]/gu,'_')+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 return <div className="wrap report"><section className="card"><h2>{x?'نتيجة الاختبار • '+x.name:'دليل التصحيح • 100 درجة'}</h2>{x&&<><div className="score" dir="ltr">{score} / 100 <small>({score}%)</small></div><div className="flex flex-wrap gap-3">{stats.map(s=><span className="chip" key={s}>{s}</span>)}</div></>}
 {teacher&&<><p>المصدر: <a href={repo} target="_blank" rel="noreferrer">منصة الفيزياء والكيمياء للصف السابع</a> • الوحدة الأولى: الدرس 1 ص 3–16، الدرس 2 ص 17–28، الدرس 3 ص 29–38.</p><p>المسائل: 10 × 7 درجات (3 + 2 + 2). النظري: 5 × 6 درجات (3 فروع × درجتين)، لكل اختيار صحيح درجتان دون تجزئة. توضح الجداول حصة كل مرحلة. يُقبل القانون المكافئ جبرياً، والتعويض والحساب بتعبير عددي يحقق الناتج، والنتيجة بالقيمة المطلوبة، والوحدة برمزها مع وجود عمل. تُجمع الأجزاء مستقلة، ولا تُقيّم المسودة النظرية. راجع يدوياً أي صياغة صحيحة لا يميزها المصحح الآلي. يرمز <MathView s="S"/> لعدد النيوتنات لكل سنتيمتر و<MathView s="L"/> لطول الرسم.</p></>}
 <div className="actions">{x&&<button className="primary" onClick={download}><Download size={18}/>تنزيل التقرير النصي</button>}<button onClick={()=>print()}><Printer size={18}/>طباعة</button>{reset&&<button onClick={reset}>اختبار جديد</button>}</div></section>
 {data.map(({score,parts},i)=><section className="card" key={i}><h2>السؤال {i+1}<span className="chip" dir="ltr">{x?`${score} / `:''}{total(i)}</span></h2><p><Text s={exam[i].intro}/></p><Diagram i={i}/>
 {parts.map(({b,points,score,max,status,rows},j)=><article key={j}><h3>الفرع {letters[j]} {x&&'• '+states[status]} <span className="chip" dir="ltr">{x?`${score} / `:''}{b.marks}</span></h3>{teacher&&<small>{source(b)}</small>}<p><Text s={b.text}/></p>{b.options?.map((o,k)=><div key={o} className={k===b.key?'correct':''}>{abc[k]} • <Text s={o}/></div>)}<div className="scroll"><table><thead><tr><th>المرحلة</th>{x&&<th>إجابة الطالب</th>}<th>الإجابة النموذجية</th><th>الدرجة</th></tr></thead><tbody>{rows.map(([l,g,m],k)=>!x&&b.options&&k?null:<tr key={k}><td>{l}</td>{x&&<td><MathView s={g}/></td>}<td><MathView s={m}/></td><td dir="ltr">{max[k]?`${x?points[k]+' / ':''}${max[k]}`:'—'}</td></tr>)}</tbody></table></div><p className="explain"><Text s={b.why}/></p></article>)}</section>)}
 </div>
}
