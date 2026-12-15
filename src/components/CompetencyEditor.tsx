"use client";

import { newId } from "@/lib/storage";
import type { Competency } from "@/types";

interface Props {
  competencies: Competency[];
  onChange: (next: Competency[]) => void;
}

const MAX = 12;

export default function CompetencyEditor({ competencies, onChange }: Props) {
  function update(id: string, patch: Partial<Competency>) {
    onChange(competencies.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  return (
    <div className="space-y-3">
      {competencies.map((c, i) => (
        <div key={c.id} className="card space-y-2 !p-4">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">
              {i + 1}
            </span>
            <input
              aria-label={`요구 역량 ${i + 1}`}
              className="input !py-1.5 font-medium"
              value={c.name}
              maxLength={60}
              onChange={(e) => update(c.id, { name: e.target.value })}
            />
            <button
              type="button"
              className="btn-ghost shrink-0"
              onClick={() => onChange(competencies.filter((x) => x.id !== c.id))}
            >
              삭제
            </button>
          </div>
          {c.evidence && (
            <p className="rounded-lg bg-surface px-3 py-2 text-sm leading-relaxed text-muted">
              공고 근거: “{c.evidence}”
            </p>
          )}
        </div>
      ))}

      <button
        type="button"
        className="btn-secondary w-full"
        disabled={competencies.length >= MAX}
        onClick={() => onChange([...competencies, { id: newId(), name: "", evidence: "" }])}
      >
        + 역량 직접 추가
      </button>
    </div>
  );
}
