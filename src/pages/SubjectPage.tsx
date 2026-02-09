import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQuestionsBySubject, getSubjectById } from "@/data/questions";
import QuestionView from "@/components/QuestionView";
import SubjectIcon from "@/components/SubjectIcon";
import { useProgress } from "@/hooks/useProgress";
import { ArrowLeft } from "lucide-react";
import oabLogo from "@/assets/oab-logo.png";

const SubjectPage = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const { answerQuestion, toggleFlag, setNote, toggleHighlight, getQuestionProgress } = useProgress();

  const subject = getSubjectById(subjectId || "");
  const questions = getQuestionsBySubject(subjectId || "");

  if (!subject || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Matéria não encontrada</p>
          <button onClick={() => navigate("/")} className="text-primary text-sm font-medium">
            ← Voltar ao início
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const progress = getQuestionProgress(currentQuestion.id);

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <div className="border-b border-border">
        <div className="container max-w-3xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>
          <img src={oabLogo} alt="OAB" className="h-6" />
          <div className="flex-1 flex items-center gap-2">
            <SubjectIcon iconName={subject.icon} className="w-4 h-4 text-primary" />
            <h1 className="font-display font-semibold text-sm text-foreground">
              {subject.name}
            </h1>
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="container max-w-3xl mx-auto px-4 pt-6">
        <QuestionView
          key={currentIndex}
          question={currentQuestion}
          questionNumber={currentIndex + 1}
          totalQuestions={questions.length}
          onNext={() => setCurrentIndex((prev) => Math.min(prev + 1, questions.length - 1))}
          onPrev={() => setCurrentIndex((prev) => Math.max(prev - 1, 0))}
          questionProgress={progress}
          onAnswer={(opt, correct) => answerQuestion(currentQuestion.id, subject.id, opt, correct)}
          onToggleFlag={() => toggleFlag(currentQuestion.id, subject.id)}
          onSetNote={(note) => setNote(currentQuestion.id, subject.id, note)}
          onToggleHighlight={(h) => toggleHighlight(currentQuestion.id, subject.id, h)}
        />
      </div>
    </div>
  );
};

export default SubjectPage;
