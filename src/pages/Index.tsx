import { subjects } from "@/data/questions";
import SubjectCard from "@/components/SubjectCard";
import oabLogo from "@/assets/oab-logo.png";
import { useProgress } from "@/hooks/useProgress";
import { useNavigate } from "react-router-dom";
import { BookOpen, RotateCcw, BarChart3 } from "lucide-react";

const Index = () => {
  const { getSubjectStats, getAllProgress } = useProgress();
  const navigate = useNavigate();

  const allProgress = getAllProgress();
  const totalAnswered = allProgress.filter(p => p.selectedOption).length;
  const totalCorrect = allProgress.filter(p => p.correct).length;
  const totalWrong = totalAnswered - totalCorrect;
  const totalFlagged = allProgress.filter(p => p.flagged).length;
  const totalQuestions = subjects.reduce((sum, s) => sum + s.questionCount, 0);
  const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  return (
    <div className="min-h-screen pb-12">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-15" style={{
          background: "radial-gradient(ellipse at 50% 0%, hsla(200, 85%, 55%, 0.4) 0%, transparent 50%)"
        }} />
        <div className="container max-w-5xl mx-auto px-4 pt-10 pb-6 relative">
          <div className="flex flex-col items-center text-center mb-8">
            <img
              src={oabLogo}
              alt="OAB de Primeira"
              className="h-14 md:h-16 mb-5 animate-fade-in"
            />
            <h1 className="font-display font-bold text-xl md:text-2xl gradient-text mb-1 animate-fade-in" style={{ animationDelay: "100ms" }}>
              Banco de Questões
            </h1>
            <p className="text-muted-foreground text-xs animate-fade-in" style={{ animationDelay: "200ms" }}>
              OAB de Primeira
            </p>
          </div>

          {/* Stats dashboard */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {[
              { label: "Respondidas", value: totalAnswered.toString(), sub: `de ${totalQuestions}` },
              { label: "Acertos", value: totalCorrect.toString(), color: "text-emerald-400" },
              { label: "Erros", value: totalWrong.toString(), color: "text-red-400" },
              { label: "Aproveitamento", value: `${overallAccuracy}%`, color: "text-primary" },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="glass-card rounded-xl p-4 text-center opacity-0 animate-fade-in"
                style={{ animationDelay: `${300 + i * 80}ms` }}
              >
                <div className={`font-display font-bold text-lg ${stat.color || "text-foreground"}`}>
                  {stat.value}
                </div>
                <div className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wider">{stat.label}</div>
                {stat.sub && <div className="text-[10px] text-muted-foreground/60 mt-0.5">{stat.sub}</div>}
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 mb-8 opacity-0 animate-fade-in" style={{ animationDelay: "600ms" }}>
            <button
              onClick={() => navigate("/revisao")}
              className="flex-1 glass-card rounded-xl p-4 flex items-center gap-3 subject-card-hover text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <RotateCcw className="w-5 h-5 text-accent" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">Revisão</div>
                <div className="text-[10px] text-muted-foreground">
                  {totalFlagged > 0 ? `${totalFlagged} marcadas` : "Revise questões"}
                </div>
              </div>
            </button>
            <button
              onClick={() => navigate("/desempenho")}
              className="flex-1 glass-card rounded-xl p-4 flex items-center gap-3 subject-card-hover text-left"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">Desempenho</div>
                <div className="text-[10px] text-muted-foreground">
                  {totalAnswered > 0 ? `${overallAccuracy}% acerto` : "Comece a praticar"}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="container max-w-5xl mx-auto px-4">
        <div className="flex items-center gap-2 mb-5">
          <BookOpen className="w-4 h-4 text-primary" />
          <h2 className="font-display font-semibold text-sm text-foreground uppercase tracking-wider">
            Matérias
          </h2>
          <span className="text-xs text-muted-foreground ml-auto">{subjects.length} disciplinas</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {subjects.map((subject, index) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              index={index}
              stats={getSubjectStats(subject.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Index;
