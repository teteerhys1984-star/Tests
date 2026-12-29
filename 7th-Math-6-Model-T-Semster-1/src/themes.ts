export type ModelId = "T";

export interface ThemePalette {
  id: ModelId;
  code: string;
  arabicName: string;
  paletteName: string;
  subtitle: string;
  image: string;
  vars: Record<string, string>;
}

export const MODEL_ORDER: ModelId[] = ["T"];

export const THEMES: Record<ModelId, ThemePalette> = {
  T: {
    id: "T",
    code: "Pattern T",
    arabicName: "النموذج T",
    paletteName: "Lavender Dream",
    subtitle: "الوحدات 1–4 + التناسب",
    image: "./images/model-t.jpg",
    vars: {
      "--primary": "#7B61D9",
      "--primary-hover": "#654BC4",
      "--primary-shadow": "#7B61D930",
      "--primary-ring": "#7B61D918",
      "--bg": "#F8F6FF",
      "--bg-grad-1": "#EAE2FF99",
      "--bg-grad-2": "#E0D6FF88",
      "--text": "#251D46",
      "--soft": "#675D8B",
      "--line": "#E2DAF4",
      "--badge-bg": "#EFEAFF",
      "--badge-text": "#6147BF",
      "--part-bg": "#EAE4FF",
      "--picked-bg": "#F4F0FF",
      "--fields-bg": "#F7F5FF",
      "--submitted-bg": "#F2EEFF",
      "--hover-bg": "#F1ECFF",
      "--hover-border": "#C1B1F3",
      "--keyboard-bg": "#2B2054",
      "--keyboard-btn": "#3D2F70",
      "--keyboard-border": "#584890",
      "--keyboard-hover": "#4F3E89",
      "--keys-bg": "#FAF8FF",
      "--keys-hover": "#DFD5FF",
      "--art-bg": "#DDD4F9",
      "--heading": "#5C43B8",
      "--choice-num": "#6D55C7",
      "--done-bg": "#E1F6EE",
      "--done-text": "#0B704D",
    },
  },
};
