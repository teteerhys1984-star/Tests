/**
 * فحص آلي لبنك الأسئلة ومحرّك التصحيح.
 * التشغيل:  npx esbuild scripts/verify.ts --bundle --platform=node --format=esm --loader:.css=empty --outfile=/tmp/verify.mjs && node /tmp/verify.mjs
 */
import {exam,TOTAL,BRANCHES,total,source} from '../src/exam'
import {grade,weights,abc,sum,ALTERNATIVES,labels} from '../src/math'

const fails:string[]=[],notes:string[]=[]
const ok=(cond:boolean,msg:string)=>{if(!cond)fails.push(msg)}

/* ── 1) البنية العامة ── */
ok(exam.length===15,`عدد الأسئلة ${exam.length} بدل 15`)
ok(BRANCHES===45,`عدد الفروع ${BRANCHES} بدل 45`)
ok(TOTAL===100,`مجموع العلامات ${TOTAL} بدل 100`)
let problems=0,theory=0,problemQuestions=0,theoryQuestions=0
exam.forEach((Q,i)=>{
  if(Q.items[0].options)theoryQuestions++;else problemQuestions++
  ok(Q.items.length===3,`السؤال ${i+1}: ${Q.items.length} فروع بدل 3`)
  ok(!!Q.intro&&Q.intro.length>8,`السؤال ${i+1}: مقدمة ناقصة`)
  ok(total(i)===Q.items.reduce((s,b)=>s+b.marks,0),`السؤال ${i+1}: total() غير متوافق`)
  Q.items.forEach((b,j)=>{
    const tag=`السؤال ${i+1} / الفرع ${j+1}`
    ok(!!b.text&&b.text.length>5,`${tag}: نص الفرع ناقص`)
    ok(!!b.why&&b.why.length>10,`${tag}: التفسير ناقص`)
    ok(/^\d/.test(b.page),`${tag}: مرجع الصفحة شاذ (${b.page})`)
    const w=weights(b)
    ok(Math.abs(sum(w)-b.marks)<1e-9,`${tag}: مجموع الأوزان ${sum(w)} لا يساوي ${b.marks}`)
    if(b.options){
      theory++
      ok(b.options.length===4,`${tag}: ${b.options.length} خيارات بدل 4`)
      ok(b.key!>=0&&b.key!<4,`${tag}: مفتاح الإجابة خارج المدى`)
      ok(new Set(b.options).size===4,`${tag}: خيارات مكررة`)
      ok(b.marks===2,`${tag}: درجة النظرية ${b.marks} بدل 2`)
      const right=grade(b,[abc[b.key!]])
      ok(sum(right)===b.marks,`${tag}: الاختيار الصحيح لا يأخذ العلامة الكاملة (${sum(right)})`)
      const wrong=[0,1,2,3].filter(k=>k!==b.key)
      wrong.forEach(k=>ok(sum(grade(b,[abc[k]]))===0,`${tag}: الاختيار الخاطئ ${abc[k]} أخذ علامة`))
      ok(sum(grade(b,[]))===0,`${tag}: الفرع الفارغ أخذ علامة`)
    }else{
      problems++
      ok(b.steps.length===5,`${tag}: ${b.steps.length} مراحل بدل 5`)
      ok(b.marks===2||b.marks===3,`${tag}: درجة الفرع ${b.marks}`)
      const model=[...b.steps]
      const full=grade(b,model)
      ok(sum(full)===b.marks,`${tag}: الإجابة النموذجية لا تأخذ العلامة الكاملة (${sum(full)}/${b.marks})`)
      ok(sum(grade(b,[]))===0,`${tag}: الفرع الفارغ أخذ علامة`)
      const alts=ALTERNATIVES[b.steps[0]]||[]
      alts.forEach(law=>{
        const g=grade(b,[law,b.steps[1],b.steps[2],b.steps[3],b.steps[4]])
        ok(sum(g)===b.marks,`${tag}: القانون المكافئ «${law}» لم يُقبل (${sum(g)}/${b.marks})`)
      })
      const onlyRes=grade(b,['','','',b.steps[3],''])
      ok(Math.abs(sum(onlyRes)-weights(b)[3])<1e-9,`${tag}: درجة النتيجة وحدها غير صحيحة`)
      const wrongUnit=grade(b,[...b.steps.slice(0,4),'؟'])
      ok(Math.abs(sum(wrongUnit)-(b.marks-weights(b)[4]))<1e-9,`${tag}: احتساب الوحدة الخاطئة غير صحيح`)
      notes.push(`${tag}: ${source(b)} • ${b.marks} درجات`)
    }
  })
})
ok(problemQuestions===10,`عدد أسئلة المسائل ${problemQuestions} بدل 10`)
ok(theoryQuestions===5,`عدد الأسئلة النظرية ${theoryQuestions} بدل 5`)
ok(problems===30,`عدد فروع المسائل ${problems} بدل 30`)
ok(theory===15,`عدد فروع النظرية ${theory} بدل 15`)

/* ── 2) توزيع العلامات على الدروس ── */
const byLesson:Record<string,number>={}
exam.forEach(Q=>Q.items.forEach(b=>{const k=source(b).split(' • ')[0];byLesson[k]=(byLesson[k]||0)+b.marks}))
Object.entries(byLesson).forEach(([k,v])=>ok(v>=30&&v<=35,`توزيع غير متوازن: ${k} = ${v}`))

/* ── 3) لا قانون بلا بدائل مسجّلة (تنبيه لا خطأ) ── */
const missing=new Set<string>()
exam.forEach(Q=>Q.items.forEach(b=>{if(!b.options&&!(b.steps[0] in ALTERNATIVES))missing.add(b.steps[0])}))

console.log('أسئلة:',exam.length,'| فروع:',BRANCHES,'| أسئلة مسائل:',problemQuestions,'| أسئلة نظرية:',theoryQuestions,'| فروع مسائل:',problems,'| فروع نظرية:',theory,'| مجموع العلامات:',TOTAL)
console.log('توزيع الدروس:',byLesson)
console.log('أوزان فرع 3 درجات:',weights({page:'1',text:'x',marks:3,steps:['a','b','c','d','N'],why:'y'}).join(' + '))
if(missing.size)console.log('قوانين بلا بدائل مسجّلة:',[...missing])
if(fails.length){console.log('\n❌ فشل',fails.length,'فحصاً:');fails.forEach(f=>console.log(' -',f));process.exit(1)}
console.log('\n✅ نجحت جميع الفحوص:',45+15+2,'فحصاً أساسياً + فحوص الإجابات النموذجية والمكافئة.')
