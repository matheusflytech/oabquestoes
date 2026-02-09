import {
  ecaQuestionsRaw,
  previdenciarioQuestionsRaw,
  eleitoralQuestionsRaw,
  QuestionRaw,
} from "@/data/customQuestions";

export interface Question {
  id: number;
  subject: string;
  statement: string;
  options: { letter: string; text: string }[];
  answer: string;
  explanations: { letter: string; correct: boolean; text: string }[];
}

export interface Subject {
  id: string;
  name: string;
  icon: string; // lucide icon name
  questionCount: number;
}

export const subjects: Subject[] = [
  { id: "etica", name: "Ética Profissional", icon: "Scale", questionCount: 60 },
  { id: "filosofia", name: "Filosofia do Direito", icon: "BookOpen", questionCount: 60 },
  { id: "constitucional", name: "Direito Constitucional", icon: "Landmark", questionCount: 60 },
  { id: "administrativo", name: "Direito Administrativo", icon: "Building2", questionCount: 60 },
  { id: "tributario", name: "Direito Tributário", icon: "Receipt", questionCount: 60 },
  { id: "civil", name: "Direito Civil", icon: "Users", questionCount: 60 },
  { id: "processual-civil", name: "Direito Processual Civil", icon: "FileText", questionCount: 60 },
  { id: "penal", name: "Direito Penal", icon: "ShieldAlert", questionCount: 60 },
  { id: "processual-penal", name: "Direito Processual Penal", icon: "Search", questionCount: 60 },
  { id: "trabalho", name: "Direito do Trabalho", icon: "HardHat", questionCount: 60 },
  { id: "processual-trabalho", name: "Direito Processual do Trabalho", icon: "ClipboardList", questionCount: 60 },
  { id: "empresarial", name: "Direito Empresarial", icon: "Briefcase", questionCount: 60 },
  { id: "consumidor", name: "Direito do Consumidor", icon: "ShoppingCart", questionCount: 60 },
  { id: "humanos", name: "Direitos Humanos", icon: "Heart", questionCount: 60 },
  { id: "internacional", name: "Direito Internacional", icon: "Globe", questionCount: 60 },
  { id: "ambiental", name: "Direito Ambiental", icon: "Leaf", questionCount: 60 },
  { id: "financeiro", name: "Direito Financeiro", icon: "PiggyBank", questionCount: 60 },
  { id: "previdenciario", name: "Direito Previdenciário", icon: "HeartPulse", questionCount: 60 },
  { id: "eleitoral", name: "Direito Eleitoral", icon: "Vote", questionCount: 60 },
  { id: "eca", name: "Estatuto da Criança e do Adolescente", icon: "Baby", questionCount: 60 },
];

function generateQuestion(id: number, subjectId: string): Question {
  return {
    id,
    subject: subjectId,
    statement:
      "Um advogado, no exercício da profissão, deve observar princípios éticos fundamentais previstos no Estatuto da Advocacia e no Código de Ética e Disciplina da OAB. Considerando essas normas, assinale a alternativa correta.",
    options: [
      { letter: "A", text: "É permitido ao advogado mercantilizar livremente seus serviços, desde que informe valores ao público." },
      { letter: "B", text: "O advogado pode divulgar resultados de causas como forma de autopromoção profissional." },
      { letter: "C", text: "O exercício da advocacia é incompatível com qualquer forma de captação ativa de clientela." },
      { letter: "D", text: "O advogado pode atuar mesmo em situação de conflito de interesses, se houver autorização verbal do cliente." },
      { letter: "E", text: "É facultado ao advogado compartilhar informações sigilosas quando não houver prejuízo aparente." },
    ],
    answer: "C",
    explanations: [
      { letter: "A", correct: false, text: "Incorreta. A mercantilização é vedada pelas normas éticas da advocacia." },
      { letter: "B", correct: false, text: "Incorreta. A divulgação de resultados caracteriza captação indevida de clientela." },
      { letter: "C", correct: true, text: "Correta. A captação ativa de clientela é vedada pelo Estatuto e pelo Código de Ética." },
      { letter: "D", correct: false, text: "Incorreta. Conflito de interesses impede a atuação, salvo exceções legais formais." },
      { letter: "E", correct: false, text: "Incorreta. O sigilo profissional é dever absoluto do advogado." },
    ],
  };
}

const subjectRawQuestions: Record<string, readonly QuestionRaw[]> = {
  eca: ecaQuestionsRaw,
  previdenciario: previdenciarioQuestionsRaw,
  eleitoral: eleitoralQuestionsRaw,
};

export const allQuestions: Question[] = [];

subjects.forEach((subject, subjectIndex) => {
  const raw = subjectRawQuestions[subject.id];
  for (let i = 0; i < 60; i++) {
    const globalId = subjectIndex * 60 + i + 1;
    if (raw && raw[i]) {
      const rq = raw[i];
      allQuestions.push({
        id: globalId,
        subject: subject.id,
        statement: rq.statement,
        options: rq.options.map((o) => ({ letter: o.letter, text: o.text })),
        answer: rq.answer,
        explanations: rq.explanations.map((e) => ({
          letter: e.letter,
          correct: e.correct,
          text: e.text,
        })),
      });
    } else {
      allQuestions.push(generateQuestion(globalId, subject.id));
    }
  }
});

export function getQuestionsBySubject(subjectId: string): Question[] {
  return allQuestions.filter((q) => q.subject === subjectId);
}

export function getSubjectById(subjectId: string): Subject | undefined {
  return subjects.find((s) => s.id === subjectId);
}
