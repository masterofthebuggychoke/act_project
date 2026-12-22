export const COMPASS_SECTIONS = [
  { key: "life", en: "The Life I Want to Live", ko: "내가 살아가고 싶은 삶의 모습" },
  { key: "person", en: "The Person I Want to Become", ko: "내가 되고 싶은 사람" },
  { key: "values", en: "What I Hold Dear", ko: "내가 중요하게 생각하는 가치" },
  { key: "vocation", en: "Work & Scholarship", ko: "직업적 · 학문적 목표" },
  { key: "relationships", en: "People & Personal Life", ko: "인간관계와 개인적인 삶에 대한 방향성" },
  { key: "future", en: "To My Future Self", ko: "미래의 나에게 기대하는 모습" },
] as const;

export const sectionLabel = (key: string) => COMPASS_SECTIONS.find((s) => s.key === key) ?? { key, en: key, ko: key };
