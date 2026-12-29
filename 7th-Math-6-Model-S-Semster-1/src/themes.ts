export type ModelId = "S";

export interface ThemePalette {
  id: ModelId;
  code: string;
  arabicName: string;
  paletteName: string;
  subtitle: string;
  image: string;
  vars: Record<string, string>;
}

export const MODEL_ORDER: ModelId[] = ["S"];

export const THEMES: Record<ModelId, ThemePalette> = {
  S: {
    id: "S",
    code: "Pattern S",
    arabicName: "النموذج S",
    paletteName: "Coral Ballet",
    subtitle: "الوحدات 1–4 + التناسب",
    image: "./images/model-s.jpg",
    vars: {
      "--primary": "#DF6B5E",
      "--primary-hover": "#C85548",
      "--primary-shadow": "#DF6B5E30",
      "--primary-ring": "#DF6B5E18",
      "--bg": "#FFF8F6",
      "--bg-grad-1": "#FFE5E099",
      "--bg-grad-2": "#FFD9D288",
      "--text": "#3B1E21",
      "--soft": "#7C5B5E",
      "--line": "#F2DBD8",
      "--badge-bg": "#FFECE9",
      "--badge-text": "#C64E42",
      "--part-bg": "#FFE7E3",
      "--picked-bg": "#FFF1EF",
      "--fields-bg": "#FFF6F4",
      "--submitted-bg": "#FDF2F0",
      "--hover-bg": "#FFF0ED",
      "--hover-border": "#F1B3AC",
      "--keyboard-bg": "#482226",
      "--keyboard-btn": "#623237",
      "--keyboard-border": "#7E474C",
      "--keyboard-hover": "#7B4046",
      "--keys-bg": "#FFF9F8",
      "--keys-hover": "#FFDAD4",
      "--art-bg": "#F9D6D0",
      "--heading": "#BD493D",
      "--choice-num": "#BA5B52",
      "--done-bg": "#E3F6EE",
      "--done-text": "#0D714D",
    },
  },
};
