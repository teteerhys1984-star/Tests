import {useRef,useState} from 'react'
import {Delete,Undo2,Keyboard,PenLine,Check,ChevronLeft,ChevronRight,Send} from 'lucide-react'
import {exam,total,type Branch} from './exam'
import {Text,MathView,abc,labels,nums} from './math'
export type Attempt={name:string,work:Record<string,string[]>,q:number,b:number,meta?:{attemptId?:string,startAt?:string,submitAt?:string,elapsedMs?:number}}
export const letters=['أ','ب','ج']
export function Diagram({i}:{i:number}){
 if(![0,2,3,5,7,8,10,11,12,14].includes(i))return null
 const a='#59d6ff',b='#b59aff',gray='#95aacb'
 const line=(x:number,y:number,X:number,Y:number,color=gray,dash=false)=><line x1={x} x2={X} y1={y} y2={Y} stroke={color} strokeWidth={dash?1:2} strokeDasharray={dash?'5 4':undefined}/>
 const arrow=(x:number,y:number,X:number,Y:number,color=a)=><g transform={`translate(${x},${y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})`} fill={color}>{line(0,0,Math.hypot(X-x,Y-y)-8,0,color)}<path transform={`translate(${Math.hypot(X-x,Y-y)},0)`} d="M0 0 -11 -4 -11 4Z"/></g>
 const label=(s:string,x:number,y:number,color='#cfe4ff')=><foreignObject x={x-52} y={y-15} width="104" height="31"><div style={{textAlign:'center',fontSize:14,lineHeight:'30px',color}}><MathView s={s}/></div></foreignObject>
 const box=(x:number,y:number,w:number,h:number,color=a)=><rect x={x} y={y} width={w} height={h} rx="5" fill="#142847" stroke={color} strokeWidth="2"/>
 const dot=(x:number,y:number,color=gray)=><circle cx={x} cy={y} r="3.5" fill={color}/>
 return <svg viewBox="0 0 340 160" className="diagram" role="img" aria-label="رسم معطيات المسألة" style={{direction:'ltr'}}>
 {/* 0 — مسار القارب */}
 {i===0?<>{line(38,86,278,86,gray,true)}{arrow(38,86,238,86,a)}{box(246,72,32,28,a)}{dot(38,86)}{label('O',38,106)}{label('27 km',168,112)}{label('0.75 h',168,56,b)}</>
 /* 2 — الذهاب والإياب */
 :i===2?<>{line(52,80,288,80)}{dot(52,80,a)}{dot(288,80,a)}{arrow(52,58,286,58,a)}{arrow(288,102,54,102,b)}{label('A',52,120)}{label('B',288,120)}{label('900 m',170,142)}{label('900 s',170,30,b)}</>
 /* 3 — الخط البياني (مسافة–زمن) */
 :i===3?<>{line(46,132,46,18)}{line(46,132,304,132)}{arrow(46,132,304,132,gray)}{arrow(46,132,46,18,gray)}{line(46,132,250,52,a)}{line(250,52,250,132,gray,true)}{line(250,52,46,52,gray,true)}{dot(250,52,a)}{label('O',32,146)}{label('t',314,146)}{label('d',32,10)}{label('4 s',250,146)}{label('20 m',26,52)}{label('(4 s, 20 m)',250,24,b)}</>
 /* 5 — الثقل على الأرض والقمر */
 :i===5?<>{box(58,26,44,44,a)}{arrow(80,70,80,134,a)}{label('W',44,104)}{label('m=12 kg',96,16)}{label('g=10 N/kg',104,148,b)}{box(210,26,44,44,b)}{arrow(232,70,232,134,b)}{label('W′',198,104,b)}{label('m=12 kg',252,16)}{label('g=1.6 N/kg',252,148,a)}</>
 /* 7 — مقياس الرسم */
 :i===7?<>{line(40,34,110,34)}{line(40,26,40,42)}{line(110,26,110,42)}{label('1 cm',74,16)}{label('20 N',74,58,b)}{arrow(40,96,196,96,a)}{label('F=80 N',252,96)}{arrow(40,134,262,134,b)}{label('L=6 cm',302,134,b)}</>
 /* 8 — الربيعة والجسم المعلّق */
 :i===8?<>{line(110,14,110,40)}{<path d="M110 40 l12 7 l-24 7 l24 7 l-24 7 l24 7 l-12 7" fill="none" stroke={gray} strokeWidth="2"/>}{line(96,82,124,82)}{<circle cx="110" cy="82" r="3.5" fill={a}/>}{line(110,82,110,100,a)}{box(86,100,48,32,a)}{arrow(110,132,110,152,b)}{label('45 N',152,58,b)}{label('g=10 N/kg',244,112)}{label('1 cm ↔ 15 N',240,50)}</>
 /* 10 — محصلة قوتين بالجهة نفسها */
 :i===10?<>{line(34,84,308,84,gray,true)}{dot(96,84,a)}{line(96,84,96,74,gray)}{line(96,84,96,94,gray)}{arrow(96,74,196,74,a)}{arrow(96,94,258,94,b)}{label('F₁=18 N',196,46,a)}{label('F₂=27 N',262,122,b)}{label('O',74,122)}</>
 /* 11 — توازن ثلاث قوى */
 :i===11?<>{line(24,84,316,84,gray,true)}{dot(160,84,a)}{arrow(160,84,252,84,a)}{arrow(160,84,204,84,b)}{arrow(160,84,30,84,b)}{label('F₁=45 N',252,54,a)}{label('F₂=20 N',204,112,b)}{label('F₃',64,50,b)}{label('O',160,112)}</>
 /* 12 — محصلة قوتين بجهتين متعاكستين */
 :i===12?<>{line(30,84,310,84,gray,true)}{dot(160,84,a)}{arrow(160,84,279,84,a)}{arrow(160,84,104,84,b)}{label('F₁=85 N',282,50,a)}{label('F₂=40 N',100,50,b)}{label('O',160,112)}</>
 /* 14 — شدّ الحبل */
 :<>{line(50,84,290,84,gray)}{line(50,66,50,102,a)}{line(290,66,290,102,b)}{arrow(62,76,196,76,a)}{arrow(278,92,160,92,b)}{label('800 N',104,44,a)}{label('700 N',238,44,b)}{label('O',170,116)}</>}
 </svg>
}
const groups=[['الرموز','v d t W m g F F₁ F₂ F₃ S L R e →'],['العمليات','7 8 9 ÷ × √ 4 5 6 + − ² 1 2 3 = / ^ 0 . ( ) < >'],['الوحدات','N m s cm km km/h m/s N/kg kg h']]
const ops=['+','−','×','÷','=','²','√','/','^','(',')','.']
function Panel({w,set,branch,letter}:{w:string[],set:(w:string[])=>void,branch:Branch,letter:string}){
 const theory=!!branch.options,fields=theory?['مساحة عمل شخصية (اختيارية)']:labels,offset=theory?1:0
 const [active,select]=useState(0),[group,tab]=useState(0)
 const refs=useRef<(HTMLInputElement|null)[]>([]),history=useRef<string[][]>([])
 const change=(i:number,v:string)=>{const next=w.slice();next[i+offset]=nums(v.replace(/[$\\]/g,''));history.current.push(w);set(next)}
 function insert(s:string){const input=refs.current[active]!;input.focus({preventScroll:true});const start=input.selectionStart??0,end=input.selectionEnd??start;const v=input.value;let l=start,r=end,txt=s,cursor=start+s.length
 if(s==='left'||s==='right'){const pos=s==='left'?Math.max(0,start-1):Math.min(v.length,end+1);input.setSelectionRange(pos,pos);return}
 if(s==='del'){l=l===r?Math.max(0,l-1):l;txt='';cursor=l}
 if(s==='√'||s==='^'){txt=s+'('+v.slice(l,r)+')';cursor=start+2+(r-l)}
 if(s==='/'){txt=(l===r?'':'('+v.slice(l,r)+')')+'/()';cursor=l+txt.length-1}
 change(active,(v.slice(0,l)+txt+v.slice(r)).slice(0,220));requestAnimationFrame(()=>input.setSelectionRange(cursor,cursor))}
 return <div className="panel card"><h3><PenLine/> مساحة الحل <span className="chip">الفرع {letter}</span></h3>
 <div className="fields">{fields.map((label,i)=>{const value=w[i+offset]||'';return <label key={i} className={(i===active?'active ':'')+(i>=3?'small':'wide')}>{label}<div className="edit"><input dir="ltr" ref={e=>{refs.current[i]=e}} value={value} maxLength={220} onChange={e=>change(i,e.target.value)} onFocus={()=>select(i)} autoComplete="off" onKeyDown={e=>{if(e.key==='Enter')refs.current[i+1]?.focus()}}/>{value&&<div dir="ltr" className="render"><MathView s={value}/></div>}</div></label>})}</div>
 <div className="keyboard" onMouseDown={e=>e.preventDefault()}><div className="flex items-center gap-2"><Keyboard size={20}/>{groups.map(([title],i)=><button key={i} className={i===group?'on':''} onClick={()=>tab(i)}>{title}</button>)}<button className="mr-auto" aria-label="تحريك المؤشر يميناً" onClick={()=>insert('right')}><ChevronRight size={17}/></button><button aria-label="تحريك المؤشر يساراً" onClick={()=>insert('left')}><ChevronLeft size={17}/></button><button aria-label="تراجع" onClick={()=>{const old=history.current.pop();if(old){const next=old.slice();if(theory)next[0]=w[0];set(next)}}}><Undo2 size={18}/></button><button aria-label="حذف" onClick={()=>insert('del')}><Delete size={18}/></button></div>
 <div dir="ltr" className="keys">{[...groups[group][1].split(' '),...(group===1?[]:ops)].map(s=><button key={s} onClick={()=>insert(s)} aria-label={s}>{s==='/'?<span className="fraction">▫<br/>▫</span>:s==='^'?<MathView s="x²"/>:s==='²'?<sup>2</sup>:<MathView s={s}/>}</button>)}</div></div></div>
}
export function answered(x:Attempt,q:number,b:number){const w=x.work[q+'-'+b];return !!w?.[exam[q].items[b].options?0:3]?.trim()}
export default function Workspace({x,save,submit}:{x:Attempt,save:(a:Attempt)=>void,submit:()=>void}){
 const {q,b}=x,Q=exam[q],branch=Q.items[b],id=q+'-'+b,w=x.work[id]||[]
 const set=(v:string[])=>save({...x,work:{...x.work,[id]:v}})
 const go=(n:number)=>{save({...x,q:Math.floor(n/3),b:n%3});window.scrollTo(0,0)}
 const index=q*3+b,counts=exam.map((e,i)=>e.items.filter((_,j)=>answered(x,i,j)).length)
 const navigation=<div className="flex justify-between mt-auto pt-5"><button disabled={!index} onClick={()=>go(index-1)}><ChevronRight size={17}/>السابق</button>{index<44?<button className="next" onClick={()=>go(index+1)}>التالي<ChevronLeft size={17}/></button>:<button className="primary" onClick={submit}>تسليم الاختبار</button>}</div>
 return <main className="exam wrap"><div className="toolbar"><strong>{x.name}</strong><span>تمت الإجابة عن {counts.reduce((s,n)=>s+n)} من 45</span><button className="primary" onClick={submit}>تسليم الاختبار <Send size={17}/></button></div>
 <nav>{counts.map((n,i)=><button key={i} className={`${i===q?'current':''} ${n===3?'done':n?'some':''}`} onClick={()=>go(i*3)} aria-label={`السؤال ${i+1}، ${n} من 3`}>{i+1}{n===3&&<Check size={14}/>}</button>)}</nav>
 <div className="workgrid"><div className="card question"><h2>السؤال {q+1} <span className="chip">{total(q)} درجات</span></h2><p><Text s={Q.intro}/></p><Diagram i={q}/><div className="branches">{letters.map((l,j)=><button key={j} className={`${b===j?'current':''} ${answered(x,q,j)?'done':''}`} onClick={()=>save({...x,b:j})}>{l} <small>{Q.items[j].marks} د</small>{answered(x,q,j)&&<Check size={14}/>}</button>)}</div><p><Text s={branch.text}/></p>{branch.options?.map((o,i)=><button className={'option '+(w[0]===abc[i]?'selected':'')} key={i} onClick={()=>set([abc[i],w[1]])}><b>{abc[i]}</b><Text s={o}/>{w[0]===abc[i]&&<Check className="mr-auto" size={18}/>}</button>)}
 <div className="desktopNav">{navigation}</div></div>
 <Panel key={id} branch={branch} w={w} set={set} letter={letters[b]}/></div><div className="mobileNav">{navigation}</div></main>
}
