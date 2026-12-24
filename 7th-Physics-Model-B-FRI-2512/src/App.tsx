import {useEffect,useState} from 'react'
import {Atom,Volume2,VolumeX,GraduationCap,UserRound,ArrowLeft,Phone,Layers,ClipboardList,Award,CloudCheck,LockKeyhole,ArrowRight} from 'lucide-react'
import Workspace,{type Attempt} from './Workspace'
import {Report,Teacher} from './Report'
import {MathView} from './math'
import {TEACHER_PASSWORD,STORAGE_KEYS} from './config'
import {buildPayload,newAttemptId,retryPending,sendSubmission,type SendStatus} from './lib/submit'
import {buildReportText} from './lib/report'
import atom from './atom.jpg'
const key=STORAGE_KEYS.draft,archive=STORAGE_KEYS.attempts
function read<T,>(key:string,fallback:T):T{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
function Home({start}:{start:(name:string)=>void}){
 const [name,setName]=useState('')
 return <main className="home wrap"><div className="welcome">
 <div className="eyebrow"><span/>اختبار تفاعلي</div><h1>اختبار <em>الفيزياء</em></h1>
 <div className="facts"><div><ClipboardList/><strong>15</strong> سؤالاً</div><div><Layers/><strong>45</strong> فرعاً</div><div><Award/><strong>100</strong> درجة</div></div>
 <form className="entry" onSubmit={e=>{e.preventDefault();if(name.trim())start(name.trim())}}><label htmlFor="name">اسم الطالب</label><div className="namebox"><UserRound size={21}/><input id="name" value={name} onChange={e=>setName(e.target.value)} required pattern=".*\S.*" maxLength={65} placeholder="أدخل اسمك الكامل" autoComplete="name"/></div><button className="primary">ابدأ الاختبار <ArrowLeft size={22}/></button></form>
 <div className="saved"><CloudCheck size={18}/> يُحفظ تقدّمك تلقائياً على هذا الجهاز</div></div>
 <div className="art" aria-hidden="true"><img src={atom} alt=""/><span><MathView s="v=d/t"/></span><span><MathView s="W=m×g"/></span><span><MathView s="F=F₁+F₂"/></span><span><MathView s="F₂−F₁"/></span></div></main>
}
function Footer(){return <footer><div><span>المهندس سومر شاهين</span><i/><a href="tel:0930215022" dir="ltr"><Phone size={16}/>0930215022</a><a className="whatsapp" aria-label="واتساب" href="https://wa.me/963930215022" target="_blank" rel="noreferrer"><svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.669.15-.198.297-.767.966-.94 1.164-.173.198-.347.223-.644.074-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.496.099-.198.049-.372-.025-.521-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.197 0-.52.075-.792.372-.272.298-1.04 1.017-1.04 2.48 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.695.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 0C5.46 0 .1 5.36.1 11.95c0 2.106.55 4.16 1.596 5.97L0 24l6.23-1.634a11.93 11.93 0 0 0 5.82 1.48C18.64 23.846 24 18.486 24 11.9S18.64 0 12.05 0zm0 21.83a9.87 9.87 0 0 1-5.06-1.39l-.36-.213-3.7.97.99-3.6-.234-.37a9.92 9.92 0 1 1 8.364 4.603z"/></svg></a></div></footer>}
export default function App(){
 const [attempt,set]=useState<Attempt|null>(()=>read(key,null)),[attempts,store]=useState<Attempt[]>(()=>read(archive,[])),[result,finish]=useState(()=>read(STORAGE_KEYS.finished,false)),[teacher,access]=useState(0),[err,error]=useState(false),[muted,mute]=useState(()=>read(STORAGE_KEYS.mute,false)),[failed,warn]=useState(false),[sendStatus,setSendStatus]=useState<SendStatus>('idle')
 function write(k:string,v:unknown){try{localStorage.setItem(k,JSON.stringify(v))}catch{warn(true)}}
 function save(a:Attempt|null){set(a);write(key,a)}
 function audio(done=false){if(muted)return;try{const ctx=new AudioContext();(done?[523,659,784]:[440,660]).forEach((f,i,arr)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+i*.11;o.frequency.value=f;g.gain.setValueAtTime(.06,at);g.gain.exponentialRampToValueAtTime(.0001,at+.38);o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+.4);if(i===arr.length-1)o.onended=()=>ctx.close()})}catch{/* audio unavailable */}}
 /* هوية المحاولة ووقت البداية: تُضاف مرة واحدة حتى للمحاولات المحفوظة قبل هذه الإضافة */
 useEffect(()=>{if(attempt&&!attempt.meta?.attemptId)save({...attempt,meta:{...attempt.meta,attemptId:newAttemptId(),startAt:attempt.meta?.startAt??new Date().toISOString()}})},[attempt])
 /* إعادة إرسال أي حمولة معلّقة من جلسة سابقة (فشل الشبكة) بصمت عند فتح الاختبار */
 useEffect(()=>{void retryPending()},[])
 function submit(){if(!attempt)return;const submitAt=new Date().toISOString(),startAt=attempt.meta?.startAt??attempt.meta?.submitAt??submitAt;const frozen:Attempt={...attempt,meta:{attemptId:attempt.meta?.attemptId??newAttemptId(),startAt,submitAt,elapsedMs:Math.max(0,Date.parse(submitAt)-Date.parse(startAt)||0)}};const list=[frozen,...attempts];store(list);write(archive,list);save(frozen);write(STORAGE_KEYS.finished,true);finish(true);audio(true);scrollTo(0,0);setSendStatus('sending');void sendSubmission(buildPayload(frozen,buildReportText(frozen))).then(setSendStatus)}
 function resend(){if(!attempt)return;setSendStatus('sending');void sendSubmission(buildPayload(attempt,buildReportText(attempt))).then(setSendStatus)}
 const working=!!attempt&&!result
 return <div className="shell"><header><div className="wrap"><div className="brand"><Atom strokeWidth={1.75}/>الفيزياء<i/> <span>الصف السابع</span></div><div className="controls"><button aria-label={muted?'تشغيل الصوت':'كتم الصوت'} onClick={()=>{mute(!muted);write(STORAGE_KEYS.mute,!muted)}}>{muted?<VolumeX/>:<Volume2/>}</button><button onClick={()=>{access(teacher?0:1);error(false);scrollTo(0,0)}}>{teacher?<><ArrowRight/>{working?'العودة للاختبار':'رجوع'}</>:<><GraduationCap/>منطقة المعلم</>}</button></div></div></header>
 {failed&&<p role="alert">تعذر الحفظ على هذا الجهاز.</p>}
 {teacher===1?<main className="auth"><form className="card" onSubmit={e=>{e.preventDefault();if(new FormData(e.currentTarget).get('pass')===TEACHER_PASSWORD)access(2);else error(true)}}><LockKeyhole className="mx-auto" size={36}/><h2>منطقة المعلم</h2><label>كلمة المرور<input type="password" name="pass" autoFocus required/></label>{err&&<p role="alert">كلمة المرور غير صحيحة</p>}<button className="primary">دخول</button></form></main>:teacher===2?<Teacher attempts={attempts}/>:!attempt?<Home start={name=>{save({name,q:0,b:0,work:{},meta:{attemptId:newAttemptId(),startAt:new Date().toISOString()}});audio();scrollTo(0,0)}}/>:result?<Report x={attempt} sendStatus={sendStatus} onResend={resend} reset={()=>{save(null);finish(false);write(STORAGE_KEYS.finished,false);setSendStatus('idle');scrollTo(0,0)}}/>:<Workspace x={attempt} save={save} submit={submit}/>}
 <Footer/></div>
}
