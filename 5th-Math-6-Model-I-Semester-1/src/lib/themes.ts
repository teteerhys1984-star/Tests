import type { CSSProperties } from "react";

export interface Theme {
  name: string;
  vars: Record<string, string>;
}

const mk = (name: string, v: Record<string, string>): Theme => ({ name, vars: v });

/** كل نموذج له لوحة ألوان خاصة */
export const THEMES: Record<string, Theme> = {
  I: mk("Y2K Cyber-Girly", {
    "--accent": "#8a4dff",
    "--accent-deep": "#5f2bd1",
    "--accent-soft": "#ece4ff",
    "--accent-line": "#b9a2ff",
    "--accent2": "#18d6e8",
    "--ink": "#1e1650",
    "--ink-2": "#5c53a0",
    "--bg": "#f4f0ff",
    "--dot": "#c7b9ff88",
    "--line": "#d8cffa",
    "--pad": "#1b1450",
    "--pad-key": "#2d2386",
    "--pad-hover": "#4234b0",
    "--pad-hi": "#63f0ff",
    "--pad-text": "#ff8fd8",
    "--focus": "#ff3fb4",
    "--shade": "#18d6e8",
    "--grad": "linear-gradient(120deg,#ff3fb4,#8a4dff 50%,#18d6e8)",
  }),
};

export const themeStyle = (id: string): CSSProperties =>
  ({ ...(THEMES[id]?.vars || THEMES.I.vars) }) as CSSProperties;
