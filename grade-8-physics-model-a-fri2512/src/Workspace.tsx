import {useRef,useState} from 'react'
import {Delete,Undo2,Keyboard,PenLine,Check,ChevronLeft,ChevronRight,Send} from 'lucide-react'
import {exam,total,type Branch} from './exam'
import {Text,MathView,abc,labels,nums} from './math'
export type Attempt={name:string,work:Record<string,string[]>,q:number,b:number,meta?:{attemptId?:string,startAt?:string,submitAt?:string,elapsedMs?:number}}
export const letters=['أ','ب','ج','د']
export function Diagram({i}:{i:number}){
 if(![0,2,3,5,6,7].includes(i))return null
 const a='#59d6ff',b='#b59aff',gray='#95aacb'
 const line=(x:number,y:number,X:number,Y:number,color=gray,dash=false)=><line x1={x} x2={X} y1={y} y2={Y} stroke={color} strokeWidth={dash?1:2} strokeDasharray={dash?'5 4':undefined}/>
 const arrow=(x:number,y:number,X:number,Y:number,color=a)=><g transform={`translate(${x},${y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})`} fill={color}>{line(0,0,Math.hypot(X-x,Y-y)-8,0,color)}<path transform={`translate(${Math.hypot(X-x,Y-y)},0)`} d="M0 0 -11 -4 -11 4Z"/></g>
 const label=(s:string,x:number,y:number)=><foreignObject x={x-35} y={y-15} width="70" height="31"><div style={{textAlign:'center',fontSize:14,lineHeight:'30px'}}><MathView s={s}/></div></foreignObject>
 const charge=(x:number,s:string,n:number)=><g><circle cx={x} cy="65" r="15" stroke={s==='+'?a:b} fill="#142847"/>{label(s,x,65)}{label('q'+'₀₁₂₃'[n],x,33)}</g>
 return <svg viewBox="0 0 340 160" className="diagram" role="img" aria-label="رسم معطيات المسألة" style={{direction:'ltr'}}>
 {i===0?<>{arrow(122,135,206,135)}{arrow(122,135,122,23,b)}<path d="M122 123h12v12" stroke={gray} fill="none"/>{label('O',109,142)}{label('F₁',225,135)}{label('F₂',100,28)}</>:i===5?<>{line(90,135,240,135)}{line(90,135,90,8)}{line(234,27,234,135,gray,true)}{line(234,27,90,27,gray,true)}{arrow(90,135,234,27)}{label('O',76,141)}{label('M',248,21)}{label('4.8 cm',162,146)}{label('3.6 cm',56,80)}</>:i===3||i===6?<>{line(67,i===3?30:95,258,i===3?30:95)}{arrow(67,i===3?30:95,67,i===3?66:125)}{arrow(258,i===3?30:95,258,i===3?114:15,b)}{label('A',67,i===3?15:79)}{label('B',258,i===3?15:111)}{label('F₁',44,i===3?56:118)}{label('F₂',283,i===3?100:30)}{label(i===3?'80 cm':'50 cm',160,i===3?50:113)}</>:i===2?<>{line(62,65,278,65,gray,true)}{charge(62,'+',1)}{charge(278,'−',2)}{arrow(78,65,144,65)}{arrow(262,65,196,65,b)}{label('20 cm',170,106)}</>:<>{line(42,65,298,65,gray,true)}{charge(42,'+',1)}{charge(106,'+',2)}{charge(298,'+',3)}{label('10 cm',74,103)}{label('30 cm',202,103)}</>}
 </svg>
}
const groups=[['الرموز','F F₁ F₂ F′ W R q q₁ q₂ q₃ d d₁ d₂ k L S L₁ L₂ e n F⃗ W⃗ R⃗ →'],['العمليات','7 8 9 ÷ × √ 4 5 6 + − ² 1 2 3 = / ^ 0 . ( ) < >'],['الوحدات','N m cm C μC N·m²/C²']]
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
export default function Workspace({x,save,onReview}:{x:Attempt,save:(a:Attempt)=>void,onReview:()=>void}){
 const {q,b}=x,Q=exam[q],branch=Q.items[b],id=q+'-'+b,w=x.work[id]||[]
 const set=(v:string[])=>save({...x,work:{...x.work,[id]:v}})
 const go=(n:number)=>{save({...x,q:Math.floor(n/4),b:n%4});window.scrollTo(0,0)}
 const index=q*4+b,counts=exam.map((e,i)=>e.items.filter((_,j)=>answered(x,i,j)).length)
 const navigation=<div className="flex justify-between mt-auto pt-5"><button disabled={!index} onClick={()=>go(index-1)}><ChevronRight size={17}/>السابق</button>{index<47?<button className="next" onClick={()=>go(index+1)}>التالي<ChevronLeft size={17}/></button>:<button className="primary" onClick={onReview}>مراجعة الإجابات</button>}</div>
 return <main className="exam wrap"><div className="toolbar"><strong>{x.name}</strong><span>تمت الإجابة عن {counts.reduce((s,n)=>s+n)} من 48</span><button className="primary" onClick={onReview}>مراجعة الإجابات <Send size={17}/></button></div>
 <nav>{counts.map((n,i)=><button key={i} className={`${i===q?'current':''} ${n===4?'done':n?'some':''}`} onClick={()=>go(i*4)} aria-label={`السؤال ${i+1}، ${n} من 4`}>{i+1}{n===4&&<Check size={14}/>}</button>)}</nav>
 <div className="workgrid"><div className="card question"><h2>السؤال {q+1} <span className="chip">{total(q)} درجات</span></h2><p><Text s={Q.intro}/></p><Diagram i={q}/><div className="branches">{letters.map((l,j)=><button key={j} className={`${b===j?'current':''} ${answered(x,q,j)?'done':''}`} onClick={()=>save({...x,b:j})}>{l} <small>{Q.items[j].marks} د</small>{answered(x,q,j)&&<Check size={14}/>}</button>)}</div><p><Text s={branch.text}/></p>{branch.options?.map((o,i)=><button className={'option '+(w[0]===abc[i]?'selected':'')} key={i} onClick={()=>set([abc[i],w[1]])}><b>{abc[i]}</b><Text s={o}/>{w[0]===abc[i]&&<Check className="mr-auto" size={18}/>}</button>)}
 <div className="desktopNav">{navigation}</div></div>
 <Panel key={id} branch={branch} w={w} set={set} letter={letters[b]}/></div><div className="mobileNav">{navigation}</div></main>
}
