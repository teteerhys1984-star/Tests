import type { Rich } from "../data/exam";

export function texToPlain(value: string): string {
  return value
    .replace(/(?:\{\})?\^\{([^{}]+)\}_\{([^{}]+)\}\\mathrm\{([^{}]+)\}/g, "$3 (A=$1، Z=$2)")
    .replace(/\\dfrac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)")
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1)/($2)")
    .replace(/\\mathrm\{([^{}]+)\}/g, "$1")
    .replace(/\\text\{([^{}]+)\}/g, "$1")
    .replace(/\\,/g, " ")
    .replace(/\\ /g, " ")
    .replace(/\\times/g, "×")
    .replace(/\\approx/g, "≈")
    .replace(/[{}]/g, "")
    .replace(/\\([a-zA-Z]+)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function richToPlain(value: Rich): string {
  return value
    .replace(/\[\[([\s\S]*?)\]\]/g, (_, tex: string) => ` ${texToPlain(tex)} `)
    .replace(/\s+/g, " ")
    .replace(/\s+([،.؛:!؟])/g, "$1")
    .trim();
}
