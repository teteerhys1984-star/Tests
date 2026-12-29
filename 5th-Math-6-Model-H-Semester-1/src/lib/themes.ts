import type { CSSProperties } from "react";

export interface Theme {
  name: string;
  vars: Record<string, string>;
}

const mk = (name: string, v: Record<string, string>): Theme => ({ name, vars: v });

/** كل نموذج له لوحة ألوان خاصة */
export const THEMES: Record<string, Theme> = {
  H: mk("Girly Pop", {
    "--accent": "#f0509c",
    "--accent-deep": "#c93283",
    "--accent-soft": "#ffe6f3",
    "--accent-line": "#d7a8ff",
    "--accent2": "#6ec6ff",
    "--ink": "#3d2a63",
    "--ink-2": "#7a5fa5",
    "--bg": "#fff7fd",
    "--dot": "#e5cffa99",
    "--line": "#eed9f7",
    "--pad": "#5b3a96",
    "--pad-key": "#744fb4",
    "--pad-hover": "#8a64cc",
    "--pad-hi": "#ffe27a",
    "--pad-text": "#d9c6ff",
    "--focus": "#ffd23f",
    "--shade": "#b687ff",
    "--grad": "linear-gradient(120deg,#ff7ab8,#c59bff 50%,#7fd0ff)",
  }),
};

export const themeStyle = (id: string): CSSProperties =>
  ({ ...(THEMES[id]?.vars || THEMES.H.vars) }) as CSSProperties;
