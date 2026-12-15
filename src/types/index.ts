export const EXPERIENCE_TAGS = [
  "직무",
  "프로젝트",
  "인턴",
  "동아리",
  "대외활동",
  "기타",
] as const;

export type ExperienceTag = (typeof EXPERIENCE_TAGS)[number];

export const MAX_EXPERIENCE_LENGTH = 300;

export interface Experience {
  id: string;
  title: string;
  description: string;
  tag: ExperienceTag;
  createdAt: number;
}

export interface Competency {
  id: string;
  name: string;
  /** 공고 안에서 근거가 된 문장 */
  evidence: string;
}

export type MatchLevel = "high" | "medium" | "low";

export interface Match {
  competencyId: string;
  level: MatchLevel;
  experienceIds: string[];
  reason: string;
  /** 부족한 역량에 대한 보완 제안 */
  suggestion?: string;
}

export interface Highlight {
  experienceId: string;
  summary: string;
}

/** 분석 mode: ai = LLM 분석, demo = 키워드 기반 데모 분석 */
export type AnalysisMode = "ai" | "demo";

export interface AnalysisResult {
  id: string;
  company: string;
  role: string;
  createdAt: number;
  mode: AnalysisMode;
  competencies: Competency[];
  matches: Match[];
  highlights: Highlight[];
  /** 분석 시점의 경험 스냅샷 (이후 경험을 수정/삭제해도 결과가 유지되도록) */
  experiences: Experience[];
}
