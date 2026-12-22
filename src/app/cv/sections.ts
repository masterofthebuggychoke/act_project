import type { CvSection } from "@/lib/types";

export const CV_SECTIONS: Record<CvSection, { title: string; ko: string; fields: { org: string; period: string } }> = {
  education: { title: "Education", ko: "학력", fields: { org: "학교 / 기관", period: "기간" } },
  research: { title: "Research Experience", ko: "연구 경험", fields: { org: "연구실 / 기관", period: "기간" } },
  skills: { title: "Technical Skills", ko: "기술", fields: { org: "분류 (예: Languages)", period: "숙련도 (선택)" } },
  publications: { title: "Publications", ko: "논문 · 발표", fields: { org: "저자 / 학회·저널", period: "연도" } },
  awards: { title: "Awards & Achievements", ko: "수상 · 성과", fields: { org: "수여 기관", period: "날짜" } },
};
