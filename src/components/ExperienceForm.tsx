"use client";

import { useState } from "react";
import {
  EXPERIENCE_TAGS,
  MAX_EXPERIENCE_LENGTH,
  type Experience,
  type ExperienceTag,
} from "@/types";

type Values = Pick<Experience, "title" | "description" | "tag">;

interface Props {
  initial?: Values;
  submitLabel: string;
  onSubmit: (values: Values) => void;
  onCancel?: () => void;
}

const empty: Values = { title: "", description: "", tag: "프로젝트" };

export default function ExperienceForm({ initial, submitLabel, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<Values>(initial ?? empty);

  const title = values.title.trim();
  const description = values.description.trim();
  const valid = title.length > 0 && description.length > 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    onSubmit({ ...values, title, description });
    if (!initial) setValues(empty);
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <div>
          <label htmlFor="exp-title" className="label">제목</label>
          <input
            id="exp-title"
            className="input"
            placeholder="예) 동아리 앱 서비스 기획"
            maxLength={60}
            value={values.title}
            onChange={(e) => setValues({ ...values, title: e.target.value })}
          />
        </div>
        <div>
          <label htmlFor="exp-tag" className="label">유형</label>
          <select
            id="exp-tag"
            className="input"
            value={values.tag}
            onChange={(e) => setValues({ ...values, tag: e.target.value as ExperienceTag })}
          >
            {EXPERIENCE_TAGS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="exp-desc" className="label">내용</label>
        <textarea
          id="exp-desc"
          className="input min-h-28 resize-y"
          placeholder="상황 → 내가 한 일 → 결과 순서로 2~3문장만 적어 보세요."
          maxLength={MAX_EXPERIENCE_LENGTH}
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
        />
        <p className="mt-1 text-right text-xs text-muted">
          {values.description.length}/{MAX_EXPERIENCE_LENGTH}
        </p>
      </div>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            취소
          </button>
        )}
        <button type="submit" className="btn-primary" disabled={!valid}>
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
