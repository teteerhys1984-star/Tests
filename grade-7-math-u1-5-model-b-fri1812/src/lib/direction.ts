// Marked TeX is handled separately. Keep unmarked coordinates, units and operations whole.
export const plainRun =
  /\[[A-Z′']+\]|\([+-]?\d+,\s*[+-]?\d+\)|[+−-]?[A-Za-z0-9′'²]+(?:[.,]\d+)*(?:\s*[=<>≤≥∥+−×÷*/^-]\s*[A-Za-z0-9′'²]+)*(?:\s+(?:km|mm|cm|m)²?)?/g;

export function splitSlot(before: string, after: string) {
  const match = before.match(/(\\\([^\\]*[=<>≤≥]\\\)|[A-Za-z]+\s*[=<>≤≥])\s*$/);
  const unit = after.match(/^\s*(?:km|mm|cm|m)(?:²|\^2)?/)?.[0] ?? "";
  return {
    prefix: before.slice(0, match?.index),
    equation: match?.[1] ?? "",
    unit,
    suffix: after.slice(unit.length),
  };
}
