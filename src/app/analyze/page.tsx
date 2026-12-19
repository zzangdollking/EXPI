"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CompetencyEditor from "@/components/CompetencyEditor";
import StepIndicator from "@/components/StepIndicator";
import { track } from "@/lib/analytics";
import {
  clearDraft,
  emptyDraft,
  loadDraft,
  newId,
  saveDraft,
  useExperiences,
  useResults,
} from "@/lib/storage";
import type { AnalysisMode, AnalysisResult, Competency, Highlight, Match } from "@/types";

const MIN_POSTING = 50;
const MAX_POSTING = 8000;

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error || "요청에 실패했습니다.");
  return data as T;
}

export default function AnalyzePage() {
  const router = useRouter();
  const { experiences, ready } = useExperiences();
  const { add: addResult } = useResults();

  const [draft, setDraft] = useState(emptyDraft);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [competencies, setCompetencies] = useState<Competency[] | null>(null);
  const [mode, setMode] = useState<AnalysisMode>("ai");
  const [loading, setLoading] = useState<"extract" | "match" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft(loadDraft());
    setDraftLoaded(true);
  }, []);

  useEffect(() => {
    if (draftLoaded) saveDraft(draft);
  }, [draft, draftLoaded]);

  const postingLength = draft.posting.trim().length;
  const canExtract = postingLength >= MIN_POSTING && postingLength <= MAX_POSTING;

  async function extract() {
    setError("");
    setLoading("extract");
    try {
      const data = await postJson<{ mode: AnalysisMode; competencies: Competency[] }>(
        "/api/competencies",
        draft,
      );
      setMode(data.mode);
      setCompetencies(data.competencies);
      track("Extract Competencies", { mode: data.mode, count: data.competencies.length });
    } catch (e) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(null);
    }
  }

  async function match() {
    if (!competencies) return;
    const confirmed = competencies
      .map((c) => ({ ...c, name: c.name.trim() }))
      .filter((c) => c.name);
    if (confirmed.length === 0) {
      setError("요구 역량을 1개 이상 남겨 주세요.");
      return;
    }

    setError("");
    setLoading("match");
    try {
      const data = await postJson<{
        mode: AnalysisMode;
        matches: Match[];
        highlights: Highlight[];
      }>("/api/match", {
        competencies: confirmed,
        experiences: experiences.map(({ id, title, description, tag }) => ({
          id,
          title,
          description,
          tag,
        })),
      });

      const result: AnalysisResult = {
        id: newId(),
        company: draft.company.trim(),
        role: draft.role.trim(),
        createdAt: Date.now(),
        mode: data.mode,
        competencies: confirmed,
        matches: data.matches,
        highlights: data.highlights,
        experiences,
      };
      addResult(result);
      clearDraft();
      track("Run Match", {
        mode: data.mode,
        competencies: confirmed.length,
        experiences: experiences.length,
      });
      router.push(`/result/${result.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류가 발생했습니다.");
      setLoading(null);
    }
  }

  if (ready && experiences.length === 0) {
    return (
      <div className="card text-center">
        <p className="text-muted">분석하려면 먼저 경험을 1개 이상 적어 주세요.</p>
        <Link href="/experiences" className="btn-primary mt-4">
          경험 작성하러 가기
        </Link>
      </div>
    );
  }

  return (
    <div>
      <StepIndicator current={2} />

      <h1 className="text-2xl font-bold tracking-tight">기업 요구 역량 분석</h1>
      <p className="mt-2 mb-6 text-muted">
        지원하려는 채용 공고를 붙여넣으면 핵심 요구 역량을 정리해 드려요.
      </p>

      {!competencies ? (
        <div className="card space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="company" className="label">기업명</label>
              <input
                id="company"
                className="input"
                placeholder="예) 엑스피컴퍼니"
                maxLength={60}
                value={draft.company}
                onChange={(e) => setDraft({ ...draft, company: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="role" className="label">직무명</label>
              <input
                id="role"
                className="input"
                placeholder="예) 서비스 기획"
                maxLength={60}
                value={draft.role}
                onChange={(e) => setDraft({ ...draft, role: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label htmlFor="posting" className="label">채용 공고 내용</label>
            <textarea
              id="posting"
              className="input min-h-56 resize-y"
              placeholder="주요 업무, 자격 요건, 우대 사항 등 공고 본문을 붙여넣어 주세요."
              maxLength={MAX_POSTING}
              value={draft.posting}
              onChange={(e) => setDraft({ ...draft, posting: e.target.value })}
            />
            <p className="mt-1 flex justify-between text-xs text-muted">
              <span>
                {postingLength > 0 && postingLength < MIN_POSTING
                  ? `${MIN_POSTING}자 이상 입력해 주세요.`
                  : "회사 내부 정보나 개인정보는 빼고 붙여넣어 주세요."}
              </span>
              <span>
                {postingLength}/{MAX_POSTING}
              </span>
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button className="btn-primary" disabled={!canExtract || loading !== null} onClick={extract}>
              {loading === "extract" ? "분석 중…" : "요구 역량 분석하기"}
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {mode === "demo" && (
            <p className="rounded-lg bg-brand-50 px-4 py-3 text-sm text-brand-700">
              API 키가 없어 키워드 기반 <b>데모 분석</b>으로 동작 중이에요. 정확도가 낮을 수 있으니
              아래 역량을 직접 다듬어 주세요.
            </p>
          )}

          <div>
            <h2 className="mb-1 font-semibold">
              {draft.company || "지원 기업"} · {draft.role || "직무"}
            </h2>
            <p className="mb-3 text-sm text-muted">
              추출된 요구 역량이에요. 이름을 고치거나 삭제·추가한 뒤 확정해 주세요.
            </p>
            <CompetencyEditor competencies={competencies} onChange={setCompetencies} />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <div className="flex justify-between">
            <button
              className="btn-secondary"
              disabled={loading !== null}
              onClick={() => {
                setCompetencies(null);
                setError("");
              }}
            >
              공고 다시 입력
            </button>
            <button className="btn-primary" disabled={loading !== null} onClick={match}>
              {loading === "match" ? "연결 중…" : "경험과 연결하기"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
