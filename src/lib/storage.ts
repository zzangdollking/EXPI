"use client";

import { useCallback, useEffect, useState } from "react";
import type { AnalysisResult, Experience } from "@/types";

const KEYS = {
  experiences: "expi:experiences",
  results: "expi:results",
  draft: "expi:draft",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장 공간이 가득 찼거나 비공개 모드일 때는 조용히 무시한다.
  }
}

export function newId() {
  return crypto.randomUUID();
}

/** localStorage에 배열을 저장하는 공통 훅. ready가 true가 된 뒤에 렌더링해야 hydration 불일치가 없다. */
function useStoredList<T extends { id: string }>(key: string) {
  const [items, setItems] = useState<T[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(read<T[]>(key, []));
    setReady(true);
  }, [key]);

  const commit = useCallback(
    (updater: (prev: T[]) => T[]) => {
      setItems((prev) => {
        const next = updater(prev);
        write(key, next);
        return next;
      });
    },
    [key],
  );

  return { items, ready, commit };
}

export function useExperiences() {
  const { items, ready, commit } = useStoredList<Experience>(KEYS.experiences);

  const add = useCallback(
    (input: Omit<Experience, "id" | "createdAt">) =>
      commit((prev) => [{ ...input, id: newId(), createdAt: Date.now() }, ...prev]),
    [commit],
  );
  const update = useCallback(
    (id: string, input: Omit<Experience, "id" | "createdAt">) =>
      commit((prev) => prev.map((e) => (e.id === id ? { ...e, ...input } : e))),
    [commit],
  );
  const remove = useCallback(
    (id: string) => commit((prev) => prev.filter((e) => e.id !== id)),
    [commit],
  );

  return { experiences: items, ready, add, update, remove };
}

export function useResults() {
  const { items, ready, commit } = useStoredList<AnalysisResult>(KEYS.results);

  const add = useCallback(
    (result: AnalysisResult) => commit((prev) => [result, ...prev]),
    [commit],
  );
  const remove = useCallback(
    (id: string) => commit((prev) => prev.filter((r) => r.id !== id)),
    [commit],
  );

  return { results: items, ready, add, remove };
}

/** 분석 화면 입력값 임시 저장 */
export interface AnalyzeDraft {
  company: string;
  role: string;
  posting: string;
}

export const emptyDraft: AnalyzeDraft = { company: "", role: "", posting: "" };

export function loadDraft(): AnalyzeDraft {
  return read<AnalyzeDraft>(KEYS.draft, emptyDraft);
}

export function saveDraft(draft: AnalyzeDraft) {
  write(KEYS.draft, draft);
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(KEYS.draft);
  } catch {
    // 무시
  }
}
