// مفتاح الإجابة وسلّم التصحيح والتصحيح الآلي — يعمل في المتصفح (لا خادم).
import { items, Key } from "./exam";

/* ---------- a small safe evaluator (no eval) ---------- */
export function evaluate(source: string, x = 0): number {
  const s = source;
  if (!s || s.length > 200) return NaN;
  let i = 0;
  let depth = 0;
  const expr = (): number => {
    let v = term();
    while (s[i] === "+" || s[i] === "-") v = s[i++] === "+" ? v + term() : v - term();
    return v;
  };
  const term = (): number => {
    let v = unary();
    for (;;) {
      if (s[i] === "*") (i++, (v *= unary()));
      else if (s[i] === "/") (i++, (v /= unary()));
      else if (i < s.length && (/[(√x]/.test(s[i]) || (s[i - 1] === ")" && /\d/.test(s[i])))) v *= power();
      else return v;
    }
  };
  const unary = (): number => {
    if (++depth > 60) return NaN;
    const v = s[i] === "-" ? (i++, -unary()) : s[i] === "+" ? (i++, unary()) : power();
    depth--;
    return v;
  };
  const power = (): number => {
    const v = primary();
    return s[i] === "^" ? (i++, v ** unary()) : v;
  };
  const primary = (): number => {
    if (s[i] === "(") {
      i++;
      const v = expr();
      return s[i++] === ")" ? v : NaN;
    }
    if (s[i] === "√") return (i++, ++depth > 60 ? NaN : Math.sqrt(primary()));
    if (s[i] === "x") return (i++, x);
    const m = s.slice(i).match(/^\d+(\.\d+)?/);
    if (!m) return NaN;
    i += m[0].length;
    return Number(m[0]);
  };
  const value = expr();
  return i === s.length ? value : NaN;
}

const superscripts: Record<string, string> = { "²": "^2", "³": "^3" };
/** One comparable spelling for digits, signs and Arabic letters; spaces removed. */
export function norm(s: string) {
  return s
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[²³]/g, (d) => superscripts[d])
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[\sًٌٍَُِّْـ\u200e\u200f]/g, "")
    .replace(/[−–—]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/٫/g, ".")
    .replace(/sqrt/g, "√")
    .replace(/سم|cm|°/g, "")
    .replace(/\|\||\/\//g, "∥");
}
/** Candidate final values: what follows the last "=" (or the last clause). */
function last(s: string) {
  const parts = s
    .replace(/سم|cm/gi, "")
    .split(/[=\n،؛;:≈⇒→]|[ء-ي]+/)
    .map(norm)
    .filter((p) => /[\dx]/.test(p));
  return (parts.at(-1) ?? "").replace(/\.$/, "").replace(/[[\]]/g, "");
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const same = (s: string, fn: (x: number) => number) => [2, 3, -1.5, 0.5, 7].every((x) => near(evaluate(s, x), fn(x)));
const num = (s: string, n: number) => !s.includes("x") && near(evaluate(s), n);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const strip = (s: string) => s.replace(/[()]/g, "");
const reducedFraction = (s: string) => {
  const m = strip(s).match(/^-?(\d+)\/-?(\d+)$/);
  return !!m && gcd(+m[1], +m[2]) === 1;
};
/** 1 = right and simplest, 0.5 = right value but not simplified, 0 = wrong */
const fraction = (r: string, n: number) => (!num(r, n) ? 0 : reducedFraction(r) ? 1 : /^-?\d+\/-?\d+$/.test(strip(r)) ? 0.5 : 0);
const linear = (r: string, a: number, b: number) => /^-?\d*x[+-]\d+$|^-?\d+[+-]\d*x$/.test(strip(r)) && same(r, (x) => a * x + b);

/* ---------- key ---------- */
const k = (answer: string, solution: string, criteria: [string, number][]): Key => ({
  answer,
  solution,
  criteria: criteria.map((c) => c[0]),
  weights: criteria.map((c) => c[1]),
});
const choice = (answer: string, solution: string) => k(answer, solution, [["الاختيار الصحيح", 10]]);
const correctChoice = [1, 2, 0, 1, 3, 2, 0, 3];

export const keys: Key[] = [
  choice("ب: $-\\dfrac{2}{3}$", "القسمة على كسر هي الضرب بمقلوبه: $\\left(-\\dfrac{3}{4}\\right) \\times \\dfrac{8}{9} = -\\dfrac{24}{36} = -\\dfrac{2}{3}$."),
  choice("ج: $\\dfrac{4}{9}$", "مربّع العدد السالب موجب: $\\left(-\\dfrac{2}{3}\\right)^2 = \\dfrac{(-2)^2}{3^2} = \\dfrac{4}{9}$."),
  choice("أ: $10^{2}$", "عند القسمة على الأساس نفسه نطرح الأسس: $10^{5-3} = 10^{2}$."),
  choice("ب: $7\\sqrt{2}$", "$\\sqrt{98} = \\sqrt{49 \\times 2} = 7\\sqrt{2}$."),
  choice("د: $3x+2$", "$(2x-3)+(x+5) = 2x+x-3+5 = 3x+2$."),
  choice("ج: $x^2+3x+2$", "$(x+1)(x+2) = x^2+2x+x+2 = x^2+3x+2$."),
  choice("أ: $65^{\\circ}$", "الانسحاب يحافظ على قياسات الزوايا، فصورة الزاوية قياسها $65^{\\circ}$."),
  choice("د: $AB = DC$", "في متوازي الأضلاع كلّ ضلعين متقابلين متساويان دائمًا: $AB = DC$."),

  k("$-2$", "نجمع الأسس: $10^{3} \\times 10^{-5} = 10^{3+(-5)} = 10^{-2}$.", [["الأسّ الصحيح", 10]]),
  k("$5$", "$(x+3)-(x-2) = x+3-x+2 = 5$.", [["الناتج الصحيح", 10]]),
  k("متناصفان", "قطرا متوازي الأضلاع متناصفان (ينصّف كلّ منهما الآخر).", [["ذكر خاصّة التناصف", 10]]),
  k("توازي (وطولها يساوي نصف طوله)", "القطعة الواصلة بين منتصفَي ضلعين في مثلّث توازي الضلع الثالث، وطولها نصف طوله. تُقبل «توازي» أو «تساوي نصف».", [["ذكر التوازي أو النصف", 10]]),

  k("$A = \\dfrac{1}{12}$", "$A = -\\dfrac{9}{12} + \\dfrac{10}{12} = \\dfrac{-9+10}{12} = \\dfrac{1}{12}$.", [["توحيد المقامين", 10], ["جمع البسطين", 5], ["الناتج بأبسط صورة", 10]]),
  k("$B = -\\dfrac{1}{6}$", "$B = -\\dfrac{7 \\times 3}{9 \\times 14} = -\\dfrac{21}{126} = -\\dfrac{1}{6}$.", [["ضرب البسطين والمقامين أو الاختصار", 10], ["الناتج بأبسط صورة مع الإشارة", 15]]),
  k("$C = -\\dfrac{2}{3}$", "$C = -\\dfrac{5}{2} \\times \\dfrac{4}{15} = -\\dfrac{20}{30} = -\\dfrac{2}{3}$.", [["الضرب بمقلوب المقسوم عليه", 10], ["ضرب الكسرين", 5], ["الناتج بأبسط صورة", 10]]),

  k("$A = 10^{3} = 1000$", "$10^5 \\times 10^{-3} = 10^{2}$، ثمّ $\\dfrac{10^{2}}{10^{-1}} = 10^{2-(-1)} = 10^{3} = 1000$.", [["ضرب القوى (جمع الأسس)", 8], ["قسمة القوى (طرح الأسس)", 7], ["الناتج النهائي", 10]]),
  k("$B = 3^{2} = 9$", "$(3^2)^3 = 3^{6}$، ثمّ $\\dfrac{3^6}{3^4} = 3^{6-4} = 3^2 = 9$.", [["قوة القوة", 10], ["قسمة القوى", 5], ["الناتج النهائي", 10]]),
  k("$C = 2\\sqrt{3}$", "$\\sqrt{75} = 5\\sqrt{3}$ و $\\sqrt{27} = 3\\sqrt{3}$، إذن $C = 5\\sqrt{3} - 3\\sqrt{3} = 2\\sqrt{3}$.", [["تبسيط الجذر الأول", 8], ["تبسيط الجذر الثاني", 8], ["الفرق بأبسط صورة", 9]]),

  k("$A = 4x-11$", "$A = 6x-3-2x-8 = 4x-11$.", [["نشر الحدّ الأول", 8], ["نشر الحدّ الثاني مع الإشارة", 8], ["الاختزال", 9]]),
  k("$B = 6$", "$B = (x^2+5x+6) - x^2 - 5x = 6$.", [["نشر الجداء", 12], ["توزيع الإشارة السالبة", 5], ["الاختزال", 8]]),
  k("المساواة صحيحة مهما تكن $x$", "$(x-2)(x+2) = x^2+2x-2x-4 = x^2-4$، وهو الطرف الثاني، فالمساواة صحيحة لكلّ قيمة للعدد $x$. (لا يكفي التعويض بقيم عددية.)", [["نشر الطرف الأول", 15], ["مقارنة الطرفين والاستنتاج", 10]]),

  k("$(AB) \\parallel (DC)$ و $(AD) \\parallel (BC)$", "الأضلاع المتقابلة في متوازي الأضلاع متوازية: $(AB) \\parallel (DC)$ و $(AD) \\parallel (BC)$.", [["الزوج الأول", 10], ["الزوج الثاني", 10]]),
  k("$BC = 5\\,\\mathrm{cm}$، $DC = 8\\,\\mathrm{cm}$، $OC = 4\\,\\mathrm{cm}$", "الضلعان المتقابلان متساويان: $BC = AD = 5\\,\\mathrm{cm}$ و $DC = AB = 8\\,\\mathrm{cm}$. والقطران متناصفان: $OC = AO = 4\\,\\mathrm{cm}$.", [["تعليل BC", 4], ["طول BC", 8], ["تعليل DC", 4], ["طول DC", 8], ["تعليل OC (تناصف القطرين)", 4], ["طول OC", 7]]),
  k("$[BC]$", "الانسحاب الذي يحوّل $A$ إلى $B$ يحوّل $D$ إلى $C$، فصورة $[AD]$ هي $[BC]$.", [["تعيين الصورة", 20]]),

  k("$\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}$", "بما أنّ $(MN) \\parallel (BC)$: $\\dfrac{AM}{AB} = \\dfrac{AN}{AC} = \\dfrac{MN}{BC}$. (يُقبل قلب النسب الثلاث معًا.)", [["النسبة الأولى", 7], ["النسبة الثانية", 7], ["النسبة الثالثة", 7], ["المساواة بينها", 4]]),
  k("$AN = 8\\,\\mathrm{cm}$", "$\\dfrac{AM}{AB} = \\dfrac{AN}{AC}$ أي $\\dfrac{6}{9} = \\dfrac{AN}{12}$، ومنه $AN = \\dfrac{12 \\times 6}{9} = 8\\,\\mathrm{cm}$.", [["التناسب والتعويض", 10], ["حساب المجهول", 5], ["الطول", 10]]),
  k("$MN = 10\\,\\mathrm{cm}$", "$\\dfrac{6}{9} = \\dfrac{MN}{15}$، ومنه $MN = \\dfrac{15 \\times 6}{9} = 10\\,\\mathrm{cm}$.", [["التناسب والتعويض", 10], ["حساب المجهول", 5], ["الطول", 10]]),

  k("$A = x-1$", "$A = (2x^2-3x+4x-6) - 2x^2+5 = 2x^2+x-6-2x^2+5 = x-1$.", [["نشر الجداء", 12], ["توزيع الإشارة السالبة", 8], ["الاختزال إلى x−1", 10]]),
  k("$B = x-8$", "$B = 3x-6-2x-2 = x-8$.", [["نشر الحدّ الأول", 9], ["نشر الحدّ الثاني", 9], ["الاختزال إلى x−8", 7]]),
  k("$A = 2$ ، $B = -5$", "عند $x=3$: $A = 3-1 = 2$ و $B = 3-8 = -5$.", [["التعويض في A", 4], ["قيمة A", 9], ["التعويض في B", 4], ["قيمة B", 8]]),
  k("$A - B = 7$", "$A - B = (x-1) - (x-8) = x-1-x+8 = 7$، وهي قيمة لا تتعلّق بالعدد $x$.", [["كتابة الفرق", 10], ["الاختزال إلى 7", 10]]),

  k("$BM = 6\\,\\mathrm{cm}$", "$M$ منتصف $[BC]$، إذن $BM = \\dfrac{BC}{2} = \\dfrac{12}{2} = 6\\,\\mathrm{cm}$.", [["التعليل بالمنتصف", 5], ["الطول", 10]]),
  k("$(NP) \\parallel (BC)$", "$N$ منتصف $[AB]$ و $P$ منتصف $[AC]$، والقطعة الواصلة بين منتصفَي ضلعين توازي الضلع الثالث، إذن $(NP) \\parallel (BC)$.", [["تحديد المنتصفين", 10], ["ذكر المبرهنة", 10], ["الاستنتاج", 5]]),
  k("$NP = 6\\,\\mathrm{cm}$", "حسب مبرهنة المنتصفين: $NP = \\dfrac{BC}{2} = 6\\,\\mathrm{cm}$.", [["العلاقة NP = BC ÷ 2", 8], ["الطول", 12]]),
  k("$A$ تنتمي إلى محور $[BC]$", "$AB = AC = 10\\,\\mathrm{cm}$، فالنقطة $A$ متساوية البعد عن طرفَي $[BC]$، وكلّ نقطة متساوية البعد عن طرفَي قطعة تنتمي إلى محورها.", [["تساوي البعدين AB = AC", 10], ["خاصّة المحور", 10]]),
  k("$(AM) \\perp (BC)$؛ $[AM]$ ارتفاع ومتوسط", "$A$ تنتمي إلى محور $[BC]$ و $M$ منتصفه، فالمستقيم $(AM)$ هو محور $[BC]$ ومنه $(AM) \\perp (BC)$. و $[AM]$ ارتفاع، ومتوسط، ومنصّف للزاوية $\\angle BAC$ (يكفي ذكر صفتين، ويُقبل «محمول على محور القاعدة»).", [["تعليل التعامد", 10], ["الصفة الأولى", 5], ["الصفة الثانية", 5]]),
];

if (keys.length !== items.length || keys.some((key, i) => key.weights.reduce((a, b) => a + b) !== items[i].m))
  throw Error("rubric does not match the exam");

/* ---------- automatic marking: returns the share (0..1) of every criterion ---------- */
function checks(i: number, a: string[]): number[] {
  const raw = a.join("\n");
  const t = norm(raw); // parentheses kept
  const c = strip(t).replace(/[[\]]/g, ""); // compact
  const has = (re: RegExp) => Number(re.test(c));
  const res = last(a.at(-1) ?? "") || last(a[0] ?? ""); // final value
  const no = /^(لا|ليس|غير)|ليست|ليسا|لايوازي|لاتوازي/;
  if (i < 8) return [Number(a[0] === String(correctChoice[i]))];
  switch (i) {
    case 8:
      return [Number(num(res, -2) || /^10\^\(?-2\)?$/.test(res))];
    case 9:
      return [Number(num(res, 5))];
    case 10:
      return [Number(/تناصف|متناصف|ينصف|منتصف/.test(t) && !no.test(t) && !/متعامد|متساوي/.test(t))];
    case 11:
      return [Number(/توازي|يوازي|موازي|متوازي|نصف/.test(t) && !no.test(t) && !/تعامد|ضعف/.test(t))];
    case 12: {
      const common = has(/9\/12[^]*10\/12|10\/12[^]*9\/12|-9\+10\/12|10-9\/12|-18\+20\/24|18\/24[^]*20\/24/);
      const value = fraction(res, 1 / 12);
      return [common, Number(has(/-9\+10\/12|10-9\/12|-18\+20\/24/) || (common && value > 0)), value];
    }
    case 13:
      return [has(/21\/126|7\*-?3\/9\*-?14|1\*-?1\/3\*2|1\/3\*-?1\/2|1\/9\*-?3\/2|-?3\/18/), fraction(res, -1 / 6)];
    case 14:
      return [has(/\*-?4\/15/), has(/20\/30|5\*4\/2\*15|1\*2\/1\*3|1\*2\/3/), fraction(res, -2 / 3)];
    case 15:
      return [
        has(/10\^5-3|10\^5\+-3|10\^2/),
        has(/10\^2--1|10\^2\+1|10\^3/),
        Number(num(res, 1000) && /^(10\^\(?3\)?|1000)$/.test(res)),
      ];
    case 16:
      return [
        has(/3\^6|3\^2\*3/),
        has(/3\^6-4/) || Number(raw.split(/[=\n]/).some((p) => norm(p) === "3^2")),
        !num(res, 9) ? 0 : /^(9|3\^\(?2\)?)$/.test(res) ? 1 : 0,
      ];
    case 17:
      return [has(/5\*?√3/), has(/3\*?√3/), !num(res, 2 * Math.sqrt(3)) ? 0 : /^2\*?√\(?3\)?$/.test(res) ? 1 : /^\d*\*?√\(?\d+\)?$/.test(res) ? 0.5 : 0];
    case 18:
      return [has(/6x-3/), has(/-2x-8/), Number(linear(res, 4, -11))];
    case 19:
      return [has(/x\^2\+5x\+6|x\^2\+3x\+2x\+6|x\^2\+2x\+3x\+6/), has(/-x\^2-5x/), Number(num(res, 6))];
    case 20: {
      const expanded = has(/x\^2\+2x-2x-4|x\^2-2x\+2x-4|x\^2-2\^2|xx\+2-2x\+2|فرق(ال)?مربع/);
      return [expanded, Number(!!expanded && /x\^2-4|صحيح|محقق|متساو/.test(norm(a[1] ?? "")))];
    }
    case 21: {
      const par = "(?:∥|يوازي|توازي|موازيل|موازل)";
      const pair = (p: string, q: string) => has(new RegExp(`(?:${p})${par}(?:${q})|(?:${q})${par}(?:${p})`));
      return [pair("ab|ba", "cd|dc"), pair("ad|da", "bc|cb")];
    }
    case 22: {
      const [why = "", bc = "", dc = "", oc = ""] = a;
      const w = strip(norm(why)).replace(/[[\]]/g, "");
      const opposite = /متقابل|متوازيالاضلاع/.test(w);
      return [
        Number(opposite || /bc=ad|ad=bc/.test(w)),
        Number(num(last(bc), 5)),
        Number(opposite || /dc=ab|ab=dc|cd=ab|ab=cd/.test(w)),
        Number(num(last(dc), 8)),
        Number(/تناصف|متناصف|ينصف|منتصف|oc=a?o|oc=oa|ao=oc|oa=oc|co=ao/.test(w)),
        Number(num(last(oc), 4)),
      ];
    }
    case 23: {
      const segment = c.match(/[abcdo]{2}/g)?.at(-1);
      return [Number((segment === "bc" || segment === "cb") && !no.test(t))];
    }
    case 24: {
      const parts = c.split(/[=\n،,]/);
      const ratio = (top: string, bottom: string) => {
        const either = (s: string) => `(?:${s}|${s[1]}${s[0]})`;
        const direct = new RegExp(`^${either(top)}/${either(bottom)}$`);
        const inverse = new RegExp(`^${either(bottom)}/${either(top)}$`);
        return parts.some((p) => direct.test(p)) ? 1 : parts.some((p) => inverse.test(p)) ? -1 : 0;
      };
      const r = [ratio("am", "ab"), ratio("an", "ac"), ratio("mn", "bc")];
      const together = r[0] !== 0 && r.every((v) => v === r[0]) && (c.match(/=/g)?.length ?? 0) >= 2;
      return [...r.map((v) => Math.abs(v)), Number(together)];
    }
    case 25:
      return [
        has(/am\/ab=an\/ac|an\/ac=am\/ab|ab\/am=ac\/an|6\/9|2\/3|an\/12|12\/an/),
        has(/12\*6\/9|6\*12\/9|2\*12\/3|12\*2\/3|9\*?an=|3\*?an=/),
        Number(num(res, 8)),
      ];
    case 26:
      return [
        has(/am\/ab=mn\/bc|mn\/bc=am\/ab|ab\/am=bc\/mn|6\/9|2\/3|mn\/15|15\/mn/),
        has(/15\*6\/9|6\*15\/9|2\*15\/3|15\*2\/3|9\*?mn=|3\*?mn=/),
        Number(num(res, 10)),
      ];
    case 27: {
      const product = has(/2x\^2\+x-6|2x\^2-3x\+4x-6|2x\^2\+4x-3x-6/);
      const minus = has(/-2x\^2\+5/);
      return [product, minus, Number((!!product || !!minus) && linear(res, 1, -1))];
    }
    case 28: {
      const first = has(/3x-6/);
      const second = has(/-2x-2/);
      return [first, second, Number((!!first || !!second) && linear(res, 1, -8))];
    }
    case 29: {
      const [, A = "", B = ""] = a;
      const all = norm(raw);
      return [
        Number(/3-1(?!\d)|\(3\+2\)|15-13/.test(all)),
        Number(num(last(A), 2)),
        Number(/3-8|3\*?\(3-2\)|3\*1-2\*4/.test(all) || (/(?<!\d)3-6|9-6/.test(all) && /8/.test(norm(B)))),
        Number(num(last(B), -5)),
      ];
    }
    case 30: {
      const written = Number(/x-1\)?-\(x-8|x-1-x\+8/.test(t));
      return [written, Number(!!written && num(res, 7))];
    }
    case 31: {
      const value = Number(num(res, 6));
      return [Number(/منتصف|bc\/2|12\/2|12\/\(2\)/.test(t)), value];
    }
    case 32: {
      const middles = Number(/منتصف/.test(t) && (/n/.test(c) || /ab/.test(c)) && (/p/.test(c) || /ac/.test(c)));
      const theorem = Number(/منتصفيضلعين|منتصفين|واصلهبين|مبرهنه|نظريه|طالس|طاليس|an\/ab=ap\/ac/.test(c));
      return [middles, theorem, Number((!!middles || !!theorem) && /(np|pn)(∥|يوازي|توازي)(bc|cb)|(bc|cb)(∥|يوازي|توازي)(np|pn)/.test(c))];
    }
    case 33:
      return [Number(/bc\/2|12\/2|نصف/.test(c)), Number(num(res, 6))];
    case 34:
      return [
        Number(/ab=ac|ac=ab|متساويالساقين|متساويهالبعد|10=10/.test(c)),
        Number(/متساويهالبعد|البعد|طرفي/.test(c) && !no.test(t)),
      ];
    default: {
      const why = norm(a[0] ?? "");
      const found = new Set<string>();
      const marks = [a[1], a[2]].map((field = "") => {
        const p = norm(field);
        const kind = ["ارتفاع", "متوسط", "منصف", "محور"].find((w) => p.includes(w) && !found.has(w));
        if (!kind || no.test(p)) return 0;
        found.add(kind);
        return 1;
      });
      return [Number(/محور|منتصف|متساويالساقين|متوسط/.test(why)), ...marks];
    }
  }
}

export function grade(answers: string[][]) {
  return answers.map((a, i) => {
    if (!a.some((s) => s.trim())) return keys[i].weights.map(() => 0);
    const share = checks(i, a);
    return keys[i].weights.map((w, j) => Math.floor(w * (share[j] ?? 0)));
  });
}
