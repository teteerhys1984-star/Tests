import { Fragment, useRef, useState } from 'react'
import {Delete,Undo2,Keyboard,PenLine,Check,ChevronLeft,ChevronRight,Send} from 'lucide-react'
import {exam,total,type Branch} from './exam'
import {Text,MathView,abc,labels,nums} from './math'
import {isAnswered,SCRATCH,OPT_LETTERS} from './lib/grade'
import {Figure,DrawBoard} from './components/Figures'

export type Attempt={name:string,work:Record<string,string[]>,q:number,b:number,meta?:{attemptId?:string,startAt?:string,submitAt?:string,elapsedMs?:number}}
export const letters=['أ','ب','ج']

/** رسوم بنك أسئلة الصف السابع داخل إطار `.diagram` الخاص بتصميم الصف الثامن. */
export function Diagram({i}:{i:number}){
 const figs=exam[i].items.filter(b=>b.fig).map(b=>b.fig!)
 if(!figs.length)return null
 return <>{figs.map((f,k)=><div className="diagram fig7" key={k}><Figure spec={f}/></div>)}</>
}
const groups=[['الرموز','F F₁ F₂ F′ W R w d t v g m G q L S →'],['العمليات','7 8 9 ÷ × √ 4 5 6 + − ² 1 2 3 = / ^ 0 . ( ) < >'],['الوحدات','N m cm C kg N/kg m/s km/h s h']]
const ops=['+','−','×','÷','=','²','√','/','^','(',')','.']

function Panel({w,set,branch,letter}:{w:string[],set:(w:string[])=>void,branch:Branch,letter:string}){
 const calc=branch.type==='calc'||branch.type==='draw'
 const fields=calc?labels:['مساحة عمل شخصية (اختيارية)']
 const offset=calc?0:SCRATCH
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
 <div className="keyboard" onMouseDown={e=>e.preventDefault()}><div className="flex items-center gap-2"><Keyboard size={20}/>{groups.map(([title],i)=><button key={i} className={i===group?'on':''} onClick={()=>tab(i)}>{title}</button>)}<button className="mr-auto" aria-label="تحريك المؤشر يميناً" onClick={()=>insert('right')}><ChevronRight size={17}/></button><button aria-label="تحريك المؤشر يساراً" onClick={()=>insert('left')}><ChevronLeft size={17}/></button><button aria-label="تراجع" onClick={()=>{const old=history.current.pop();if(old){const next=old.slice();if(!calc)next[SCRATCH]=w[SCRATCH];set(next)}}}><Undo2 size={18}/></button><button aria-label="حذف" onClick={()=>insert('del')}><Delete size={18}/></button></div>
 <div dir="ltr" className="keys">{[...groups[group][1].split(' '),...(group===1?[]:ops)].map(s=><button key={s} onClick={()=>insert(s)} aria-label={s}>{s==='/'?<span className="fraction">▫<br/>▫</span>:s==='^'?<MathView s="x²"/>:s==='²'?<sup>2</sup>:<MathView s={s}/>}</button>)}</div></div></div>
}

function Pick({value,options,label,onChange}:{value:string,options:string[],label:string,onChange:(v:string)=>void}){
 return <select className={'pick'+(value?' filled':'')} aria-label={label} value={value} onChange={e=>onChange(e.target.value)}>
  <option value="">— اختر —</option>
  {options.map((o,i)=><option key={i} value={String(i)}>{o.replace(/[|$`]/g,'').replace(/\\text\{([^}]*)\}/g,'$1').replace(/\\,/g,' ')}</option>)}
 </select>
}

function BranchInput({branch,w,set}:{branch:Branch,w:string[],set:(v:string[])=>void}){
 const k=branch.key
 const put=(i:number,v:string)=>{const next=w.slice();next[i]=v;set(next)}
 if(k.type==='mcq')return <>{branch.options!.map((o,i)=><button className={'option '+(w[0]===abc[i]?'selected':'')} key={i} onClick={()=>set([abc[i],...(w.slice(1))])}><b>{abc[i]}</b><Text s={o}/>{w[0]===abc[i]&&<Check className="mr-auto" size={18}/>}</button>)}</>
 if(k.type==='tf')return <div className="tf-row">{[['T','صح'],['F','خطأ']].map(([v,t])=><button className={'option '+(w[0]===v?'selected':'')} key={v} onClick={()=>set([v,...(w.slice(1))])}><b>{OPT_LETTERS[v==='T'?0:1]}</b>{t}{w[0]===v&&<Check className="mr-auto" size={18}/>}</button>)}</div>
 if(k.type==='blanks')return <div className="pick-line">{branch.segments!.map((seg,i)=><Fragment key={i}><Text s={seg}/>{i<branch.blanks!.length&&<Pick label={`الفراغ رقم ${i+1}`} options={branch.blanks![i]} value={w[i]||''} onChange={v=>put(i,v)}/>}</Fragment>)}</div>
 if(k.type==='select')return <ul className="pick-list">{branch.items!.map((it,i)=>{const opts=it.options??branch.options!;return <li key={i} className="pick-row"><span><b>{OPT_LETTERS[i]}</b> <Text s={it.label}/></span><Pick label={`البند ${i+1}`} options={opts} value={w[i]||''} onChange={v=>put(i,v)}/></li>})}</ul>
 if(k.type==='draw'){
  const d=branch.draw!,dir=w[5]||'',len=Number(w[6]||0)
  return <div><div className="diagram fig7"><DrawBoard d={d} dir={dir==='pos'||dir==='neg'?dir:null} len={len}/></div>
   <p className="pick-note">القوى مرسومة في صفوف منفصلة للوضوح فقط، ونقطة التأثير <bdi dir="ltr">O</bdi> مشتركة بينها. كل مربع في الشبكة يساوي <bdi dir="ltr">1 cm</bdi>.</p>
   <div className="draw-controls"><div><div className="draw-label">جهة السهم</div><div className="tf-row">{([['pos',d.posLabel],['neg',d.negLabel]] as const).map(([v,t])=><button className={'option '+(dir===v?'selected':'')} key={v} onClick={()=>put(5,v)}><b>{OPT_LETTERS[v==='pos'?0:1]}</b>{t}{dir===v&&<Check className="mr-auto" size={18}/>}</button>)}</div></div>
   <div><div className="draw-label">طول السهم</div><div className="len-step" dir="ltr"><button aria-label="إنقاص الطول" onClick={()=>put(6,String(Math.max(0,len-1)))}>−</button><span>{len} cm</span><button aria-label="زيادة الطول" onClick={()=>put(6,String(Math.min(d.maxCm,len+1)))}>+</button></div></div></div>
  </div>
 }
 return null
}

export function answered(x:Attempt,q:number,b:number){return isAnswered(exam[q].items[b],x.work[q+'-'+b]||[])}

export default function Workspace({x,save,onReview}:{x:Attempt,save:(a:Attempt)=>void,onReview:()=>void}){
 const {q,b}=x,Q=exam[q],branch=Q.items[b],id=q+'-'+b,w=x.work[id]||[]
 const set=(v:string[])=>save({...x,work:{...x.work,[id]:v}})
 const go=(n:number)=>{save({...x,q:Math.floor(n/3),b:n%3});window.scrollTo(0,0)}
 const index=q*3+b,counts=exam.map((e,i)=>e.items.filter((_,j)=>answered(x,i,j)).length)
 const done=counts.reduce((a,n)=>a+n,0)
 const navigation=<div className="flex justify-between mt-auto pt-5"><button disabled={!index} onClick={()=>go(index-1)}><ChevronRight size={17}/>السابق</button>{index<44?<button className="next" onClick={()=>go(index+1)}>التالي<ChevronLeft size={17}/></button>:<button className="primary" onClick={onReview}>مراجعة الإجابات</button>}</div>
 return <main className="exam wrap"><div className="toolbar"><strong>{x.name}</strong><span>تمت الإجابة عن {done} من 45</span><button className="primary" onClick={onReview}>مراجعة الإجابات <Send size={17}/></button></div>
 <nav>{counts.map((n,i)=><button key={i} className={`${i===q?'current':''} ${n===3?'done':n?'some':''}`} onClick={()=>go(i*3)} aria-label={`السؤال ${i+1}، ${n} من 3`}>{i+1}{n===3&&<Check size={14}/>}</button>)}</nav>
 <div className="workgrid"><div className="card question"><h2>السؤال {q+1} <span className="chip">{total(q)} درجات</span></h2>{Q.intro&&<p><Text s={Q.intro}/></p>}<Diagram i={q}/><div className="branches">{letters.map((l,j)=><button key={j} className={`${b===j?'current':''} ${answered(x,q,j)?'done':''}`} onClick={()=>save({...x,b:j})}>{l} <small>{Q.items[j].marks} د</small>{answered(x,q,j)&&<Check size={14}/>}</button>)}</div><p><Text s={branch.text}/></p><BranchInput branch={branch} w={w} set={set}/>
 <div className="desktopNav">{navigation}</div></div>
 <Panel key={id+branch.type} branch={branch} w={w} set={set} letter={letters[b]}/></div><div className="mobileNav">{navigation}</div></main>
}
