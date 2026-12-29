export type ModelId = "V";

export interface ThemePalette {
  id: ModelId;
  code: string;
  arabicName: string;
  paletteName: string;
  subtitle: string;
  image: string;
  vars: Record<string, string>;
}

export const MODEL_ORDER: ModelId[] = ["V"];

export const THEMES: Record<ModelId, ThemePalette> = {
  V: {
    id: "V",
    code: "Pattern V",
    arabicName: "النموذج V",
    paletteName: "Rose Gold Glow",
    subtitle: "الوحدات 1–4 + التناسب",
    image: "./images/model-v.jpg",
    vars: {
      "--primary": "#C37B70",
      "--primary-hover": "#AC655B",
      "--primary-shadow": "#C37B7030",
      "--primary-ring": "#C37B7018",
      "--bg": "#FDF8F6",
      "--bg-grad-1": "#F8E3DC99",
      "--bg-grad-2": "#F4D9D088",
      "--text": "#3B2320",
      "--soft": "#7A5E5A",
      "--line": "#EFE0DA",
      "--badge-bg": "#FAEDE8",
      "--badge-text": "#A65F54",
      "--part-bg": "#F8E7E1",
      "--picked-bg": "#FCF2EE",
      "--fields-bg": "#FCF6F4",
      "--submitted-bg": "#F9EFEA",
      "--hover-bg": "#FAF0EC",
      "--hover-border": "#E4BCB4",
      "--keyboard-bg": "#472A26",
      "--keyboard-btn": "#5F3B36",
      "--keyboard-border": "#7A524C",
      "--keyboard-hover": "#744943",
      "--keys-bg": "#FEFAF8",
      "--keys-hover": "#F5DDD5",
      "--art-bg": "#F2D7CE",
      "--heading": "#A55D52",
      "--choice-num": "#B0695E",
      "--done-bg": "#E2F6EE",
      "--done-text": "#0C704D",
    },
  },
};
