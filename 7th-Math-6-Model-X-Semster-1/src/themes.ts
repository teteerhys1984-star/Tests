export type ModelId = "X";

export interface ThemePalette {
  id: ModelId;
  code: string;
  arabicName: string;
  paletteName: string;
  subtitle: string;
  image: string;
  vars: Record<string, string>;
}

export const MODEL_ORDER: ModelId[] = ["X"];

export const THEMES: Record<ModelId, ThemePalette> = {
  X: {
    id: "X",
    code: "Pattern X",
    arabicName: "النموذج X",
    paletteName: "Mauve Whisper",
    subtitle: "الوحدات 1–4 + التناسب",
    image: "./images/model-x.jpg",
    vars: {
      "--primary": "#996B8F",
      "--primary-hover": "#815578",
      "--primary-shadow": "#996B8F30",
      "--primary-ring": "#996B8F18",
      "--bg": "#F9F6FA",
      "--bg-grad-1": "#EFE3F099",
      "--bg-grad-2": "#E7D9E988",
      "--text": "#322130",
      "--soft": "#705B6E",
      "--line": "#E8DCE7",
      "--badge-bg": "#F3EAF2",
      "--badge-text": "#7E5275",
      "--part-bg": "#EFE4EE",
      "--picked-bg": "#F8F2F7",
      "--fields-bg": "#FAF7FA",
      "--submitted-bg": "#F4EDF3",
      "--hover-bg": "#F6EFF5",
      "--hover-border": "#D2B5CD",
      "--keyboard-bg": "#3C263A",
      "--keyboard-btn": "#543851",
      "--keyboard-border": "#6F4E6B",
      "--keyboard-hover": "#684665",
      "--keys-bg": "#FCF9FC",
      "--keys-hover": "#EAD9E8",
      "--art-bg": "#E4D3E2",
      "--heading": "#7C5073",
      "--choice-num": "#8C5F83",
      "--done-bg": "#E2F6EE",
      "--done-text": "#0B704D",
    },
  },
};
