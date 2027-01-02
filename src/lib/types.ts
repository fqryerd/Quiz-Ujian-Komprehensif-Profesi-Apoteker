export interface ExamModule {
  id: string;
  title: string;
  description: string;
  sortOrder: number;
}

export interface MaterialItem {
  id: string;
  moduleId: string;
  title: string;
  summary: string;
  content: string;
  tags: string[];
  sortOrder: number;
}

export interface QuizOption {
  key: "A" | "B" | "C" | "D" | "E";
  text: string;
}

export interface QuizQuestion {
  id: string;
  moduleId: string;
  source?: string;
  imageUrl?: string;
  stem: string;
  options: QuizOption[];
  correctKey: "A" | "B" | "C" | "D" | "E";
  explanation: string;
  difficulty: "mudah" | "sedang" | "sulit";
}

export interface FlashcardItem {
  id: string;
  moduleId: string;
  front: string;
  back: string;
  hint?: string;
}

export type FlashcardStatus = "baru" | "ulangi" | "hafal";
