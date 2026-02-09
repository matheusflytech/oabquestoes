import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Highlighter, Underline, Undo2, Redo2, X, PencilLine } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTextMarks, TextMark } from "@/hooks/useTextMarks";

const COLORS = [
  "#d4b106", // amarelo
  "#d46b08", // laranja
  "#cf1322", // vermelho
  "#096dd9", // azul
  "#722ed1", // roxo
  "#8c8c8c", // cinza
] as const;

function getOffsets(container: HTMLElement, range: Range): { start: number; end: number } | null {
  // Only accept selections fully inside container
  if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) return null;

  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null);
  let current: Node | null = walker.nextNode();
  let index = 0;
  let start: number | null = null;
  let end: number | null = null;

  while (current) {
    const text = current.textContent || "";
    if (current === range.startContainer) start = index + range.startOffset;
    if (current === range.endContainer) end = index + range.endOffset;
    index += text.length;
    current = walker.nextNode();
  }

  if (start === null || end === null) return null;
  return { start, end };
}

function segmentText(text: string, marks: TextMark[]) {
  const sorted = marks.slice().sort((a, b) => a.start - b.start);
  const segments: Array<{ text: string; mark?: TextMark }> = [];
  let cursor = 0;

  for (const m of sorted) {
    if (m.end <= cursor) continue;
    if (m.start > cursor) segments.push({ text: text.slice(cursor, m.start) });
    const s = Math.max(cursor, m.start);
    const e = Math.min(text.length, m.end);
    segments.push({ text: text.slice(s, e), mark: m });
    cursor = e;
  }

  if (cursor < text.length) segments.push({ text: text.slice(cursor) });
  return segments;
}

export default function MarkedText({
  questionId,
  blockKey,
  text,
  className = "",
}: {
  questionId: number;
  blockKey: string;
  text: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { marks, addMark, removeMarksInRange, updateMark, removeMarkById } = useTextMarks(
    questionId,
    blockKey,
    text.length
  );

  const [selection, setSelection] = useState<{ start: number; end: number; x: number; y: number } | null>(null);
  const [activeColor, setActiveColor] = useState<(typeof COLORS)[number]>(COLORS[0]);
  const [undoStack, setUndoStack] = useState<TextMark[][]>([]);
  const [redoStack, setRedoStack] = useState<TextMark[][]>([]);

  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteTarget, setNoteTarget] = useState<TextMark | null>(null);

  const segments = useMemo(() => segmentText(text, marks), [text, marks]);

  const pushHistory = (nextUndo: TextMark[]) => {
    setUndoStack((prev) => [...prev, nextUndo]);
    setRedoStack([]);
  };

  const clearSelection = () => {
    setSelection(null);
    const sel = window.getSelection();
    sel?.removeAllRanges();
  };

  const onMouseUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) {
      setSelection(null);
      return;
    }
    const r = sel.getRangeAt(0);
    if (r.collapsed) {
      setSelection(null);
      return;
    }
    const container = containerRef.current;
    if (!container) return;
    const offsets = getOffsets(container, r);
    if (!offsets) {
      setSelection(null);
      return;
    }
    const rect = r.getBoundingClientRect();
    setSelection({ start: offsets.start, end: offsets.end, x: rect.left + rect.width / 2, y: rect.top - 10 });
  };

  useEffect(() => {
    const onDocDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("[data-mark-toolbar]") || t.closest("[data-mark-container]")) return;
      clearSelection();
    };
    document.addEventListener("mousedown", onDocDown);
    return () => document.removeEventListener("mousedown", onDocDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleHighlight = () => {
    if (!selection) return;
    pushHistory(marks);
    addMark({ start: selection.start, end: selection.end, type: "highlight", color: activeColor });
    clearSelection();
  };

  const handleUnderline = () => {
    if (!selection) return;
    pushHistory(marks);
    addMark({ start: selection.start, end: selection.end, type: "underline" });
    clearSelection();
  };

  const handleRemove = () => {
    if (!selection) return;
    pushHistory(marks);
    removeMarksInRange(selection.start, selection.end);
    clearSelection();
  };

  const undo = () => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev.slice();
      const last = next.pop()!;
      setRedoStack((r) => [...r, marks]);
      // restore
      last && updateAll(last);
      return next;
    });
  };

  const redo = () => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev.slice();
      const last = next.pop()!;
      setUndoStack((u) => [...u, marks]);
      last && updateAll(last);
      return next;
    });
  };

  const updateAll = (nextMarks: TextMark[]) => {
    // replace by removing all then adding? simpler: use localStorage hook's set via updateMark not exposed
    // workaround: remove each existing then re-add by overwriting store with patch updates
    // we can rebuild by deleting current range in whole text and then re-adding; easiest: clear and set by ids
    // We'll do this by removing all current marks then re-adding with preserved ids using updateMark/ remove
    // Since hook doesn't expose setMarks, we implement via remove then update.
    // Practical approach: remove all then add new by directly calling localStorage via removeMarkById and addMark.
    marks.forEach((m) => removeMarkById(m.id));
    nextMarks.forEach((m) => {
      // re-create with same properties (new id) — acceptable for undo/redo.
      addMark({ start: m.start, end: m.end, type: m.type, color: m.color, note: m.note });
    });
  };

  const openNoteEditor = (m: TextMark) => {
    setNoteTarget(m);
    setNoteText(m.note || "");
    setNoteOpen(true);
  };

  const saveNote = () => {
    if (!noteTarget) return;
    updateMark(noteTarget.id, { note: noteText });
    setNoteOpen(false);
  };

  const removeNoteMark = () => {
    if (!noteTarget) return;
    removeMarkById(noteTarget.id);
    setNoteOpen(false);
  };

  return (
    <>
      {/* Floating toolbar (shows only when there is a text selection) */}
      {selection && (
        <div
          data-mark-toolbar
          className="fixed z-50 -translate-x-1/2 rounded-xl border border-border bg-background/80 backdrop-blur px-2 py-2 shadow-lg flex items-center gap-2"
          style={{ left: selection.x, top: Math.max(8, selection.y) }}
        >
          <button
            onClick={handleHighlight}
            className="w-8 h-8 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center justify-center"
            title="Marcar"
          >
            <PencilLine className="w-4 h-4" />
          </button>
          <button
            onClick={handleUnderline}
            className="w-8 h-8 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center justify-center"
            title="Sublinhar"
          >
            <Underline className="w-4 h-4" />
          </button>

          <div className="w-px h-6 bg-border mx-1" />

          <button
            onClick={undo}
            disabled={undoStack.length === 0}
            className="w-8 h-8 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center justify-center disabled:opacity-40"
            title="Desfazer"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={redo}
            disabled={redoStack.length === 0}
            className="w-8 h-8 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center justify-center disabled:opacity-40"
            title="Refazer"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <div className="w-px h-6 bg-border mx-1" />

          <div className="flex items-center gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setActiveColor(c)}
                className={`w-6 h-6 rounded-full border ${activeColor === c ? "border-foreground" : "border-border"}`}
                style={{ background: c }}
                title="Cor"
              />
            ))}
          </div>

          <div className="w-px h-6 bg-border mx-1" />

          <button
            onClick={handleRemove}
            className="w-8 h-8 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center justify-center"
            title="Remover marcação"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div
        data-mark-container
        ref={containerRef}
        onMouseUp={onMouseUp}
        className={className}
      >
        {segments.map((seg, idx) => {
          if (!seg.mark) return <span key={idx}>{seg.text}</span>;
          const m = seg.mark;
          const style: CSSProperties = {};
          if (m.type === "highlight") {
            style.background = m.color || "#d4b106";
            style.color = "#111827";
            style.borderRadius = "4px";
            style.padding = "0 2px";
          }
          if (m.type === "underline") {
            style.textDecoration = "underline";
            style.textDecorationThickness = "2px";
          }
          return (
            <span
              key={idx}
              style={style}
              className="cursor-pointer"
              onClick={() => openNoteEditor(m)}
              title="Clique para ver/editar nota"
            >
              {seg.text}
            </span>
          );
        })}
      </div>

      <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nota</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Adicione uma observação para este trecho marcado, como no Kindle.
          </p>
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Escreva sua nota..."
            className="w-full bg-secondary/50 border border-destructive/60 rounded-lg p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-destructive/50"
            rows={5}
          />
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={removeNoteMark}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-destructive text-destructive-foreground"
            >
              Remover marcação
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setNoteOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-secondary text-foreground"
              >
                Cancelar
              </button>
              <button
                onClick={saveNote}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-destructive text-destructive-foreground"
              >
                Salvar
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
