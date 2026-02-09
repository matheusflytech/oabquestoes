import { Subject } from "@/data/questions";
import { useNavigate } from "react-router-dom";
import SubjectIcon from "./SubjectIcon";

interface SubjectCardProps {
  subject: Subject;
  index: number;
  stats?: { total: number; correct: number; wrong: number };
}

const SubjectCard = ({ subject, index, stats }: SubjectCardProps) => {
  const navigate = useNavigate();
  const progress = stats ? Math.round((stats.total / subject.questionCount) * 100) : 0;
  const accuracy = stats && stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

  return (
    <button
      onClick={() => navigate(`/materia/${subject.id}`)}
      className="glass-card subject-card-hover rounded-xl p-5 text-left w-full opacity-0 animate-fade-in group"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-colors">
          <SubjectIcon iconName={subject.icon} className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-foreground text-sm leading-tight truncate">
            {subject.name}
          </h3>
          <span className="text-xs text-muted-foreground">
            {subject.questionCount} questões
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Progresso</span>
          <span className="text-[10px] text-muted-foreground">{stats?.total || 0}/{subject.questionCount}</span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, hsl(200, 85%, 55%), hsl(350, 75%, 55%))",
            }}
          />
        </div>
      </div>

      {/* Stats row */}
      {stats && stats.total > 0 ? (
        <div className="flex items-center gap-3 text-[10px]">
          <span className="text-emerald-400">✓ {stats.correct}</span>
          <span className="text-red-400">✗ {stats.wrong}</span>
          <span className="text-muted-foreground ml-auto">{accuracy}% acerto</span>
        </div>
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">Não iniciado</span>
          <span className="text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
            Começar →
          </span>
        </div>
      )}
    </button>
  );
};

export default SubjectCard;
