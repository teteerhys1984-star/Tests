export type ModelId = "W";

export interface ThemePalette {
  id: ModelId;
  code: string;
  arabicName: string;
  paletteName: string;
  subtitle: string;
  image: string;
  vars: Record<string, string>;
}

export const MODEL_ORDER: ModelId[] = ["W"];

export const THEMES: Record<ModelId, ThemePalette> = {
  W: {
    id: "W",
    code: "Pattern W",
    arabicName: "النموذج W",
    paletteName: "Berry Macaron",
    subtitle: "الوحدات 1–4 + التناسب",
    image: "./images/model-w.jpg",
    vars: {
      "--primary": "#BA4F7B",
      "--primary-hover": "#A13B65",
      "--primary-shadow": "#BA4F7B30",
      "--primary-ring": "#BA4F7B18",
      "--bg": "#FCF5F8",
      "--bg-grad-1": "#FADCE899",
      "--bg-grad-2": "#F6D2E188",
      "--text": "#3D1829",
      "--soft": "#7C5266",
      "--line": "#F0D8E3",
      "--badge-bg": "#FCE8F0",
      "--badge-text": "#9E3963",
      "--part-bg": "#FBE2EC",
      "--picked-bg": "#FDF0F5",
      "--fields-bg": "#FDF6F9",
      "--submitted-bg": "#FAEFF4",
      "--hover-bg": "#FCEDF3",
      "--hover-border": "#E7ABC4",
      "--keyboard-bg": "#4B1B31",
      "--keyboard-btn": "#662845",
      "--keyboard-border": "#843E5E",
      "--keyboard-hover": "#7D3456",
      "--keys-bg": "#FEF8FB",
      "--keys-hover": "#F8D3E3",
      "--art-bg": "#F3CEDE",
      "--heading": "#9C3761",
      "--choice-num": "#AD4570",
      "--done-bg": "#E2F6EE",
      "--done-text": "#0B704D",
    },
  },
};
