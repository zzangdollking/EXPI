import type { Competency, Highlight, Match, MatchLevel } from "@/types";

/**
 * API 키가 없을 때 쓰는 키워드 기반 데모 분석.
 * 의미를 이해하지 못하고 단어 겹침만 보므로 정확도가 낮다.
 */

const CUE = /(역량|능력|경험|우대|필수|가능|이해|지식|숙련|커뮤니케이션|협업|분석|기획|개발|설계|운영)/;

function clean(line: string) {
  return line.replace(/^[\s\-•·*▶■□●○\d.)]+/, "").trim();
}

export function demoCompetencies(posting: string): Competency[] {
  const lines = posting
    .split(/\n|(?<=[.。])\s+/)
    .map(clean)
    .filter((l) => l.length >= 6 && l.length <= 120);

  const picked = lines.filter((l) => CUE.test(l)).slice(0, 8);
  const source = picked.length >= 3 ? picked : lines.slice(0, 6);

  return source.map((line, i) => ({
    id: `c${i + 1}`,
    name: line.length > 28 ? `${line.slice(0, 28)}…` : line,
    evidence: line,
  }));
}

function tokens(text: string) {
  return new Set(
    text
      .toLowerCase()
      .split(/[^0-9a-z가-힣]+/)
      .filter((t) => t.length >= 2),
  );
}

function overlap(a: Set<string>, b: Set<string>) {
  let n = 0;
  a.forEach((t) => {
    if (b.has(t)) n += 1;
  });
  return n;
}

interface ExpLike {
  id: string;
  title: string;
  description: string;
}

export function demoMatch(
  competencies: Competency[],
  experiences: ExpLike[],
): { matches: Match[]; highlights: Highlight[] } {
  const expTokens = experiences.map((e) => ({
    exp: e,
    tokens: tokens(`${e.title} ${e.description}`),
  }));

  const usage = new Map<string, number>();

  const matches: Match[] = competencies.map((c) => {
    const cTokens = tokens(`${c.name} ${c.evidence}`);
    const scored = expTokens
      .map(({ exp, tokens: t }) => ({ exp, score: overlap(cTokens, t) }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score);

    const top = scored.slice(0, 2);
    const best = top[0]?.score ?? 0;
    const level: MatchLevel = best >= 3 ? "high" : best >= 1 ? "medium" : "low";

    top.forEach(({ exp }) => usage.set(exp.id, (usage.get(exp.id) ?? 0) + 1));

    return {
      competencyId: c.id,
      level,
      experienceIds: top.map((s) => s.exp.id),
      reason:
        top.length > 0
          ? `"${top[0].exp.title}" 경험에 이 역량과 겹치는 표현이 있습니다. (데모 분석)`
          : "겹치는 표현이 있는 경험을 찾지 못했습니다. (데모 분석)",
      suggestion:
        level === "low"
          ? "이 역량을 보여줄 수 있는 경험을 하나 더 적어 보세요."
          : undefined,
    };
  });

  const highlights: Highlight[] = [...usage.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([experienceId, count]) => ({
      experienceId,
      summary: `요구 역량 ${count}개와 연결되는 경험입니다.`,
    }));

  return { matches, highlights };
}
