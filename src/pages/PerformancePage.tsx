import { useNavigate } from "react-router-dom";
import { useProgress } from "@/hooks/useProgress";
import { subjects } from "@/data/questions";
import SubjectIcon from "@/components/SubjectIcon";
import oabLogo from "@/assets/oab-logo.png";
import { ArrowLeft, TrendingUp, Target, Award } from "lucide-react";

const PerformancePage = () => {
  const navigate = useNavigate();
  const { getSubjectStats, getAllProgress } = useProgress();

  const allProgress = getAllProgress();
  const totalAnswered = allProgress.filter(p => p.selectedOption).length;
  const totalCorrect = allProgress.filter(p => p.correct).length;
  const totalQuestions = subjects.reduce((sum, s) => sum + s.questionCount, 0);
  const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const subjectData = subjects.map(s => ({
    ...s,
    stats: getSubjectStats(s.id),
  })).sort((a, b) => b.stats.total - a.stats.total);

  const strongSubjects = subjectData
    .filter(s => s.stats.total >= 5)
    .sort((a, b) => {
      const accA = a.stats.total > 0 ? a.stats.correct / a.stats.total : 0;
      const accB = b.stats.total > 0 ? b.stats.correct / b.stats.total : 0;
      return accB - accA;
    });

  const weakSubjects = [...strongSubjects].reverse();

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
          <h1 className="font-display font-semibold text-sm text-foreground">Desempenho</h1>
        </div>
      </div>

      <div className="container max-w-4xl mx-auto px-4 pt-6">
        {/* Overview cards */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="glass-card rounded-xl p-5 text-center">
            <TrendingUp className="w-5 h-5 text-primary mx-auto mb-2" />
            <div className="font-display font-bold text-2xl text-primary">{overallAccuracy}%</div>
            <div className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Aproveitamento</div>
          </div>
          <div className="glass-card rounded-xl p-5 text-center">
            <Target className="w-5 h-5 text-green-400 mx-auto mb-2" />
            <div className="font-display font-bold text-2xl text-green-400">{totalCorrect}</div>
            <div className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Acertos</div>
          </div>
          <div className="glass-card rounded-xl p-5 text-center">
            <Award className="w-5 h-5 text-accent mx-auto mb-2" />
            <div className="font-display font-bold text-2xl text-foreground">{totalAnswered}</div>
            <div className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider">Respondidas</div>
          </div>
        </div>

        {/* Progress bar overall */}
        <div className="glass-card rounded-xl p-5 mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-xs font-semibold text-foreground">Progresso geral</span>
            <span className="text-xs text-muted-foreground">{totalAnswered}/{totalQuestions}</span>
          </div>
          <div className="h-3 bg-secondary rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${(totalAnswered / totalQuestions) * 100}%`,
                background: "linear-gradient(90deg, hsl(200, 85%, 55%), hsl(350, 75%, 55%))",
              }}
            />
          </div>
          <div className="text-[10px] text-muted-foreground mt-2">
            {Math.round((totalAnswered / totalQuestions) * 100)}% concluído
          </div>
        </div>

        {/* Subjects breakdown */}
        <h2 className="font-display font-semibold text-sm text-foreground mb-4 uppercase tracking-wider">
          Desempenho por matéria
        </h2>
        <div className="space-y-2 mb-8">
          {subjectData.map(s => {
            const accuracy = s.stats.total > 0 ? Math.round((s.stats.correct / s.stats.total) * 100) : 0;
            const progressPct = Math.round((s.stats.total / s.questionCount) * 100);
            return (
              <div key={s.id} className="glass-card rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <SubjectIcon iconName={s.icon} className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-foreground truncate">{s.name}</div>
                    <div className="text-[10px] text-muted-foreground">{s.stats.total}/{s.questionCount} questões</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-bold ${accuracy >= 70 ? "text-green-400" : accuracy >= 50 ? "text-yellow-400" : s.stats.total > 0 ? "text-red-400" : "text-muted-foreground"}`}>
                      {s.stats.total > 0 ? `${accuracy}%` : "—"}
                    </div>
                  </div>
                </div>
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${progressPct}%`,
                      background: accuracy >= 70
                        ? "hsl(142, 71%, 45%)"
                        : accuracy >= 50
                        ? "hsl(38, 92%, 50%)"
                        : "hsl(350, 75%, 55%)",
                    }}
                  />
                </div>
                {s.stats.total > 0 && (
                  <div className="flex gap-3 mt-2 text-[10px]">
                    <span className="text-green-400">✓ {s.stats.correct}</span>
                    <span className="text-red-400">✗ {s.stats.wrong}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Strong / weak */}
        {strongSubjects.length > 0 && (
          <>
            <h2 className="font-display font-semibold text-sm text-foreground mb-3 uppercase tracking-wider">
              Pontos fortes
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-8">
              {strongSubjects.slice(0, 3).map(s => {
                const acc = Math.round((s.stats.correct / s.stats.total) * 100);
                return (
                  <div key={s.id} className="glass-card rounded-xl p-3 flex items-center gap-3 border border-green-500/20">
                    <SubjectIcon iconName={s.icon} className="w-4 h-4 text-green-400" />
                    <span className="text-xs text-foreground flex-1 truncate">{s.name}</span>
                    <span className="text-xs font-bold text-green-400">{acc}%</span>
                  </div>
                );
              })}
            </div>

            <h2 className="font-display font-semibold text-sm text-foreground mb-3 uppercase tracking-wider">
              Pontos a melhorar
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {weakSubjects.slice(0, 3).map(s => {
                const acc = Math.round((s.stats.correct / s.stats.total) * 100);
                return (
                  <div key={s.id} className="glass-card rounded-xl p-3 flex items-center gap-3 border border-red-500/20">
                    <SubjectIcon iconName={s.icon} className="w-4 h-4 text-red-400" />
                    <span className="text-xs text-foreground flex-1 truncate">{s.name}</span>
                    <span className="text-xs font-bold text-red-400">{acc}%</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PerformancePage;
