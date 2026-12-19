"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import LevelBadge from "@/components/LevelBadge";
import StepIndicator from "@/components/StepIndicator";
import TrackedLink from "@/components/TrackedLink";
import { track } from "@/lib/analytics";
import { useResults } from "@/lib/storage";

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { results, ready, remove } = useResults();

  const result = results.find((r) => r.id === id);
  const found = Boolean(result);

  useEffect(() => {
    if (ready && found) track("View Result", { mode: result!.mode });
    // 결과를 처음 확인한 시점에 한 번만 보낸다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, found, id]);

  if (!ready) return null;

  if (!result) {
    return (
      <div className="card text-center">
        <p className="text-muted">분석 결과를 찾을 수 없어요. 이 브라우저에 저장된 결과만 볼 수 있어요.</p>
        <Link href="/analyze" className="btn-primary mt-4">
          새로 분석하기
        </Link>
      </div>
    );
  }

  const expById = new Map(result.experiences.map((e) => [e.id, e]));
  const compById = new Map(result.competencies.map((c) => [c.id, c]));
  const counts = { high: 0, medium: 0, low: 0 };
  result.matches.forEach((m) => (counts[m.level] += 1));

  return (
    <div className="space-y-8">
      <div>
        <StepIndicator current={3} />
        <h1 className="text-2xl font-bold tracking-tight">
          {result.company || "지원 기업"} · {result.role || "직무"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {new Date(result.createdAt).toLocaleDateString("ko-KR")} 분석
        </p>
      </div>

      {result.mode === "demo" && (
        <p className="rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700">
          키워드 기반 <b>데모 분석</b> 결과예요. 실제 의미를 이해하지 못하므로 참고용으로만 봐 주세요.
        </p>
      )}

      <section className="card" aria-label="요약">
        <h2 className="mb-3 font-semibold">한눈에 보기</h2>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg bg-brand-600 py-3 text-white">
            <p className="text-2xl font-bold">{counts.high}</p>
            <p className="text-xs opacity-90">적합도 높음</p>
          </div>
          <div className="rounded-lg bg-brand-100 py-3 text-brand-700">
            <p className="text-2xl font-bold">{counts.medium}</p>
            <p className="text-xs">적합도 보통</p>
          </div>
          <div className="rounded-lg bg-gray-100 py-3 text-gray-500">
            <p className="text-2xl font-bold">{counts.low}</p>
            <p className="text-xs">부족</p>
          </div>
        </div>
      </section>

      {result.highlights.length > 0 && (
        <section aria-label="강조할 경험">
          <h2 className="mb-3 font-semibold">자기소개서·면접에서 강조할 경험</h2>
          <ol className="space-y-3">
            {result.highlights.map((h, i) => {
              const exp = expById.get(h.experienceId);
              if (!exp) return null;
              return (
                <li key={h.experienceId} className="card flex gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-semibold">{exp.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{h.summary}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section aria-label="역량별 연결 결과">
        <h2 className="mb-3 font-semibold">요구 역량별 연결</h2>
        <ul className="space-y-3">
          {result.matches.map((m) => {
            const comp = compById.get(m.competencyId);
            if (!comp) return null;
            return (
              <li key={m.competencyId} className="card space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold">{comp.name}</h3>
                  <LevelBadge level={m.level} />
                </div>

                {comp.evidence && (
                  <p className="rounded-lg bg-surface px-3 py-2 text-sm text-muted">
                    공고 근거: “{comp.evidence}”
                  </p>
                )}

                <p className="text-sm leading-relaxed">{m.reason}</p>

                {m.experienceIds.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {m.experienceIds.map((eid) => {
                      const exp = expById.get(eid);
                      return exp ? (
                        <span
                          key={eid}
                          className="rounded-full border border-brand-100 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700"
                        >
                          {exp.title}
                        </span>
                      ) : null;
                    })}
                  </div>
                )}

                {m.suggestion && (
                  <p className="border-l-2 border-brand-600 pl-3 text-sm text-muted">
                    보완 제안: {m.suggestion}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <div className="flex flex-wrap justify-between gap-2">
        <button
          className="btn-ghost"
          onClick={() => {
            if (window.confirm("이 분석 결과를 삭제할까요?")) {
              track("Delete Result");
              remove(result.id);
              router.push("/analyze");
            }
          }}
        >
          결과 삭제
        </button>
        <div className="flex gap-2">
          <Link href="/experiences" className="btn-secondary">
            경험 수정
          </Link>
          <TrackedLink event="Click Analyze Another" href="/analyze" className="btn-primary">
            다른 기업 분석하기
          </TrackedLink>
        </div>
      </div>
    </div>
  );
}
