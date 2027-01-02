import rawQuestions from "./data/questions.json";
import { FLASHCARDS, MATERIALS, MODULES } from "./modules-data";
import type { QuizQuestion } from "./types";

export { FLASHCARDS, MATERIALS, MODULES };
export const QUESTIONS: QuizQuestion[] = rawQuestions as QuizQuestion[];
