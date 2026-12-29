export type ModelId = "U";

export interface ThemePalette {
  id: ModelId;
  code: string;
  arabicName: string;
  paletteName: string;
  subtitle: string;
  image: string;
  vars: Record<string, string>;
}

export const MODEL_ORDER: ModelId[] = ["U"];

export const THEMES: Record<ModelId, ThemePalette> = {
  U: {
    id: "U",
    code: "Pattern U",
    arabicName: "النموذج U",
    paletteName: "Pastel Royalty",
    subtitle: "الوحدات 1–4 + التناسب",
    image: "./images/model-u.jpg",
    vars: {
      "--primary": "#5870D6",
      "--primary-hover": "#445BC0",
      "--primary-shadow": "#5870D630",
      "--primary-ring": "#5870D618",
      "--bg": "#F5F7FF",
      "--bg-grad-1": "#DFE6FF99",
      "--bg-grad-2": "#D8E0FF88",
      "--text": "#1C254B",
      "--soft": "#5D698F",
      "--line": "#DBE1F6",
      "--badge-bg": "#E8EDFF",
      "--badge-text": "#4359BD",
      "--part-bg": "#E3E9FF",
      "--picked-bg": "#EFF3FF",
      "--fields-bg": "#F6F8FF",
      "--submitted-bg": "#EFF2FD",
      "--hover-bg": "#ECF1FF",
      "--hover-border": "#AEBEF4",
      "--keyboard-bg": "#212D5E",
      "--keyboard-btn": "#30407C",
      "--keyboard-border": "#485C9E",
      "--keyboard-hover": "#3F5296",
      "--keys-bg": "#F8FAFF",
      "--keys-hover": "#D5DFFF",
      "--art-bg": "#D3DCFA",
      "--heading": "#3F56B8",
      "--choice-num": "#4F65C7",
      "--done-bg": "#E1F7EE",
      "--done-text": "#0A714E",
    },
  },
};
