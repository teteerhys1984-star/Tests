import {paper} from './paper';
import {parse} from 'mathjs';
export const key=[
['أ · ~1/6~','نوحّد المقامين: ~-4/6+5/6=1/6~.'],['ب · ~10^(-2)~','نجمع الأسين عند ضرب قوتين للأساس نفسه: ~3+(-5)=-2~.'],["أ · ~ABM'M~","ينقل الانسحاب ~[AM]~ إلى ~[BM']~ فيتوازى الضلعان ويتساويان، وكذلك ~[AB]~ و ~[MM']~."],['د · ~5√2~','~50=25×2~ فنخرج الجذر التربيعي للعدد ~25~.'],['ج · ~-x-2~','نغيّر إشارة كل حد: ~-(x+2)=-x-2~.'],['ب · يوازي الضلع الثالث','حسب مبرهنة المنتصفين، يوازي المستقيم الضلع الثالث ويبلغ طول القطعة بين المنتصفين نصف طول الضلع الثالث.'],
['~-2/3~','نضرب البسطين والمقامين فنحصل على ~-24/36~، ثم نقسم على ~12~. تقبل الكسور المكافئة.'],['~8/27~','نرفع البسط والمقام للقوة الثالثة: ~2^3=8~ و ~3^3=27~. يقبل أي كسر مكافئ.'],['الأطوال وقياسات الزوايا','الانسحاب ينقل الشكل إلى صورة مطابقة له. تقبل خاصيتان مختلفتان، مثل التوازي والتعامد أو الاستقامية أو المساحة، بأي ترتيب.'],['مركز ثقل المثلث','تلتقي المتوسطات في نقطة واحدة تقسم كل متوسط بنسبة ~2:1~ من جهة الرأس. يقبل مركز الثقل أو ملتقى المتوسطات.'],
['~1/12~','نوحّد المقامين إلى ~12~: ~10/12-9/12=1/12~.'],['~-2/3~','نضرب في المقلوب: ~-4/9×3/2=-12/18=-2/3~.'],['~10^(-1)~','نجمع أسّي البسط ثم نطرح أس المقام: ~5-2-4=-1~.'],['~1.8×10^4~','نضرب المعاملين ونجمع الأسين: ~18×10^3~. نحرك الفاصلة منزلة ونزيد الأس واحداً. القيمة ~18000~.'],['~27~','نعوض: ~5(-2)^2-3(-2)+1=20+6+1=27~.'],['~2√3~ ، ~3√3~ ، ~5√3~','نحلل ~12=4×3~ و ~27=9×3~. نخرج جذري المربعين الكاملين ثم نجمع المعاملين ~2+3=5~.'],['~-x^2+6x-1~','نوزع السالب: ~5x-x^2-1+x~، ثم نجمع الحدين المتشابهين. يقبل تبديل ترتيب الحدود.'],['~4~','نعوض في المختزل: ~-1+6-1=4~ أو في الأصل ~5-(1+1-1)=4~.'],
['متقابلتان بالرأس','يتقاطع المستقيمان ~(AE)~ و ~(BF)~ في ~M~ فتتساوى الزاويتان المتقابلتان بالرأس.'],['ضلع، زاوية، ضلع','~AM=ME~ و ~BM=MF~، و ~∠AMB=∠EMF~ بالتقابل بالرأس. الزاوية محصورة بين الضلعين في كل مثلث، فيثبت التطابق بحالة ض ز ض أو ~SAS~.'],
['~(IJ)∥(BC)~ ، ~IJ=5 cm~','بما أن ~I~ و ~J~ منتصفا ضلعين في المثلث فإن القطعة الواصلة بينهما توازي الضلع الثالث وطولها نصفه: ~IJ=10/2=5 cm~.'],['متوازي أضلاع','~IJ∥KC~ و ~IJ=KC=5 cm~ لأن ~K~ منتصف القاعدة. يكفي توازي وتساوي ضلعين متقابلين. أو نثبت أيضاً ~IK∥JC~ بمبرهنة المنتصفين.'],['~K~','المستقيم المار بمنتصف ~[AC]~ والموازي للضلع ~[AB]~ يمر بمنتصف ~[BC]~، أي ~K~.'],
['~AM/AB=AN/AC=MN/BC~','بسبب التوازي نطبق مبرهنة طاليس ونقارن أضلاع المثلثين المتناظرة. يقبل عكس النسب الثلاث معاً وتبديل ترتيبها.'],['~AC=9 cm~','~2/6=3/AC~ ومنه ~AC=3×6/2=9 cm~.'],['~MN=3 cm~','~MN/9=2/6~ ومنه ~MN=9×2/6=3 cm~.'],['~NC=6 cm~','~N~ بين ~A~ و ~C~، فنطرح ~NC=AC-AN=9-3=6 cm~.'],['متوسط','يصل الرأس ~A~ بمنتصف الضلع المقابل.'],['~G~ مركز الثقل','~AM~ متوسط و ~G∈[AM]~. لدينا ~AG=4 cm~ و ~GM=2 cm~، إذن ~AG=2GM~ أو ~AG/AM=2/3~. تقسم النقطة المتوسط بنسبة الثلثين بدءاً من الرأس، فهي مركز الثقل.'],['محور القطعة ~[BC]~ ، ~NB=NC~','المستقيم عمودي على القطعة في منتصفها، أي هو المنصف العمودي لها. كل نقطة عليه متساوية البعد عن طرفيها.']];
const clean=(s:string)=>s.toLowerCase().replace(/(\d)[,٫](?=\d)/g,'$1.').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[ً-ْـ\s،,؛]/g,'').replace(/([0-9]),(?=[0-9])/g,'$1.').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3').replace(/سم|cm/g,'').replace(/\/\//g,'∥');
function calc(s:string,target:number,poly=false){
 if(!s||s.length>85||!/^[-0-9.*+/()x√^]+$/.test(s)||(!poly&&s.includes('x'))||s.includes('**'))return false;
 try{const n=parse(s.replace(/√(\d+|\()/g,(_,a)=>a==='('? 'sqrt(':`sqrt(${a})`));let valid=true;n.traverse(t=>{if(!['OperatorNode','SymbolNode','ConstantNode','ParenthesisNode','FunctionNode'].includes(t.type)||(t.type==='SymbolNode'&&!['sqrt','x'].includes((t as unknown as {name:string}).name)))valid=false});if(!valid)return false;const c=n.compile();return [0,1,-2,3.7,0.18,8.2].every(x=>{const v=c.evaluate({x});return typeof v==='number'&&Math.abs(v-(poly?-x*x+6*x-1:target))<1e-9})}catch{return false}
}
const properties=[/طول|اطوال|مساف|ابعاد/,/زاوي|زوايا/,/توازي|تواز/,/تعامد/,/استقام/,/مساح/,/محيط/,/ترتيب/,/منتصف/];
export function grade(raw:string[][]){return paper.map((p,i)=>{
 const a=raw[i].map(clean);const used=new Set<number>();let inverse=false;
 return p.marks.map((m,j)=>{const s=a[j];if(!s||/ليس|غير|لايساوي|≠/.test(s))return 0;
 const parts=s.split('=');const r=parts.at(-1)!;const val=(v:number)=>calc(r,v);const has=(re:RegExp)=>re.test(s); const ok=()=>{
 if(i<6)return s==='أبأدجب'[i].replace('أ','ا');
 switch(i){
 case 6:return val(-2/3);case 7:return val(8/27);
 case 8:{const k=properties.findIndex(t=>t.test(s));if(k<0||used.has(k))return false;used.add(k);return true}
 case 9:return has(/مركز(ال)?ثقل|ملتقيالمتوسطات|ملتقىالمتوسطات/);
 case 10:return j?val(1/12)&&/^\(?1\/12\)?$/.test(r):has(/10\/12-9\/12|\(10-9\)\/12|20\/24-18\/24/)||val(1/12)&&s.includes('-')&&!s.startsWith('5/6-3/4');
 case 11:return j?val(-2/3)&&/^[-(]*2\/-?3\)?$/.test(r):val(-2/3)&&has(/\*|12\/18/);
 case 12:return j?val(.1)&&/^10\^\(?-1\)?$/.test(r):val(-1)&&s.length>2||val(.1)&&s.includes('^')||s==='10^3/10^4';
 case 13:return j?val(18000)&&/^1\.80*\*10\^\(?4\)?$/.test(r):val(18000)&&s.includes('^')||s==='18';
 case 14:return val(27)&&(j>0||s.length>3);
 case 15:return val([2,3,5][j]*Math.sqrt(3))&&/^(?:[235]\*?√\(?3\)?|√\(?3\)?\*[235])$/.test(r);
 case 16:return calc(r,0,true)&&!r.includes('(')&&(j?r.split('x').length===3:r.split('x').length>=4);
 case 17:return val(4)&&(j>0||s.length>2);
 case 18:return has(/تقابل|متقابل/)&&has(/راس/);
 case 19:return j===0?Number(has(/am=me|me=am|am=em|am=5.*me=5/))+Number(has(/bm=mf|mf=bm|bm=fm|bm=7.*mf=7/)):j===1?has(/تقابل|متقابل|amb=∠?emf|emf=∠?amb|bma=∠?fme/):has(/ضزض|sas|ضلعزاويهضلع|ضلعين.*زاويه|ضلعان.*زاويه/);
 case 20:return j?val(5):has(/منتصف|منتصفين|واصل.*نصف/);
 case 21:return j?has(/تواز|∥|يوازي|متوازي/)&&has(/تساو|متساوي|=|نصف|∥.*∥|يوازي.*يوازي/):has(/متوازي(ال)?اضلاع/);
 case 22:return j?has(/منتصف|منتصفين|ينصف/):s==='k'||s==='النقطهk';
 case 23:{const pairs=['am/ab','an/ac','mn/bc']; const rev=pairs.map(t=>t.split('/').reverse().join('/'));if(!used.size)inverse=rev.includes(s);const k=(inverse?rev:pairs).indexOf(s);if(k<0||used.has(k))return false;used.add(k);return true}
 case 24:return j?val(9):val(9)&&s.length>2||has(/2\/6=3\/ac|3\/ac=2\/6|ac=18\/2|2ac=18|am\/ab=an\/ac/);
 case 25:return j?val(3):val(3)&&s.length>2||has(/2\/6=mn\/9|mn\/9=2\/6|6mn=18|am\/ab=mn\/bc/);
 case 26:return j?val(6):val(6)&&s.length>2||has(/ac-an/);
 case 27:return has(/متوسط/);
 case 28:return j===0?has(/متوسط|منتصف|ag=4.*gm=2/):j===1?has(/ag=2\*?(gm|mg)|ag\/gm=2|ag\/am=2\/3|4\/2=2|ثلثي|2:1|2\/3|ag=4=2/):has(/مركز(ال)?ثقل/);
 case 29:return j?has(/nb=nc|nc=nb|bn=cn|cn=bn|متساوي/):has(/محور|منصف(ال)?عمودي|عمود(ال)?منصف/);
 }return false};const v=ok();return typeof v==='number'?v:v?m:0})})}
