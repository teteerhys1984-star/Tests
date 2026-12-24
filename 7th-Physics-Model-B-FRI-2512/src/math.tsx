import katex from 'katex'
import 'katex/dist/katex.min.css'
import type {Branch} from './exam'
export const labels=['القانون أو العلاقة الفيزيائية','التعويض بالقيم','خطوات الحساب','النتيجة النهائية','وحدة القياس']
export const abc='ABCD'
export const nums=(s:string)=>s.replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[٫,]/g,'.')
function paired(s:string,prefix:string,open:string,close:string):string{
 const i=s.indexOf(prefix+'(');if(i<0)return s
 let n=1,j=i+prefix.length+1;const a=j
 while(j<s.length&&n){if(s[j]==='(')n++;if(s[j]===')')n--;j++}
 if(n)return s
 return s.slice(0,i)+open+paired(s.slice(a,j-1),prefix,open,close)+close+paired(s.slice(j),prefix,open,close)
}
function tex(x:string):string{
 const s=nums(x).replace(/[\\${}#%&~]/g,'').replace(/(cm|N|m|C|kg|s)/g,'\\mathrm{$1}').replace(/→([A-Z][A-Z])/g,'\\overrightarrow{$1}').replace(/([FWR])⃗/g,'\\vec{$1}').replace(/([₁₂₃])/g,c=>'_'+ '₀₁₂₃'.indexOf(c)).replace(/sqrt/g,'√').replace(/\*/g,'×').replace(/²/g,'^{2}').replace(/³/g,'^{3}').replace(/↔/g,'\\leftrightarrow ').replace(/×/g,'\\times ').replace(/÷/g,'\\div ').replace(/−/g,'-').replace(/·/g,'\\cdot ').replace(/μ/g,'\\mu ').replace(/′/g,"'").replace(/\^(-?\d+)/g,'^{$1}').replace(/\s+(?=\\(?:mathrm|mu))/g,'\\,')
 const r=paired(paired(s,'√','\\sqrt{','}'),'^','^{','}')
 let n=0;for(let i=0;i<r.length;i++){if('({'.includes(r[i]))n++;if(')}'.includes(r[i]))n--;if(!n&&r[i]==='=')return texSplit(r,'=')}
 return frac(r)
}
function texSplit(s:string,op:string){return s.split(op).map(frac).join(op)}
function frac(s:string):string{
 let n=0;for(let i=0;i<s.length;i++){if('({'.includes(s[i]))n++;if(')}'.includes(s[i]))n--;if(!n&&s[i]==='/'&&i&&i<s.length-1&&!s.includes('mathrm')&&!/[+\-]/.test(s.slice(i+1).replace(/\(.*\)/g,''))&&!s.slice(i+1).includes('\\times')){const left=s.slice(0,i);if(!/[+\-]/.test(left.replace(/\(.*\)|\{.*\}/g,'')))return `\\frac{${left}}{${s.slice(i+1)}}`}}
 return s.replace(/√/g,'\\surd ').replace(/\\sqrt\{([^{}]*\/[^{}]*)\}/g,(_,v)=>'\\sqrt{'+frac(v)+'}')
}
export function MathView({s}:{s:string}){if(!s)return null
 let html='';try{html=katex.renderToString(tex(s),{output:'html',strict:'ignore'})}catch{return <bdi dir="ltr">{s.replace(/[\\$]/g,'')}</bdi>}
 return <bdi className="formula" dir="ltr" aria-label={s} dangerouslySetInnerHTML={{__html:html}}/>
}
export function Text({s}:{s:string}){return <>{s.split('`').map((v,i)=>i%2?<MathView key={i} s={v}/>:v)}</>}
const norm=(s:string)=>nums(s).replace(/K/g,'k').replace(/[|]/g,'').replace(/\s|⃗|_/g,'').replace(/−/g,'-').replace(/[×·]/g,'*').replace(/÷/g,'/').replace(/²/g,'^2').replace(/³/g,'^3').replace(/[₁₂₃]/g,c=>String('₀₁₂₃'.indexOf(c))).replace(/sqrt/g,'√').replace(/(\d)[Ee]([+-]?\d+)/g,'$1*10^($2)')
function calc(s:string,vars:Record<string,number>={}){
 const tokens=norm(s).match(/\d*\.?\d+|[a-zA-Z][123]?|./g)||[];let i=0
 function expr(min=0):number{
 const t=tokens[i++];let a=NaN
 if(t==='('){a=expr();if(tokens[i++]!==')')return NaN}
 else if(t==='√')a=Math.sqrt(expr(4));else if(t==='-'||t==='+')a=(t==='-'?-1:1)*expr(3);else a=vars[t]??Number(t)
 while(i<tokens.length){const op=tokens[i],implicit=/^[a-zA-Z(√]/.test(op),prec=op==='^'?3:implicit||op==='*'||op==='/'?2:op==='+'||op==='-'?1:-1
 if(prec<min)break;if(!implicit)i++;const b=expr(prec+(op==='^'?0:1));a=op==='^'?a**b:op==='+'?a+b:op==='-'?a-b:op==='/'?a/b:a*b}
 return a}
 const n=expr();return i===tokens.length&&Number.isFinite(n)?n:NaN
}
const equal=(a:number,b:number)=>Number.isFinite(a)&&Math.abs(a-b)<=Math.max(Math.abs(b)*1e-8,1e-23)
function relation(given:string,model:string){
 const g=norm(given),m=norm(model);if(!g)return false;if(g===m)return true
 if(!g.includes('=')&&m.includes('^2=')&&g.startsWith('√'))return relation(m.split('^')[0]+'='+g,m)
 const [l,r]=m.split('=');const [u,v]=g.includes('=')?g.split('='):[l,g];if(!v||g.split('=').length>2||!/[A-Za-z]/.test(u+v))return false
 const names=(m.match(/[a-zA-Z][123]?/g)||[]);const target=names[0]!;if(!names.every(x=>(u+v).includes(x)))return false
 return [1,2,3,4].every(h=>{const vars:Record<string,number>={};names.forEach((x,i)=>vars[x]=h*(1+i)+3+i*i+h*h/(i+2));vars[target]=1;const n=calc(r,vars)/calc(l,vars);vars[target]=l.includes('^2')?Math.sqrt(n):n
 if(!equal(calc(u,vars),calc(v,vars)))return false;vars[target]+=1.234;return !equal(calc(u,vars),calc(v,vars))})
}
/** أوزان مراحل الحل: مجموعها يساوي درجة الفرع في الحالتين (فرع من درجتين أو ثلاث) */
export function weights(b:Branch){
 if(b.options)return [b.marks]
 const unit=b.steps[4]!==undefined&&b.steps[4]!==''
 if(b.marks<=2)return unit?[.5,.25,.25,.75,.25]:[.5,.25,.25,1,0]
 return unit?[.5,.75,.5,1,.25]:[.5,.75,.5,1.25,0]
}
/** قوانين مكافئة مقبولة لكل قانون نموذجي (تُقبل جبرياً حتى لو كتبها الطالب بصيغة أخرى) */
export const ALTERNATIVES:Record<string,string[]>={
 'v=d/t':['d=v×t','t=d/v'],
 'd=v×t':['v=d/t','t=d/v'],
 't=d/v':['v=d/t','d=v×t'],
 'v₂=v₁/3.6':['v₁=3.6×v₂'],
 'W=m×g':['m=W/g','g=W/m'],
 'm=W/g':['W=m×g','g=W/m'],
 'L=F/S':['F=L×S','S=F/L'],
 'F=L×S':['L=F/S','S=F/L'],
 'L=W/S':['W=L×S','S=W/L'],
 'R=F₁+F₂':['F=F₁+F₂'],
 'R=F₁+F₂+F₃':['F=F₁+F₂+F₃'],
 'F=F₁+F₂+F₃':['R=F₁+F₂+F₃'],
 'F₃=R−F₁−F₂':['F₃=F−F₁−F₂'],
 'F₃=F₁+F₂':['F₁+F₂=F₃'],
 'R=F₃−F₁−F₂':['F₃−F₁−F₂=R'],
 'R=F₁+F₂−F₃':['F₁+F₂−F₃=R'],
 'R=F₁−F₂':['F=F₁−F₂','F₁−F₂=R','F₂=F₁−R'],
 'F₂=F₁−R':['R=F₁−F₂','F₁−R=F₂']}
export function grade(b:Branch,w:string[]=[]){
 if(b.options)return [w[0]===abc[b.key!]?b.marks:0]
 const [law,sub,steps,result,unit]=b.steps;const target=Number(result)
 const correct=(s:string)=>equal(calc(s),target)
 function numeric(x:string,model:string,work=false){if(!x)return false
 const parts=norm(x).split('=');const lhs=parts.length>1&&/^[a-zA-Z][123]?(?:\^2)?$/.test(parts[0])?parts.shift():''
 const v=parts.join('=');if(v===norm(model)&&!lhs?.endsWith('^2'))return true
 if(!work)return !lhs?.endsWith('^2')&&parts.every(correct)
 const root=norm(model).startsWith('√(')
 if(root&&(lhs?.endsWith('^2')||!lhs)&&parts.every(p=>equal(calc(p),calc(norm(model).slice(1)))))return true
 if(lhs?.endsWith('^2'))return false
 return /[+*/^√]|\d-/.test(v)&&parts.every(correct)
 }
 const alternatives=ALTERNATIVES
 const checks=[[law,...alternatives[law]||[]].some(m=>relation(w[0]||'',m)),numeric(w[1],sub,true),numeric(w[2],steps,true),numeric(w[3],result),!!w.slice(0,4).some(Boolean)&&w[4]?.trim()===unit]
 return weights(b).map((m,i)=>checks[i]?m:0)
}
export const sum=(xs:number[])=>xs.reduce((s,x)=>s+x,0)
