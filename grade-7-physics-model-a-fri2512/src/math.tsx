import katex from 'katex'
import 'katex/dist/katex.min.css'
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
 const s=nums(x).replace(/[\\${}#%&~]/g,'').replace(/(cm|N|m|C)/g,'\\mathrm{$1}').replace(/→([A-Z][A-Z])/g,'\\overrightarrow{$1}').replace(/([FWR])⃗/g,'\\vec{$1}').replace(/([₁₂₃])/g,c=>'_'+ '₀₁₂₃'.indexOf(c)).replace(/sqrt/g,'√').replace(/\*/g,'×').replace(/²/g,'^{2}').replace(/³/g,'^{3}').replace(/↔/g,'\\leftrightarrow ').replace(/×/g,'\\times ').replace(/÷/g,'\\div ').replace(/−/g,'-').replace(/·/g,'\\cdot ').replace(/μ/g,'\\mu ').replace(/′/g,"'").replace(/\^(-?\d+)/g,'^{$1}').replace(/\s+(?=\\(?:mathrm|mu))/g,'\\,')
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
 return <bdi className="formula" dir="ltr" aria-label={s} dangerouslySetInnerHTML={{__html:html}}/>}

/** عرض معادلات LaTeX المرافقة لبنك أسئلة الصف السابع ($...$). */
export function Latex({s}:{s:string}){
 try{const html=katex.renderToString(s,{output:'html',strict:'ignore',throwOnError:false});return <bdi className="formula" dir="ltr" dangerouslySetInnerHTML={{__html:html}}/>}
 catch{return <bdi dir="ltr">{s}</bdi>}
}
/** يعرض نصوص المصدر: معادلات $...$، وصيغ `...`، والتأكيد **...**. */
export function Text({s}:{s:string}){
 return <>{String(s ?? '').split(/(\$[^$]+\$)/g).map((seg,i)=>{
  if(seg.startsWith('$')&&seg.endsWith('$')&&seg.length>2)return <Latex key={i} s={seg.slice(1,-1)}/>
  return <span key={i}>{seg.split('**').map((part,j)=>j%2?<strong key={j}>{inline(part)}</strong>:<span key={j}>{inline(part)}</span>)}</span>
 })}</>
}
function inline(s:string){return s.split('`').map((v,i)=>i%2?<MathView key={i} s={v}/>:v)}
export const sum=(xs:number[])=>xs.reduce((s,x)=>s+x,0)
