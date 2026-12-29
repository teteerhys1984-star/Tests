import type { CSSProperties } from "react";

export interface Theme {
  name: string;
  vars: Record<string, string>;
}

const mk = (name: string, v: Record<string, string>): Theme => ({ name, vars: v });

/** كل نموذج له لوحة ألوان خاصة */
export const THEMES: Record<string, Theme> = {
  L: mk("Mauve Whisper", {
    "--accent": "#85607f",
    "--accent-deep": "#654361",
    "--accent-soft": "#f1e8f0",
    "--accent-line": "#c9b0c5",
    "--accent2": "#97ab93",
    "--ink": "#3d2e3f",
    "--ink-2": "#7b6a7d",
    "--bg": "#faf6f9",
    "--dot": "#dccbd899",
    "--line": "#e6d9e3",
    "--pad": "#503d56",
    "--pad-key": "#68506f",
    "--pad-hover": "#7f6586",
    "--pad-hi": "#cfe0cb",
    "--pad-text": "#e5cfe2",
    "--focus": "#97ab93",
    "--shade": "#b08aac",
    "--grad": "linear-gradient(120deg,#b08aac,#85607f 55%,#97ab93)",
  }),
};

export const themeStyle = (id: string): CSSProperties =>
  ({ ...(THEMES[id]?.vars || THEMES.L.vars) }) as CSSProperties;
