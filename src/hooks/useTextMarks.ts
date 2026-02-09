import { useCallback, useEffect, useMemo, useState } from "react";

export type MarkType = "highlight" | "underline";

export type TextMark = {
  id: string;
  start: number;
  end: number;
  type: MarkType;
  color?: string; // for highlight
  note?: string;
  createdAt: number;
};

type StoreShape = Record<string, Record<string, TextMark[]>>; // questionId -> blockKey -> marks

const STORAGE_KEY = "oab_text_marks_v1";

function safeParse(jsonStr: string | null): StoreShape {
  if (!jsonStr) return {};
  try {
    const parsed = JSON.parse(jsonStr) as StoreShape;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export function useTextMarks(questionId: number, blockKey: string, textLength: number) {
  const [store, setStore] = useState<StoreShape>(() => safeParse(localStorage.getItem(STORAGE_KEY)));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }, [store]);

  const marks = useMemo(() => {
    const q = store[String(questionId)] || {};
    return (q[blockKey] || []).slice().sort((a, b) => a.start - b.start);
  }, [store, questionId, blockKey]);

  const setMarks = useCallback(
    (next: TextMark[]) => {
      setStore((prev) => {
        const qKey = String(questionId);
        const q = { ...(prev[qKey] || {}) };
        q[blockKey] = next;
        return { ...prev, [qKey]: q };
      });
    },
    [questionId, blockKey]
  );

  const addMark = useCallback(
    (m: Omit<TextMark, "id" | "createdAt">) => {
      const id = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const start = clamp(Math.min(m.start, m.end), 0, textLength);
      const end = clamp(Math.max(m.start, m.end), 0, textLength);
      if (end <= start) return;
      setMarks([...marks, { ...m, start, end, id, createdAt: Date.now() }]);
    },
    [marks, setMarks, textLength]
  );

  const removeMarksInRange = useCallback(
    (start: number, end: number) => {
      const s = clamp(Math.min(start, end), 0, textLength);
      const e = clamp(Math.max(start, end), 0, textLength);
      setMarks(marks.filter((m) => m.end <= s || m.start >= e));
    },
    [marks, setMarks, textLength]
  );

  const updateMark = useCallback(
    (id: string, patch: Partial<TextMark>) => {
      setMarks(marks.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    },
    [marks, setMarks]
  );

  const removeMarkById = useCallback(
    (id: string) => {
      setMarks(marks.filter((m) => m.id !== id));
    },
    [marks, setMarks]
  );

  return { marks, addMark, removeMarksInRange, updateMark, removeMarkById };
}
