import { useState } from "react";
import { Question } from "@/data/questions";
import { QuestionProgress } from "@/hooks/useProgress";
import {
  CheckCircle, XCircle, ChevronDown, ChevronUp,
  Flag, MessageSquare, Highlighter, X
} from "lucide-react";
import MarkedText from "@/components/MarkedText";

interface QuestionViewProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onNext: () => void;
  onPrev: () => void;
  questionProgress?: QuestionProgress | null;
  onAnswer?: (selectedOption: string, correct: boolean) => void;
  onToggleFlag?: () => void;
  onSetNote?: (note: string) => void;
  onToggleHighlight?: (highlight: string) => void;
}

const QuestionView = ({
  question, questionNumber, totalQuestions, onNext, onPrev,
  questionProgress, onAnswer, onToggleFlag, onSetNote, onToggleHighlight,
}: QuestionViewProps) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(
    questionProgress?.selectedOption || null
  );
  const [showExplanation, setShowExplanation] = useState(!!questionProgress?.selectedOption);
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState(questionProgress?.note || "");
  const answered = selectedOption !== null;
  const isFlagged = questionProgress?.flagged || false;
  const highlights = questionProgress?.highlights || [];

  const handleSelect = (letter: string) => {
    if (answered) return;
    setSelectedOption(letter);
    setShowExplanation(true);
    const correct = letter === question.answer;
    onAnswer?.(letter, correct);
  };

  const handleNext = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    setShowNoteInput(false);
    setNoteText("");
    onNext();
  };

  const handlePrev = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    setShowNoteInput(false);
    setNoteText("");
    onPrev();
  };

  const handleSaveNote = () => {
    onSetNote?.(noteText);
    setShowNoteInput(false);
  };

  const isHighlighted = (letter: string) => highlights.includes(letter);

  const getOptionStyle = (letter: string) => {
    const highlighted = isHighlighted(letter) ? "ring-2 ring-yellow-500/40 " : "";
    if (!answered) {
      return highlighted + "border-border hover:border-primary/50 hover:bg-secondary/50 cursor-pointer";
    }
    if (letter === question.answer) {
      return highlighted + "border-green-500/60 bg-green-500/10";
    }
    if (letter === selectedOption && letter !== question.answer) {
      return highlighted + "border-destructive bg-destructive/10";
    }
    return highlighted + "border-border opacity-50";
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-xs font-medium text-muted-foreground">
          Questão {questionNumber} de {totalQuestions}
        </span>
        <div className="h-1.5 flex-1 mx-4 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${(questionNumber / totalQuestions) * 100}%`,
              background: "linear-gradient(90deg, hsl(200, 85%, 55%), hsl(350, 75%, 55%))",
            }}
          />
        </div>
      </div>

      {/* Tools bar */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={onToggleFlag}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            isFlagged
              ? "bg-accent/20 text-accent border border-accent/30"
              : "bg-secondary text-muted-foreground hover:text-foreground border border-transparent"
          }`}
        >
          <Flag className="w-3.5 h-3.5" />
          {isFlagged ? "Marcada" : "Marcar"}
        </button>
        <button
          onClick={() => setShowNoteInput(!showNoteInput)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            noteText || questionProgress?.note
              ? "bg-primary/20 text-primary border border-primary/30"
              : "bg-secondary text-muted-foreground hover:text-foreground border border-transparent"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Anotação
        </button>
      </div>

      {/* Note input */}
      {showNoteInput && (
        <div className="glass-card rounded-xl p-4 mb-4 animate-fade-in">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-foreground">Sua anotação</span>
            <button onClick={() => setShowNoteInput(false)} className="text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Escreva sua anotação sobre esta questão..."
            className="w-full bg-secondary/50 border border-border rounded-lg p-3 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-1 focus:ring-primary/50"
            rows={3}
          />
          <button
            onClick={handleSaveNote}
            className="mt-2 px-4 py-1.5 rounded-lg text-xs font-medium text-primary-foreground"
            style={{ background: "linear-gradient(135deg, hsl(200, 85%, 55%), hsl(350, 75%, 55%))" }}
          >
            Salvar
          </button>
        </div>
      )}

      {/* Statement */}
      <div className="glass-card rounded-xl p-6 mb-6">
        <MarkedText
          questionId={question.id}
          blockKey="statement"
          text={question.statement}
          className="text-foreground leading-relaxed text-sm"
        />
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {question.options.map((option) => (
          <button
            key={option.letter}
            onClick={() => {
              if (!answered) {
                handleSelect(option.letter);
              } else {
                onToggleHighlight?.(option.letter);
              }
            }}
            className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 flex items-start gap-3 ${getOptionStyle(option.letter)}`}
          >
            <span
              className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                answered && option.letter === question.answer
                  ? "bg-green-500/20 text-green-400"
                  : answered && option.letter === selectedOption
                  ? "bg-destructive text-destructive-foreground"
                  : "bg-secondary text-foreground"
              }`}
            >
              {answered && option.letter === question.answer ? (
                <CheckCircle className="w-4 h-4" />
              ) : answered && option.letter === selectedOption ? (
                <XCircle className="w-4 h-4" />
              ) : (
                option.letter
              )}
            </span>
            <span className="text-sm text-foreground leading-relaxed pt-1">{option.text}</span>
            {isHighlighted(option.letter) && (
              <Highlighter className="w-3.5 h-3.5 text-yellow-500 flex-shrink-0 mt-1.5" />
            )}
          </button>
        ))}
      </div>

      {/* Explanations */}
      {answered && (
        <div className="animate-fade-in">
          <button
            onClick={() => setShowExplanation(!showExplanation)}
            className="flex items-center gap-2 text-primary text-sm font-medium mb-4"
          >
            {showExplanation ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {showExplanation ? "Ocultar comentários" : "Ver comentários"}
          </button>

          {showExplanation && (
            <div className="glass-card rounded-xl p-5 space-y-3 mb-6 animate-fade-in">
              <h4 className="font-display font-semibold text-sm text-foreground mb-3">
                Comentário das alternativas
              </h4>
              {question.explanations.map((exp) => (
                <div
                  key={exp.letter}
                  className={`p-3 rounded-lg text-xs leading-relaxed ${
                    exp.correct ? "bg-green-500/10 text-green-400" : "bg-secondary text-muted-foreground"
                  }`}
                >
                  <div className="flex gap-1">
                    <span className="font-bold">{exp.letter})</span>
                    <div className="flex-1 min-w-0">
                      <MarkedText
                        questionId={question.id}
                        blockKey={`explanation-${exp.letter}`}
                        text={exp.text}
                        className="leading-relaxed"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Saved note display */}
      {questionProgress?.note && !showNoteInput && (
        <div className="glass-card rounded-xl p-4 mb-6 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold text-foreground">Sua anotação</span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">{questionProgress.note}</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={handlePrev}
          disabled={questionNumber === 1}
          className="flex-1 py-3 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          ← Anterior
        </button>
        <button
          onClick={handleNext}
          disabled={questionNumber === totalQuestions}
          className="flex-1 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(135deg, hsl(200, 85%, 55%), hsl(350, 75%, 55%))",
            color: "hsl(220, 40%, 6%)",
          }}
        >
          Próxima →
        </button>
      </div>
    </div>
  );
};

export default QuestionView;
