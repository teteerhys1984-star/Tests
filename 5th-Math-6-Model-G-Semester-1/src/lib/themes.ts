import type { CSSProperties } from "react";

export interface Theme {
  name: string;
  vars: Record<string, string>;
}

const mk = (name: string, v: Record<string, string>): Theme => ({ name, vars: v });

/** كل نموذج له لوحة ألوان خاصة */
export const THEMES: Record<string, Theme> = {
  G: mk("Barbiecore Brights", {
    "--accent": "#e0218a",
    "--accent-deep": "#b3126b",
    "--accent-soft": "#ffe1f0",
    "--accent-line": "#ff8fc7",
    "--accent2": "#12bfe6",
    "--ink": "#4b0f34",
    "--ink-2": "#8a3b69",
    "--bg": "#fff4fa",
    "--dot": "#ffc4e1aa",
    "--line": "#f8cfe4",
    "--pad": "#7b0f4e",
    "--pad-key": "#9c1a67",
    "--pad-hover": "#bd2a82",
    "--pad-hi": "#ffd0ea",
    "--pad-text": "#ffc2e2",
    "--focus": "#12bfe6",
    "--shade": "#ff4fa8",
    "--grad": "linear-gradient(120deg,#ff2d9b,#ff7ac6 55%,#12bfe6)",
  }),
};

export const themeStyle = (id: string): CSSProperties =>
  ({ ...(THEMES[id]?.vars || THEMES.G.vars) }) as CSSProperties;
