export type Pal = { acc: string; accD: string; accL: string; acc2: string; bg: string; ink: string; line: string; soft: string; dark: string };
export const pal: Record<string, Pal> = {
  A: { acc: "#E5736A", accD: "#C9544C", accL: "#FDE9E4", acc2: "#F6B8A6", bg: "#FFF7F3", ink: "#4A2A2A", line: "#F3DAD3", soft: "#8A6A68", dark: "#5E2F33" },
  B: { acc: "#8F7BD6", accD: "#7058C0", accL: "#EFEAFB", acc2: "#CDBBF2", bg: "#F9F7FF", ink: "#2F2850", line: "#E3DBF5", soft: "#75709A", dark: "#3A2F6B" },
  C: { acc: "#6C86E0", accD: "#4A63C8", accL: "#E9EEFC", acc2: "#E6C675", bg: "#F7F9FF", ink: "#26325E", line: "#DAE2F6", soft: "#6B7799", dark: "#2B3A7A" },
  D: { acc: "#B9707A", accD: "#9E5560", accL: "#FBECEC", acc2: "#E8C7A5", bg: "#FFF8F6", ink: "#4B2C32", line: "#F1DBDC", soft: "#8D6A70", dark: "#5A343C" },
  E: { acc: "#C2527E", accD: "#A63A67", accL: "#FCE8F0", acc2: "#A9D6BB", bg: "#FFF6F9", ink: "#4A1F37", line: "#F5D7E3", soft: "#8A5E74", dark: "#5B1F42" },
  F: { acc: "#9A6B86", accD: "#7E5069", accL: "#F4EBF1", acc2: "#BAC5B1", bg: "#FBF7F9", ink: "#3F2C38", line: "#E7D9E1", soft: "#7F6A77", dark: "#4B3243" },
};
export const vars = (p: Pal) =>
  ({
    "--acc": p.acc,
    "--accD": p.accD,
    "--accL": p.accL,
    "--acc2": p.acc2,
    "--bg": p.bg,
    "--ink": p.ink,
    "--line": p.line,
    "--soft": p.soft,
    "--dark": p.dark,
  }) as React.CSSProperties;
