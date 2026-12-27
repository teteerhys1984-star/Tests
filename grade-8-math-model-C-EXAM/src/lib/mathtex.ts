// تحويل صيغة الكتابة البسيطة التي يكتبها الطالب إلى LaTeX للعرض فقط.
// لا تُستعمل هذه الدالة في التصحيح؛ التصحيح له محلل مستقل في mathExpr.ts.
type Item = { k: "run" | "op"; t: string; group?: string };

const SYMBOLS: Record<string, string> = {
  "∠": "\\angle ",
  "∥": "\\parallel ",
  "⊥": "\\perp ",
  "≅": "\\cong ",
  "∈": "\\in ",
  "°": "^{\\circ}",
  "π": "\\pi ",
  "△": "\\triangle ",
  "≤": "\\leq ",
  "≥": "\\geq ",
  "≠": "\\neq ",
  "≈": "\\approx ",
};

const OPS: Record<string, string> = {
  "×": "\\times ",
  "*": "\\times ",
  "÷": "\\div ",
  "−": "-",
  "–": "-",
  "—": "-",
  "،": ",\\ ",
  ",": ",\\ ",
  "%": "\\%",
};

/** تحوّل الصيغ مثل 7/24، 10^−2، √192 و(AB) ∥ (BC) إلى LaTeX. */
export function plainToTex(input: string): string {
  // إذا كانت العبارة مكتوبة بالفعل بلغة LaTeX نحافظ على أوامرها.
  if (input.includes("\\")) {
    return input
      .replace(/\$/g, "")
      .replace(/\\text\{([^{}]*)\}/g, "\\mathrm{$1}")
      .replace(/\\left\[/g, "\\left[")
      .replace(/\\right\]/g, "\\right]");
  }

  const s = input
    .replace(/[²³]/g, (c) => (c === "²" ? "^2" : "^3"))
    .replace(/[⁰¹⁴⁵⁶⁷⁸⁹]/g, (c) => {
      const digits: Record<string, string> = { "⁰": "0", "¹": "1", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
      return `^${digits[c]}`;
    })
    .replace(/⁻/g, "-");
  let i = 0;
  const closeOf: Record<string, string> = { "(": ")", "[": "]" };

  function number(): string {
    let b = "";
    while (i < s.length && /[\d.]/.test(s[i])) b += s[i++];
    return b;
  }

  function exponent(): string {
    if (s[i] === "(" || s[i] === "[") {
      const o = s[i++];
      return seq(closeOf[o]);
    }
    let e = "";
    if (s[i] === "-" || s[i] === "−") {
      e = "-";
      i++;
    }
    if (/[\d.]/.test(s[i] ?? "")) return e + number();
    if (/[A-Za-z]/.test(s[i] ?? "")) return e + s[i++];
    return e;
  }

  function atom(withPower = true): { t: string; group?: string } | null {
    const ch = s[i];
    if (ch === undefined) return null;
    let base: string;
    let group: string | undefined;
    if (/[\d.]/.test(ch)) {
      base = number();
    } else if (s.startsWith("cm", i) || s.startsWith("mm", i) || s.startsWith("km", i)) {
      const unit = s.slice(i, i + 2);
      i += 2;
      base = `\\,\\mathrm{${unit}}`;
    } else if (/[A-Za-z]/.test(ch)) {
      base = ch;
      i++;
      while (s[i] === "'" || s[i] === "’") {
        base += "'";
        i++;
      }
    } else if (ch === "(" || ch === "[") {
      i++;
      const start = i;
      const inner = seq(closeOf[ch], true);
      const closed = s[i - 1] === closeOf[ch] && i > start;
      group = inner;
      base = closed ? `\\left${ch}${inner}\\right${closeOf[ch]}` : `\\left${ch}${inner}\\right.`;
    } else if (ch === "√") {
      i++;
      while (s[i] === " ") i++;
      const a = atom(false);
      const inner = a ? (a.group ?? a.t) : "\\ ";
      base = `\\sqrt{${inner}}`;
    } else if (SYMBOLS[ch]) {
      i++;
      base = SYMBOLS[ch];
    } else return null;
    if (withPower && s[i] === "^") {
      i++;
      base = `${base}^{${exponent()}}`;
      group = undefined;
    }
    return { t: base, group };
  }

  function run(): Item | null {
    let t = "";
    let count = 0;
    let group: string | undefined;
    for (;;) {
      while (s[i] === " ") i++;
      const save = i;
      const a = atom();
      if (!a) {
        i = save;
        break;
      }
      t += a.t;
      group = a.group;
      count++;
    }
    return count ? { k: "run", t, group: count === 1 ? group : undefined } : null;
  }

  function seq(close?: string, consumeClose = false): string {
    const items: Item[] = [];
    for (;;) {
      while (s[i] === " ") i++;
      if (i >= s.length) break;
      if (close && s[i] === close) {
        if (consumeClose) i++;
        break;
      }
      const r = run();
      if (r) {
        items.push(r);
        continue;
      }
      const ch = s[i++];
      if (ch === "/") items.push({ k: "op", t: "/" });
      else items.push({ k: "op", t: OPS[ch] ?? ch });
    }
    const out: Item[] = [];
    for (let j = 0; j < items.length; j++) {
      const it = items[j];
      if (it.k === "op" && it.t === "/") {
        const prev = out[out.length - 1];
        const next = items[j + 1];
        if (prev && prev.k === "run" && next && next.k === "run") {
          out.pop();
          out.push({ k: "run", t: `\\dfrac{${prev.group ?? prev.t}}{${next.group ?? next.t}}` });
          j++;
          continue;
        }
        out.push({ k: "op", t: "/" });
      } else out.push(it);
    }
    return out.map((x) => x.t).join("");
  }

  let result = "";
  while (i < s.length) {
    const before = i;
    result += seq();
    if (i === before) i++;
  }
  return result.replace(/([A-Za-z])̂/g, "\\hat{$1}");
}
