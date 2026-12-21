'use client';
import {useState,useEffect,useRef} from 'react';
import {BookOpen,GraduationCap,UserRound,Volume2,VolumeX,ArrowLeft,ArrowRight,ClipboardList,Award,Info,Phone,Delete,Sigma,Check,LockKeyhole} from 'lucide-react';
import {Attempt,groups,letters,paper,titles,totals,sum} from './paper';
import {Answer,Diagram,T,MathText} from './notation';
import Review from './review';
const blank=()=>paper.map(p=>p.labels.map(()=>''));
const complete=(row:string[])=>row.every(v=>v.trim());
const storage='math8-v1';
function sound(end=false){try{const c=new AudioContext();(end?[523,659,784]:[523,784]).forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;o.connect(g);g.connect(c.destination);const at=c.currentTime+i*.13;g.gain.setValueAtTime(.08,at);g.gain.exponentialRampToValueAtTime(.0001,at+.32);o.start(at);o.stop(at+.33);if(f===784)o.onended=()=>c.close()})}catch{}}
export default function Home(){
 const [name,N]=useState(''),[mode,M]=useState('home'),[muted,U]=useState(false),[a,A]=useState(blank),[i,I]=useState(0),[pass,P]=useState(''),[error,E]=useState(''),[busy,B]=useState(false),[key,K]=useState<string[][]>([]),[result,R]=useState<Attempt>(),[list,L]=useState<Attempt[]>([]);
 useEffect(()=>{try{const data=localStorage.getItem(storage);U(localStorage.sound==='off');if(data){const v=JSON.parse(data);N(v.name);A(v.a);I(v.i);M('exam')}}catch{}},[]);
 useEffect(()=>{if(mode==='exam')localStorage.setItem(storage,JSON.stringify({name,a,i}))},[mode,name,a,i]);
 const p=paper[i];const teacher=mode==='teacher'||mode==='login';
 function jump(j:number){I(j);window.scrollTo(0,0)}
 function home(){P('');K([]);L([]);R(undefined);E('');M(localStorage.getItem(storage)?'exam':'home');window.scrollTo(0,0)}
 async function request(admin:boolean,edit?:Attempt){B(true);E('');try{const res=await fetch('/api/exam',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(admin?{password:pass,id:edit?.id,scores:edit?.scores}:{name,answers:a})});if(!res.ok)throw Error(res.status===403?'كلمة المرور غير صحيحة':'تعذر الحفظ، حاول مجدداً');const data=await res.json();K(data.key);if(admin){M('teacher');L(data.list);R(edit)}else{M('results');R(data.result);localStorage.removeItem(storage);A(blank());I(0);N('')}window.scrollTo(0,0)}catch(e){E(e instanceof Error&&e.message.includes(' ' )&&/[ا-ي]/.test(e.message)?e.message:'تحقق من الاتصال وأعد المحاولة')}finally{B(false)}}
 return <><header><div className="bar"><div className="brand"><span><BookOpen size={27}/></span>الرياضيات <i/> <small>الصف الثامن</small></div><div className="tools"><button disabled={busy} className="teacher" onClick={()=>{if(teacher)home();else{E('');M('login');window.scrollTo(0,0)}}}>{teacher?<ArrowRight/>:<GraduationCap/>}{teacher?'العودة':'منطقة المعلم'}</button><button className="volume" aria-label={muted?'تشغيل الصوت':'كتم الصوت'} onClick={()=>{U(!muted);localStorage.sound=muted?'on':'off';if(muted)sound()}}>{muted?<VolumeX/>:<Volume2/>}</button></div></div></header>
 {error&&<div role="alert">{error}</div>}
 {(mode==='home'||mode==='login')?<main className="landing"><section className="welcome"><form onSubmit={e=>{e.preventDefault();if(teacher)return void request(true);if(!name.trim())return E('يرجى إدخال اسم الطالب');E('');N(name.trim());M('exam');if(!muted)sound()}}>
 <div className="eyebrow"><span/>{teacher?'دخول خاص':'الصف الثامن'}</div>
 <h1>{teacher?'منطقة المعلم':'اختبار الرياضيات'}</h1>
 {!teacher&&<div className="stats"><span><ClipboardList/>3 أسئلة رئيسية</span><i/><span><Award/>100 درجة</span></div>}
 <div className="line"/><label htmlFor="entry">{teacher?'كلمة المرور':'اسم الطالب'}</label><div className="entry">{teacher?<LockKeyhole/>:<UserRound/>}<input id="entry" autoComplete="off" required maxLength={90} type={teacher?'password':'text'} value={teacher?pass:name} onChange={e=>(teacher?P:N)(e.target.value)} placeholder={teacher?'أدخل كلمة المرور':'أدخل اسمك الكامل'}/></div>
 <button disabled={busy} className="primary start">{teacher?'تسجيل الدخول':'ابدأ الاختبار'}<ArrowLeft/></button>
 {!teacher&&<div className="notice"><Info/>جميع الأسئلة والفروع إلزامية</div>}
 </form><div className="art" role="img" aria-label="كتب وآلة حاسبة وأدوات هندسية"/></section></main>:
 mode==='exam'?<main className="container"><fieldset disabled={busy}><section className="panel"><div className="between"><strong>{name}</strong><small>تمت الإجابة عن {a.filter(complete).length} من 30 فرعاً</small></div><div className="tabs">{titles.map((t,m)=><button key={t} className={p.main===m?'active':''} onClick={()=>jump(m*10)}>{t}<small>{a.slice(10*m,10*m+10).filter(complete).length} من 10 · {totals[m]} درجة</small></button>)}</div><nav>{a.map((row,j)=>Math.floor(j/10)===p.main&&<button key={j} onClick={()=>jump(j)} className={`${complete(row)?'done':row.some(Boolean)?'partial':''} ${j===i?'here':''}`} aria-label={'الفرع '+(j%10+1)}>{j%10+1}{complete(row)&&<Check size={13}/>}</button>)}</nav></section>
 <section className="panel"><div className="between"><h2>{titles[p.main]} · الفرع {i%10+1}</h2><strong className="tag">{p.total} درجة</strong></div>
 <Prompt i={i}/><Editor key={i} i={i} row={a[i]} change={(k,v)=>A(old=>old.map((r,j)=>j===i?r.map((s,l)=>l===k?v:s):r))}/>
 <div className="between actions">{i>0?<button onClick={()=>jump(i-1)}><ArrowRight/>السابق</button>:<span/>}{i<29?<button className="primary" onClick={()=>jump(i+1)}>التالي<ArrowLeft/></button>:<button className="primary" disabled={!a.every(complete)} onClick={()=>{if(!muted)sound(true);request(false)}}>تسليم الاختبار</button>}</div>
 {i===29&&!a.every(complete)&&<button onClick={()=>jump(a.findIndex(r=>!complete(r)))}>أكمل الفروع الإلزامية المتبقية ({a.filter(r=>!complete(r)).length})<ArrowLeft/></button>}</section><div className="notice">تُحفظ إجاباتك تلقائياً على هذا الجهاز</div></fieldset></main>:
 <Review teacher={teacher} result={result} list={list} solution={key} select={R} home={home} save={x=>request(true,x)}/>}
 <footer>المهندس سومر شاهين<i/><a href="tel:0930215022"><Phone size={17}/> <bdi>0930215022</bdi></a><a className="whats" href="https://wa.me/963930215022" target="_blank" rel="noreferrer" aria-label="واتساب"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.66 15L2 22l5.14-1.34A10 10 0 1 0 12 2Z" fill="none" stroke="currentColor" strokeWidth="1.8"/><path d="M8.6 6.5c-.5 0-2 1-2 2.9s2 4.3 3.3 5.4 3.6 2.4 5.4 2.2 2.5-1.4 2.5-2.5c0-.3-2.4-1.6-2.8-1.6s-1.1 1.5-1.6 1.5c-.7 0-3.5-2.1-3.7-3.1-.2-.5 1.1-1.1 1-1.8L9.6 6.8c-.1-.3-.5-.3-1-.3"/></svg></a></footer></>
}
export function Prompt({i}:{i:number}){const p=paper[i];return <div className="prompt">{p.g>=6&&<Diagram g={p.g}/>}<div><T s={groups[p.g]}/><h3><T s={p.text}/></h3></div></div>}
function Editor({i,row,change}:{i:number;row:string[];change:(k:number,v:string)=>void}){
 const p=paper[i],inputs=useRef<(HTMLTextAreaElement|null)[]>([]),[k,set]=useState(0);
 if(p.options)return <div className="options">{p.options.map((o,j)=><button className={letters[j]===row[0]?'picked':''} key={o} onClick={()=>change(0,letters[j])}><strong>{letters[j]}</strong><T s={o}/></button>)}</div>;
 function insert(key:string){const t=inputs.current[k]!;let start=t.selectionStart,end=t.selectionEnd,v=key,offset=v.length;if(key==='⌫'){if(start===end)start=Math.max(start-1,0);v='';offset=0}if(key==='√'||key==='^'){v=key+'('+t.value.slice(start,end)+')';offset=2}const value=t.value.slice(0,start)+v+t.value.slice(end);if(value.length>400)return;change(k,value);t.focus({preventScroll:true});requestAnimationFrame(()=>t.setSelectionRange(start+offset,start+offset))}
 return <div className="workspace"><div className="fields">{p.labels.map((l,j)=><label key={j} className={j===k?'selected':''}><strong><T s={l}/><small>{p.marks[j]} درجة</small></strong><div><textarea ref={t=>{inputs.current[j]=t}} aria-label={l.replaceAll('~','')} onFocus={()=>set(j)} value={row[j]} maxLength={400} dir="auto" placeholder="اكتب هنا" onChange={e=>change(j,e.target.value.replace(/[$\\{}]/g,'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)))}/><div className="preview" dir="auto"><Answer s={row[j]||'—'}/></div></div></label>)}</div>
 <aside><b><Sigma/>لوحة الكتابة الرياضية</b>{[i>=18?'A B C M N I J K E F G ∠ ∥ ⊥ ∈ cm':'x A C ² ³ ± % cm','+ - × ÷ / ( ) = < > ≤ ≥ √ ^ : .','0 1 2 3 4 5 6 7 8 9 ⌫'].map((line,j)=><div className="keys" dir="ltr" key={j}>{line.split(' ').map(v=><button key={v} aria-label={v} onMouseDown={e=>e.preventDefault()} onClick={()=>insert(v)}>{v==='⌫'?<Delete/>:<MathText s={v==='^'?'x^n':v==='/'?'1/2':v==='²'?'x^2':v==='³'?'x^3':v}/>}</button>)}</div>)}</aside></div>
}
