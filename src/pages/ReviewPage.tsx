import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useProgress } from "@/hooks/useProgress";
import { allQuestions, getSubjectById, subjects } from "@/data/questions";
import QuestionView from "@/components/QuestionView";
import SubjectIcon from "@/components/SubjectIcon";
import oabLogo from "@/assets/oab-logo.png";
import { ArrowLeft, Filter, Flag, CheckCircle, XCircle, BookOpen } from "lucide-react";

type ReviewFilter = "all" | "correct" | "wrong" | "flagged";

const ReviewPage = () => {
  const navigate = useNavigate();
  const { getAllProgress, getQuestionProgress, answerQuestion, toggleFlag, setNote, toggleHighlight } = useProgress();
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState<number | null>(null);

  const progressData = getAllProgress();

  const filteredQuestions = useMemo(() => {
    let questions = progressData.filter(p => p.selectedOption || p.flagged);

    if (filter === "correct") questions = questions.filter(p => p.correct);
    if (filter === "wrong") questions = questions.filter(p => !p.correct && p.selectedOption);
    if (filter === "flagged") questions = questions.filter(p => p.flagged);
    if (subjectFilter !== "all") questions = questions.filter(p => p.subjectId === subjectFilter);

    return questions;
  }, [progressData, filter, subjectFilter]);

  const counts = useMemo(() => ({
    all: progressData.filter(p => p.selectedOption || p.flagged).length,
    correct: progressData.filter(p => p.correct).length,
    wrong: progressData.filter(p => !p.correct && p.selectedOption).length,
    flagged: progressData.filter(p => p.flagged).length,
  }), [progressData]);

  const filters: { key: ReviewFilter; label: string; icon: React.ReactNode; count: number }[] = [
    { key: "all", label: "Todas", icon: <BookOpen className="w-3.5 h-3.5" />, count: counts.all },
    { key: "correct", label: "Acertos", icon: <CheckCircle className="w-3.5 h-3.5" />, count: counts.correct },
    { key: "wrong", label: "Erros", icon: <XCircle className="w-3.5 h-3.5" />, count: counts.wrong },
    { key: "flagged", label: "Marcadas", icon: <Flag className="w-3.5 h-3.5" />, count: counts.flagged },
  ];

  if (selectedQuestionIndex !== null && filteredQuestions[selectedQuestionIndex]) {
    const qProgress = filteredQuestions[selectedQuestionIndex];
    const fullQuestion = allQuestions.find(q => q.id === qProgress.questionId);
    if (!fullQuestion) return null;

    const progress = getQuestionProgress(fullQuestion.id);

    return (
      <div className="min-h-screen pb-12">
        <div className="border-b border-border">
          <div className="container max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
            <button
              onClick={() => setSelectedQuestionIndex(null)}
              className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Voltar à revisão
            </button>
          </div>
        </div>
        <div className="container max-w-3xl mx-auto px-4 pt-6">
          <QuestionView
            key={fullQuestion.id}
            question={fullQuestion}
            questionNumber={selectedQuestionIndex + 1}
            totalQuestions={filteredQuestions.length}
            onNext={() => setSelectedQuestionIndex(prev => Math.min((prev || 0) + 1, filteredQuestions.length - 1))}
            onPrev={() => setSelectedQuestionIndex(prev => Math.max((prev || 0) - 1, 0))}
            questionProgress={progress}
            onAnswer={(opt, correct) => answerQuestion(fullQuestion.id, fullQuestion.subject, opt, correct)}
            onToggleFlag={() => toggleFlag(fullQuestion.id, fullQuestion.subject)}
            onSetNote={(note) => setNote(fullQuestion.id, fullQuestion.subject, note)}
            onToggleHighlight={(h) => toggleHighlight(fullQuestion.id, fullQuestion.subject, h)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <div className="border-b border-border">
        <div className="container max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Início
          </button>
          <img src={oabLogo} alt="OAB" className="h-6" />
          <h1 className="font-display font-semibold text-sm text-foreground">Revisão</h1>
        </div>
      </div>

      <div className="container max-w-4xl mx-auto px-4 pt-6">
        {/* Filter tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                filter === f.key
                  ? "bg-primary/20 text-primary border border-primary/30"
                  : "bg-secondary text-muted-foreground hover:text-foreground border border-transparent"
              }`}
            >
              {f.icon}
              {f.label}
              <span className="ml-1 text-[10px] opacity-70">({f.count})</span>
            </button>
          ))}
        </div>

        {/* Subject filter */}
        <div className="flex items-center gap-2 mb-6">
          <Filter className="w-3.5 h-3.5 text-muted-foreground" />
          <select
            value={subjectFilter}
            onChange={e => setSubjectFilter(e.target.value)}
            className="bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
          >
            <option value="all">Todas as matérias</option>
            {subjects.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>

        {/* Question list */}
        {filteredQuestions.length === 0 ? (
          <div className="glass-card rounded-xl p-12 text-center">
            <p className="text-muted-foreground text-sm mb-2">Nenhuma questão encontrada</p>
            <p className="text-muted-foreground/60 text-xs">Responda questões para vê-las aqui na revisão</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredQuestions.map((qp, index) => {
              const subject = getSubjectById(qp.subjectId);
              return (
                <button
                  key={qp.questionId}
                  onClick={() => setSelectedQuestionIndex(index)}
                  className="w-full glass-card rounded-xl p-4 text-left subject-card-hover flex items-center gap-4"
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                    qp.correct ? "bg-green-500/20 text-green-400" : "bg-destructive/20 text-destructive"
                  }`}>
                    {qp.correct ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      {subject && (
                        <div className="flex items-center gap-1.5">
                          <SubjectIcon iconName={subject.icon} className="w-3 h-3 text-primary" />
                          <span className="text-[10px] text-primary font-medium">{subject.name}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      Questão #{qp.questionId} — Resposta: {qp.selectedOption}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {qp.flagged && <Flag className="w-3.5 h-3.5 text-accent" />}
                    {qp.note && <span className="text-[10px] text-primary">📝</span>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewPage;
