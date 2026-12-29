import type { CSSProperties } from "react";

export interface Theme {
  name: string;
  vars: Record<string, string>;
}

const mk = (name: string, v: Record<string, string>): Theme => ({ name, vars: v });

/** كل نموذج له لوحة ألوان خاصة */
export const THEMES: Record<string, Theme> = {
  J: mk("Rose Gold Glow", {
    "--accent": "#b76e79",
    "--accent-deep": "#8f4954",
    "--accent-soft": "#fbe8e3",
    "--accent-line": "#e5b3a8",
    "--accent2": "#d9a864",
    "--ink": "#4a2a2c",
    "--ink-2": "#8c6264",
    "--bg": "#fffaf6",
    "--dot": "#efcfc088",
    "--line": "#f0d9d1",
    "--pad": "#5a3438",
    "--pad-key": "#764850",
    "--pad-hover": "#935e67",
    "--pad-hi": "#f6d6a8",
    "--pad-text": "#f1c7bd",
    "--focus": "#d9a864",
    "--shade": "#e0a39a",
    "--grad": "linear-gradient(120deg,#e8b4a8,#c98a8f 50%,#e9c996)",
  }),
};

export const themeStyle = (id: string): CSSProperties =>
  ({ ...(THEMES[id]?.vars || THEMES.J.vars) }) as CSSProperties;
