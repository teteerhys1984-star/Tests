import { ALL_SUBS, LESSONS, TOTAL_MARKS } from "../data/exam";
export function lessonTotals(summary?:{mains:{subs:{sub:{source:{lesson:number}};marks:number}[]}[]}){
 const result=Array.from({length:6},(_,i)=>({title:`Lesson ${i+1} · ${LESSONS[i+1].title}`,awarded:0,max:0}));
 const graded=summary?.mains.flatMap(m=>m.subs);
 ALL_SUBS.forEach((sub,i)=>{const target=result[sub.source.lesson-1];target.max+=1;target.awarded+=graded?.[i]?.marks??0});
 if(result.reduce((n,x)=>n+x.max,0)!==TOTAL_MARKS)throw new Error("Lesson marks mismatch");
 return result;
}
export function lessonOverlap(){return 0}
