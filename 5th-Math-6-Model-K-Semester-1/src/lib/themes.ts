import type { CSSProperties } from "react";

export interface Theme {
  name: string;
  vars: Record<string, string>;
}

const mk = (name: string, v: Record<string, string>): Theme => ({ name, vars: v });

/** كل نموذج له لوحة ألوان خاصة */
export const THEMES: Record<string, Theme> = {
  K: mk("Berry Macaron", {
    "--accent": "#b83a67",
    "--accent-deep": "#8f2449",
    "--accent-soft": "#fde5ec",
    "--accent-line": "#f3a2bb",
    "--accent2": "#7fcfa0",
    "--ink": "#45203a",
    "--ink-2": "#8a5578",
    "--bg": "#fffaf3",
    "--dot": "#f6d3d99a",
    "--line": "#f2dbd8",
    "--pad": "#4a2b5c",
    "--pad-key": "#64407a",
    "--pad-hover": "#7d5496",
    "--pad-hi": "#b4ebc9",
    "--pad-text": "#f7b6cc",
    "--focus": "#7fcfa0",
    "--shade": "#f06d97",
    "--grad": "linear-gradient(120deg,#d9456f,#8f6fd6 55%,#7fcfa0)",
  }),
};

export const themeStyle = (id: string): CSSProperties =>
  ({ ...(THEMES[id]?.vars || THEMES.K.vars) }) as CSSProperties;
