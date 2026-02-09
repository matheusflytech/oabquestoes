import { useState, useCallback, useEffect } from "react";

export interface QuestionProgress {
  questionId: number;
  subjectId: string;
  selectedOption: string;
  correct: boolean;
  flagged: boolean;
  note: string;
  highlights: string[]; // stored as "letter:text" pairs
  answeredAt: string;
}

const STORAGE_KEY = "oab-progress";

function loadProgress(): Record<number, QuestionProgress> {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

function saveProgress(progress: Record<number, QuestionProgress>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function useProgress() {
  const [progress, setProgress] = useState<Record<number, QuestionProgress>>(loadProgress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const answerQuestion = useCallback((questionId: number, subjectId: string, selectedOption: string, correct: boolean) => {
    setProgress(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        subjectId,
        selectedOption,
        correct,
        flagged: prev[questionId]?.flagged || false,
        note: prev[questionId]?.note || "",
        highlights: prev[questionId]?.highlights || [],
        answeredAt: new Date().toISOString(),
      }
    }));
  }, []);

  const toggleFlag = useCallback((questionId: number, subjectId: string) => {
    setProgress(prev => {
      const existing = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          questionId,
          subjectId,
          selectedOption: existing?.selectedOption || "",
          correct: existing?.correct || false,
          flagged: !existing?.flagged,
          note: existing?.note || "",
          highlights: existing?.highlights || [],
          answeredAt: existing?.answeredAt || new Date().toISOString(),
        }
      };
    });
  }, []);

  const setNote = useCallback((questionId: number, subjectId: string, note: string) => {
    setProgress(prev => {
      const existing = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          questionId,
          subjectId,
          selectedOption: existing?.selectedOption || "",
          correct: existing?.correct || false,
          flagged: existing?.flagged || false,
          note,
          highlights: existing?.highlights || [],
          answeredAt: existing?.answeredAt || new Date().toISOString(),
        }
      };
    });
  }, []);

  const toggleHighlight = useCallback((questionId: number, subjectId: string, highlight: string) => {
    setProgress(prev => {
      const existing = prev[questionId];
      const currentHighlights = existing?.highlights || [];
      const newHighlights = currentHighlights.includes(highlight)
        ? currentHighlights.filter(h => h !== highlight)
        : [...currentHighlights, highlight];
      return {
        ...prev,
        [questionId]: {
          questionId,
          subjectId,
          selectedOption: existing?.selectedOption || "",
          correct: existing?.correct || false,
          flagged: existing?.flagged || false,
          note: existing?.note || "",
          highlights: newHighlights,
          answeredAt: existing?.answeredAt || new Date().toISOString(),
        }
      };
    });
  }, []);

  const getSubjectStats = useCallback((subjectId: string) => {
    const entries = Object.values(progress).filter(p => p.subjectId === subjectId && p.selectedOption);
    const total = entries.length;
    const correct = entries.filter(p => p.correct).length;
    const wrong = total - correct;
    return { total, correct, wrong };
  }, [progress]);

  const getQuestionProgress = useCallback((questionId: number) => {
    return progress[questionId] || null;
  }, [progress]);

  const getAllProgress = useCallback(() => {
    return Object.values(progress);
  }, [progress]);

  const resetProgress = useCallback(() => {
    setProgress({});
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    progress,
    answerQuestion,
    toggleFlag,
    setNote,
    toggleHighlight,
    getSubjectStats,
    getQuestionProgress,
    getAllProgress,
    resetProgress,
  };
}
