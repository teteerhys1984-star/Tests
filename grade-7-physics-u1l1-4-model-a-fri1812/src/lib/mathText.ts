// تطبيع ما يكتبه الطالب في ورقة الحل + تحويل إلى TeX للمعاينة

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const SUB: Record<string, string> = {
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
  "ₐ": "a", "ₑ": "e", "ₓ": "x",
};

export function norm(raw: string): string {
  let s = raw || "";
  s = s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
  s = s.replace(/[٫،,]/g, ".");
  s = s.replace(/[×·⋅∙*]/g, "*").replace(/÷/g, "/");
  s = s.replace(/[−–—]/g, "-").replace(/＝/g, "=");
  s = s.replace(/[₀-₉ₐₑₓ]/g, (c) => SUB[c] ?? c);
  s = s.replace(/⁻¹/g, "^-1").replace(/²/g, "^2").replace(/³/g, "^3");
  s = s.replace(/[\s{}_\u200e\u200f]/g, "");
  return s;
}

// للقوانين: نزيل الإشارات والأقواس
export function lawNorm(raw: string): string {
  return norm(raw).replace(/[*()]/g, "");
}

export function numbersIn(raw: string): number[] {
  const s = norm(raw);
  const out: number[] = [];
  const re = /(?<![A-Za-z\d.])(\d+\.?\d*|\.\d+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) out.push(parseFloat(m[1]));
  return out;
}

export function normUnit(u: string): string {
  let s = u.replace(/\s+/g, "").replace(/⁻¹/g, "^-1").replace(/[·.*]/g, "*").toLowerCase();
  s = s.replace(/\*([a-z]+)\^-1/g, "/$1");
  return s;
}

/** يحلل «50 N» أو «W = 50 N» إلى رقم ووحدة. يعيد null إن لم يكن نتيجة صالحة */
export function parseResult(raw: string): { value: number; unit: string } | null {
  if (!raw) return null;
  const s = norm(raw);
  const tail = s.split("=").pop() ?? "";
  const m = /^([+-]?(?:\d+\.?\d*|\.\d+))([A-Za-z]+(?:\/[A-Za-z]+)?(?:\^-?\d)?(?:\*[A-Za-z]+(?:\^-?\d)?)?)?$/.exec(tail);
  if (!m) return null;
  return { value: parseFloat(m[1]), unit: normUnit(m[2] ?? "") };
}

/** تحويل نص الطالب إلى TeX لمعاينة جميلة (للعرض فقط) */
export function toTex(raw: string): string {
  if (!raw.trim()) return "";
  let s = raw;
  const units: string[] = [];
  s = s.replace(
    /(\d)\s*((?:km\/h|m\/s|N\/kg|kg|km|cm|min|[NJWmsh])(?:\^-?\d)?)(?![A-Za-z])/g,
    (_m, d: string, u: string) => {
      units.push(u);
      return `${d}\\,@@U${units.length - 1}@@`;
    }
  );
  s = s.replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
  s = s.replace(/[٫،]/g, ".");
  s = s.replace(/[₀-₉]/g, (c) => `_{${SUB[c]}}`);
  s = s.replace(/²/g, "^{2}").replace(/³/g, "^{3}").replace(/⁻¹/g, "^{-1}");
  s = s.replace(/×/g, " \\times ").replace(/÷/g, " \\div ").replace(/[·⋅∙*]/g, " \\cdot ").replace(/[−–—]/g, "-");
  s = s.replace(/√\s*(\([^)]*\)|[\w.]+)/g, (_m, a: string) => `\\sqrt{${a.replace(/^\(|\)$/g, "")}}`);
  s = s.replace(/v_avg|v_\{avg\}/g, "v_{avg}");
  s = s.replace(/([A-Za-z])_([A-Za-z0-9]+)/g, "$1_{$2}");
  const atom = "(\\([^()]*\\)|[A-Za-z0-9_.{}\\\\@]+)";
  const fr = new RegExp(`${atom}\\s*/\\s*${atom}`, "g");
  for (let i = 0; i < 3; i++) {
    s = s.replace(fr, (_m, a: string, b: string) => `\\frac{${a.replace(/^\(|\)$/g, "")}}{${b.replace(/^\(|\)$/g, "")}}`);
  }
  s = s.replace(/@@U(\d+)@@/g, (_m, i: string) => `\\text{${units[Number(i)]}}`);
  return s;
}
