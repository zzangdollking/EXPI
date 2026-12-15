import { NextResponse } from "next/server";
import { demoMatch } from "@/lib/demo";
import { askJson, hasApiKey } from "@/lib/llm";
import type { AnalysisMode, Highlight, Match, MatchLevel } from "@/types";

interface InCompetency {
  id: string;
  name: string;
  evidence: string;
}
interface InExperience {
  id: string;
  title: string;
  description: string;
  tag?: string;
}

const LEVELS: MatchLevel[] = ["high", "medium", "low"];

const SYSTEM = `당신은 취업 컨설턴트입니다.
지원자의 경험과 기업의 요구 역량을 연결하세요.
규칙:
- 경험에 적힌 내용만 근거로 삼고, 없는 사실을 지어내지 마세요.
- 요구 역량마다 정확히 하나의 match를 만드세요.
- level: 경험이 역량을 충분히 보여주면 "high", 일부만 보여주면 "medium", 없으면 "low".
- experienceIds: 연결되는 경험 id 목록 (없으면 빈 배열).
- reason: 왜 연결되는지(또는 왜 부족한지) 한 문장.
- suggestion: level이 "low"일 때만, 어떤 경험을 보완하면 좋을지 한 문장.
- highlights: 자기소개서와 면접에서 강조할 경험 최대 3개. summary에는 어떤 역량의 근거로 쓸지 한 문장.
반드시 아래 JSON 형식으로만 답하세요.
{"matches":[{"competencyId":"","level":"","experienceIds":[],"reason":"","suggestion":""}],"highlights":[{"experienceId":"","summary":""}]}`;

export async function POST(req: Request) {
  let body: { competencies?: InCompetency[]; experiences?: InExperience[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const competencies = (body.competencies ?? []).filter((c) => c?.id && c?.name?.trim());
  const experiences = (body.experiences ?? []).filter((e) => e?.id && e?.title?.trim());

  if (competencies.length === 0 || competencies.length > 12) {
    return NextResponse.json({ error: "요구 역량은 1~12개여야 합니다." }, { status: 400 });
  }
  if (experiences.length === 0 || experiences.length > 30) {
    return NextResponse.json({ error: "경험은 1~30개여야 합니다." }, { status: 400 });
  }

  if (!hasApiKey()) {
    return NextResponse.json({
      mode: "demo" satisfies AnalysisMode,
      ...demoMatch(competencies, experiences),
    });
  }

  try {
    const data = await askJson<{ matches?: Partial<Match>[]; highlights?: Highlight[] }>(
      SYSTEM,
      `[요구 역량]\n${JSON.stringify(competencies)}\n\n[지원자 경험]\n${JSON.stringify(experiences)}`,
    );

    const expIds = new Set(experiences.map((e) => e.id));
    const byId = new Map((data.matches ?? []).map((m) => [m.competencyId, m]));

    // 모든 요구 역량에 결과가 있도록 보정하고, 존재하지 않는 경험 id는 제거한다.
    const matches: Match[] = competencies.map((c) => {
      const m = byId.get(c.id);
      const experienceIds = (m?.experienceIds ?? []).filter((id) => expIds.has(id));
      const level: MatchLevel =
        m?.level && LEVELS.includes(m.level) && experienceIds.length > 0 ? m.level : "low";
      return {
        competencyId: c.id,
        level,
        experienceIds: level === "low" ? [] : experienceIds,
        reason: m?.reason?.trim() || "연결되는 경험을 찾지 못했습니다.",
        suggestion:
          level === "low"
            ? m?.suggestion?.trim() || "이 역량을 보여줄 경험을 하나 더 적어 보세요."
            : undefined,
      };
    });

    const highlights = (data.highlights ?? [])
      .filter((h) => expIds.has(h.experienceId))
      .slice(0, 3);

    return NextResponse.json({ mode: "ai" satisfies AnalysisMode, matches, highlights });
  } catch {
    return NextResponse.json(
      { error: "분석 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 502 },
    );
  }
}
