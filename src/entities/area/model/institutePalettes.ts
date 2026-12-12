export type InstitutePalette = {
  watermark: string;
  /** Насыщенный точечный акцент из официального цвета института (только для тонких маркеров 3–4px) */
  accent: string;
  /** Спокойная воздушная вуаль капсулы — деликатный оттенок поверх светлого фона страницы */
  veilBg: string;
  /** Лёгкий акцентный тон в правом верхнем углу капсулы и на мобильном экране */
  veilStrongBg: string;
  /** Читаемый спокойный оттенок текста внутри углового шильдика института */
  signColor: string;
  signMobileColor: string;
  /** Тонкий контур полупрозрачного шильдика в покое */
  signRing: string;
  /** Глубокий оттенок в тоне института при наведении/фокусе на шильдик */
  pillInk: string;
  /** Подложка «Общего конкурса» */
  contestBg: string;
  contestMobileBg: string;
  cardRing: string;
  contestRing: string;
};

export const INSTITUTE_PALETTES: Record<string, InstitutePalette> = {
  ИМИТ: {
    watermark: "ИМИТ",
    accent: "#eab808",
    veilBg: "#fbfaf3",
    veilStrongBg: "#f9f5e3",
    signColor: "#8a6d14",
    signMobileColor: "#7e6310",
    signRing: "rgb(150 112 0 / 16%)",
    pillInk: "#5e4700",
    contestBg: "#f5f0da",
    contestMobileBg: "#f3ecd1",
    cardRing: "rgb(130 98 0 / 7%)",
    contestRing: "rgb(130 98 0 / 11%)",
  },
  ФТИ: {
    watermark: "ФТИ",
    accent: "#583082",
    veilBg: "#f7f5fb",
    veilStrongBg: "#f2eef9",
    signColor: "#634685",
    signMobileColor: "#5a3e7c",
    signRing: "rgb(88 48 130 / 15%)",
    pillInk: "#3f245e",
    contestBg: "#ece6f6",
    contestMobileBg: "#e8e0f4",
    cardRing: "rgb(88 48 130 / 7%)",
    contestRing: "rgb(88 48 130 / 11%)",
  },
  ИЕН: {
    watermark: "ИЕН",
    accent: "#42843c",
    veilBg: "#f4f8f4",
    veilStrongBg: "#edf4ed",
    signColor: "#3d7038",
    signMobileColor: "#356630",
    signRing: "rgb(66 132 60 / 16%)",
    pillInk: "#234e1f",
    contestBg: "#e6f0e5",
    contestMobileBg: "#e1ece0",
    cardRing: "rgb(54 112 48 / 7%)",
    contestRing: "rgb(54 112 48 / 11%)",
  },
  ИЭУ: {
    watermark: "ИЭУ",
    accent: "#c61e24",
    veilBg: "#fbf5f5",
    veilStrongBg: "#f8eeee",
    signColor: "#983a3d",
    signMobileColor: "#8e3336",
    signRing: "rgb(180 40 45 / 15%)",
    pillInk: "#7a1c1f",
    contestBg: "#f4e6e6",
    contestMobileBg: "#f1e0e0",
    cardRing: "rgb(160 40 44 / 7%)",
    contestRing: "rgb(160 40 44 / 11%)",
  },
  ИФМКК: {
    watermark: "ИФМКК",
    accent: "#de7e24",
    veilBg: "#fbf7f3",
    veilStrongBg: "#f8f0e8",
    signColor: "#965922",
    signMobileColor: "#8b511c",
    signRing: "rgb(184 100 22 / 16%)",
    pillInk: "#753e0c",
    contestBg: "#f5eae0",
    contestMobileBg: "#f2e4d7",
    cardRing: "rgb(166 90 18 / 7%)",
    contestRing: "rgb(166 90 18 / 11%)",
  },
  ИИМОСТ: {
    watermark: "ИИМОСТ",
    accent: "#36b4a2",
    veilBg: "#f3f9f8",
    veilStrongBg: "#ebf5f3",
    signColor: "#28796d",
    signMobileColor: "#226f64",
    signRing: "rgb(40 144 128 / 16%)",
    pillInk: "#15584e",
    contestBg: "#e3f0ee",
    contestMobileBg: "#dcece9",
    cardRing: "rgb(32 128 114 / 7%)",
    contestRing: "rgb(32 128 114 / 11%)",
  },
  Право: {
    watermark: "ПРАВО",
    accent: "#363d46",
    veilBg: "#f3f5f8",
    veilStrongBg: "#eceff4",
    signColor: "#4f5b69",
    signMobileColor: "#465260",
    signRing: "rgb(54 61 70 / 15%)",
    pillInk: "#252d37",
    contestBg: "#e5e9f0",
    contestMobileBg: "#dfe4ec",
    cardRing: "rgb(46 56 68 / 7.5%)",
    contestRing: "rgb(46 56 68 / 11.5%)",
  },
};

export const FALLBACK_INSTITUTE_PALETTE: InstitutePalette = {
  watermark: "ВОЛГУ",
  accent: "#0d4272",
  veilBg: "#f4f7fa",
  veilStrongBg: "#ecf1f7",
  signColor: "#355a82",
  signMobileColor: "#2d5178",
  signRing: "rgb(13 66 114 / 15%)",
  pillInk: "#0d4272",
  contestBg: "#e6edf5",
  contestMobileBg: "#dfe8f2",
  cardRing: "rgb(13 66 114 / 7.5%)",
  contestRing: "rgb(13 66 114 / 11%)",
};

export function getInstitutePalette(id: string | null | undefined): InstitutePalette | undefined {
  if (!id || !Object.hasOwn(INSTITUTE_PALETTES, id)) return undefined;
  return INSTITUTE_PALETTES[id];
}
