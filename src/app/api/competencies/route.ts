import { NextResponse } from "next/server";
import { demoCompetencies } from "@/lib/demo";
import { askJson, hasApiKey } from "@/lib/llm";
import type { AnalysisMode, Competency } from "@/types";

const MIN_POSTING = 50;
const MAX_POSTING = 8000;

const SYSTEM = `당신은 채용 공고를 분석하는 채용 전문가입니다.
공고에서 지원자에게 요구하는 핵심 역량을 5~8개 뽑으세요.
- name: 15자 안팎의 짧은 역량 이름
- evidence: 공고 본문에 실제로 있는 문장을 그대로 인용 (없는 내용을 지어내지 말 것)
반드시 아래 JSON 형식으로만 답하세요.
{"competencies":[{"name":"...","evidence":"..."}]}`;

export async function POST(req: Request) {
  let body: { company?: string; role?: string; posting?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const posting = (body.posting ?? "").trim();
  const company = (body.company ?? "").trim().slice(0, 100);
  const role = (body.role ?? "").trim().slice(0, 100);

  if (posting.length < MIN_POSTING) {
    return NextResponse.json(
      { error: `공고 내용이 너무 짧습니다. ${MIN_POSTING}자 이상 붙여넣어 주세요.` },
      { status: 400 },
    );
  }
  if (posting.length > MAX_POSTING) {
    return NextResponse.json(
      { error: `공고 내용은 ${MAX_POSTING}자 이내로 입력해 주세요.` },
      { status: 400 },
    );
  }

  if (!hasApiKey()) {
    return NextResponse.json({
      mode: "demo" satisfies AnalysisMode,
      competencies: demoCompetencies(posting),
    });
  }

  try {
    const data = await askJson<{ competencies?: { name?: string; evidence?: string }[] }>(
      SYSTEM,
      `기업: ${company || "미입력"}\n직무: ${role || "미입력"}\n\n[공고 본문]\n${posting}`,
    );

    const competencies: Competency[] = (data.competencies ?? [])
      .filter((c) => c.name && c.name.trim())
      .slice(0, 8)
      .map((c, i) => ({
        id: `c${i + 1}`,
        name: c.name!.trim(),
        evidence: (c.evidence ?? "").trim(),
      }));

    if (competencies.length === 0) {
      return NextResponse.json(
        { error: "공고에서 요구 역량을 찾지 못했습니다. 공고 내용을 확인해 주세요." },
        { status: 422 },
      );
    }

    return NextResponse.json({ mode: "ai" satisfies AnalysisMode, competencies });
  } catch {
    return NextResponse.json(
      { error: "분석 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 502 },
    );
  }
}
