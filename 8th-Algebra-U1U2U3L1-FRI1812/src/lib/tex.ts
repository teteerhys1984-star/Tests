// أدوات نصوص: تقسيم النص إلى أجزاء عادية/رياضية، وتحويل LaTeX إلى نص عادي لتقرير TXT.

export type Seg = { type: "text"; value: string } | { type: "math"; value: string; display: boolean };

export function splitMath(input: string): Seg[] {
  const out: Seg[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) {
    if (m.index > last) out.push({ type: "text", value: input.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ type: "math", value: m[1].trim(), display: true });
    else out.push({ type: "math", value: m[2].trim(), display: false });
    last = m.index + m[0].length;
  }
  if (last < input.length) out.push({ type: "text", value: input.slice(last) });
  return out;
}

function simplifyBraces(s: string): string {
  // ^{x} → ^x عندما يكون x رمزاً واحداً، وإلا ^(x)
  return s
    .replace(/\^\{([^{}]*)\}/g, (_, g) => (/^-?[A-Za-z0-9.]+$/.test(g) && g.length <= 3 ? `^${g}` : `^(${g})`))
    .replace(/_\{([^{}]*)\}/g, (_, g) => `_${g}`);
}

export function texToPlain(tex: string): string {
  let s = tex;
  s = s.replace(/\\text\{([^{}]*)\}/g, "$1");
  s = s.replace(/\\overline\{([^{}]*)\}/g, "$1\u0305");
  const wrap = (x: string) => (/^-?[A-Za-z0-9.]+$/.test(x.trim()) ? x.trim() : `(${x.trim()})`);
  for (let i = 0; i < 12; i++) {
    const before = s;
    s = simplifyBraces(s);
    s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `${wrap(a)}/${wrap(b)}`);
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, (_, a) => `√(${a})`);
    if (s === before) break;
  }
  s = s.replace(/\\left|\\right|\\big|\\Big/g, "");
  s = s
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\cdot/g, "·")
    .replace(/\\leq?|\\le\b/g, "≤")
    .replace(/\\geq?|\\ge\b/g, "≥")
    .replace(/\\neq?|\\ne\b/g, "≠")
    .replace(/\\Leftrightarrow/g, "⇔")
    .replace(/\\Rightarrow/g, "⇒")
    .replace(/\\pm/g, "±")
    .replace(/\\(qquad|quad)/g, "   ")
    .replace(/\\[,;: ]/g, " ")
    .replace(/\\\|/g, "|");
  s = s.replace(/[{}]/g, "");
  return s.replace(/\s{2,}/g, " ").trim();
}

/** يحوّل نصاً يحوي $...$ إلى نص عادي */
export function plainText(input: string): string {
  return splitMath(input)
    .map((s) => (s.type === "text" ? s.value : ` ${texToPlain(s.value)} `))
    .join("")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}
