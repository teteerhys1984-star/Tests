import { bank, qmarks } from "../src/server/bank";
import { gradeBranch, gradeAll } from "../src/server/grade";
import { SEP } from "../src/lib/types";
let fail = 0;
const ok = (c: boolean, m: string) => { if (!c) { fail++; console.log("FAIL", m); } };
const total = qmarks.reduce((a, b) => a + b, 0);
ok(total === 100, "total " + total);
ok(bank.length === 20 && bank.filter(q => q.sec === 0).length === 10 && bank.filter(q => q.sec === 1).length === 10, "counts");
console.log("geo", qmarks.slice(0,10).reduce((a,b)=>a+b,0), "alg", qmarks.slice(10).reduce((a,b)=>a+b,0), qmarks.join(","));
for (const q of bank) q.br.forEach((b, j) => {
  let ans = "";
  if (b.k === "choice" || b.k === "select") ans = String(b.idx);
  else if (b.k === "proof") ans = b.cr!.map(c => c.all.map(g => g[0]).join(" ")).join(" ") ;
  else if (b.k === "sci") ans = b.a![0].replace("*", "×");
  else if (b.k === "rad") ans = "5√(2)";
  else ans = b.a![0];
  ok(gradeBranch(b, ans) === b.w, `${q.id}.${j} model "${ans}" -> ${gradeBranch(b, ans)}/${b.w}`);
  ok(gradeBranch(b, "") === 0, `${q.id}.${j} empty`);
  if (b.k === "proof") { ok(b.w === b.cr!.length, "w"); ok(gradeBranch(b, "نص عشوائي لا علاقة له") === 0, `${q.id}.${j} random`); }
});
const g = (id: string, j: number, a: string) => gradeBranch(bank.find(q => q.id === id)!.br[j], a);
const eqs: [string,number,string,boolean][] = [
 ["g1",0,"AE = 4.5 cm",true],["g1",0,"9/2",true],["g1",0,"4.6",false],["g1",1,"9.3",true],["g1",1,"28/3",true],["g1",1,"9.33",true],["g1",1,"9",false],
 ["g4",2,"15/2",true],["g4",4,"50°",true],["g4",4,"٥٠",true],["g6",0,"x+9",true],["g6",0,"9 + x",true],["g6",0,"x",false],["g6",1,"3+y",true],
 ["g6",4,"x = 27/5",true],["g9",0,"11.25",true],["g9",0,"BC=45/4",true],["g10",0,"(6, 1)",true],["g10",0,"M'(6,1)",true],["g10",0,"(1,6)",false],["g10",1,"(−4,−5)",true],
 ["a1",0,"9/4",true],["a1",0,"2.25",true],["a1",0,"(3/2)^(2)",true],["a1",1,"1/4",true],["a1",1,"0.25",true],["a1",1,"-1/4",false],["a1",3,"5^(3)",true],
 ["a2",2,"−5/12",true],["a2",2,"-10/24",true],["a2",2,"5/12",false],["a3",1,"7+2x",true],["a3",1,"F=2x+7",true],["a3",1,"2x-7",false],["a3",3,"1-a+b",true],["a3",3,"b-a+1",true],["a3",3,"3-a+b",false],
 ["a4",1,"5√2",true],["a4",1,"5√(2)",true],["a4",1,"√50",false],["a4",1,"5×√(2)",true],["a4",1,"7.07",false],
 ["a5",1,"1",true],["a5",3,"3",true],["a6",0,"−a−b",true],["a6",0,"-(a+b)",true],["a6",1,"3-x",true],["a6",2,"y-x-2",true],["a6",4,"-5",true],
 ["a7",0,"4.7×10^(-4)",true],["a7",0,"4.7×10^-4",true],["a7",0,"47×10^(-5)",false],["a7",0,"0.00047",false],["a7",1,"6×10^(-3)",true],["a7",2,"0.001",true],
 ["a8",0,"3x^(2)+2x-4",true],["a8",0,"3x^2+2x-4",true],["a8",0,"2x^2+2x-4",false],["a8",2,"5x-4",true],["a8",3,"6",true],
 ["a10",0,"6×10^(7)",true],["a10",0,"60000000",false],["a10",1,"60,000,000",true],["a10",1,"60 000 000",true],["a10",3,"200",true],
 ["a9",1,"-63/50",true],["a9",1,"−1.26",true],["a9",0,"-3/7",true],
];
for (const [id,j,a,exp] of eqs) { const got = g(id,j,a) > 0; ok(got === exp, `${id}.${j} "${a}" expected ${exp} got ${got}`); }
// نماذج براهين بصياغات بديلة
const P = (id:string,j:number,t:string)=>g(id,j,t);
console.log("g2.0 alt:", P("g2",0,["AB = AD لأن أضلاع المعين متساوية"+SEP+"AO ضلع مشترك و DO = OB لأن قطري متوازي الأضلاع متناصفان"+SEP+"المثلثان ABO و ADO متطابقان وفق حالة الأضلاع الثلاثة"].join(SEP)));
console.log("g5.0 alt:", P("g5",0,"CA=CB (ABC متساوي الساقين)"+SEP+"CN ضلع مشترك"+SEP+"الزاويتان CNA و CNB قائمتان؛ المثلثان قائمان وفيهما وتران متساويان وضلع مشترك فهما متطابقان"));
console.log("g3.0 alt:", P("g3",0,"في المثلث ADE: M منتصف AD و (MF)//(DE)"+SEP+"المستقيم المار من منتصف ضلع موازياً لضلع ثانٍ"+SEP+"إذن F منتصف AE"));
console.log("g7.0 alt:", P("g7",0,"AB مشترك، BC = AD (ضلعان متقابلان في المستطيل)، الزاويتان ABC و BAD قائمتان فالمثلثان متطابقان (ضلع زاوية ضلع)"));
console.log("g8.3 alt:", P("g8",3,"(IK)∥(AC) و (KJ)∥(AB) حسب مبرهنة منتصفي ضلعين"+SEP+""+SEP+"إذن AIKJ متوازي أضلاع"));
const all = gradeAll(bank.map(q => q.br.map(() => "")));
ok(all.flat().every(x => x === 0), "empty all");
console.log(fail ? "FAILED " + fail : "ALL OK");
