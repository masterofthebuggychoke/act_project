export const COMPASS_SECTIONS = [
  { key: "turning-points", en: "Turning Points", ko: "내 삶의 전환점" },
  { key: "values", en: "What I Value", ko: "내 삶의 가치" },
] as const;

export const sectionLabel = (key: string) => COMPASS_SECTIONS.find((s) => s.key === key) ?? { key, en: key, ko: key };
