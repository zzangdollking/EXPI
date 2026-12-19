"use client";

import { useState } from "react";
import ExperienceForm from "@/components/ExperienceForm";
import StepIndicator from "@/components/StepIndicator";
import TrackedLink from "@/components/TrackedLink";
import { track } from "@/lib/analytics";
import { useExperiences } from "@/lib/storage";

export default function ExperiencesPage() {
  const { experiences, ready, add, update, remove } = useExperiences();
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div>
      <StepIndicator current={1} />

      <h1 className="text-2xl font-bold tracking-tight">나의 경험</h1>
      <p className="mt-2 mb-6 text-muted">
        상황, 내가 한 일, 결과를 2~3문장으로 짧게 적어 주세요. 저장하면 이 브라우저에 보관돼요.
      </p>

      <ExperienceForm
        submitLabel="경험 저장"
        onSubmit={(v) => {
          add(v);
          track("Save Experience", { tag: v.tag, total: experiences.length + 1 });
        }}
      />

      <section className="mt-8" aria-label="저장된 경험">
        <h2 className="mb-3 text-sm font-medium text-muted">
          저장된 경험 {ready ? experiences.length : 0}개
        </h2>

        {ready && experiences.length === 0 && (
          <p className="card text-center text-sm text-muted">아직 저장된 경험이 없어요.</p>
        )}

        <ul className="space-y-3">
          {experiences.map((e) =>
            editingId === e.id ? (
              <li key={e.id}>
                <ExperienceForm
                  initial={{ title: e.title, description: e.description, tag: e.tag }}
                  submitLabel="수정 완료"
                  onSubmit={(v) => {
                    update(e.id, v);
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            ) : (
              <li key={e.id} className="card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
                      {e.tag}
                    </span>
                    <h3 className="mt-2 font-semibold">{e.title}</h3>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button className="btn-ghost" onClick={() => setEditingId(e.id)}>
                      수정
                    </button>
                    <button
                      className="btn-ghost"
                      onClick={() => {
                        if (window.confirm("이 경험을 삭제할까요?")) remove(e.id);
                      }}
                    >
                      삭제
                    </button>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted">
                  {e.description}
                </p>
              </li>
            ),
          )}
        </ul>
      </section>

      <div className="mt-10 flex justify-end">
        {ready && experiences.length > 0 ? (
          <TrackedLink event="Click Go Analyze" href="/analyze" className="btn-primary">
            다음: 기업 공고 분석
          </TrackedLink>
        ) : (
          <button className="btn-primary" disabled>
            경험을 1개 이상 저장해 주세요
          </button>
        )}
      </div>
    </div>
  );
}
