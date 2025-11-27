import { z } from "zod";

// Reading Passage Schema
export interface ReadingPassage {
  id: string;
  title: string;
  level: "beginner" | "elementary";
  content: string;
  questions: ReadingQuestion[];
}

export interface ReadingQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

// Dialogue Schema
export interface Dialogue {
  id: string;
  title: string;
  description: string;
  speakers: string[];
  lines: DialogueLine[];
  questions: DialogueQuestion[];
}

export interface DialogueLine {
  speaker: number;
  text: string;
}

export interface DialogueQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

// Vocabulary Schema
export interface VocabularyTheme {
  id: string;
  name: string;
  icon: string;
  words: VocabularyWord[];
}

export interface VocabularyWord {
  id: string;
  word: string;
  translation: Record<string, string>;
  example: string;
  imageIcon: string;
}

// Grammar Schema
export interface GrammarLesson {
  id: string;
  title: string;
  description: string;
  content: GrammarSection[];
  exercises: GrammarExercise[];
}

export interface GrammarSection {
  type: "explanation" | "example" | "rule";
  content: string;
}

export interface GrammarExercise {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

// User Progress Schema
export interface UserProgress {
  id: string;
  readingCompleted: string[];
  dialoguesCompleted: string[];
  vocabularyMastered: string[];
  grammarCompleted: string[];
  quizScores: QuizScore[];
}

export interface QuizScore {
  type: "reading" | "dialogue" | "vocabulary" | "grammar";
  itemId: string;
  score: number;
  total: number;
  completedAt: string;
}

// Supported languages for translation
export const supportedLanguages = [
  { code: "en", name: "English" },
  { code: "es", name: "Español" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
  { code: "pt", name: "Português" },
  { code: "ru", name: "Русский" },
  { code: "zh", name: "中文" },
  { code: "ja", name: "日本語" },
  { code: "ko", name: "한국어" },
  { code: "ar", name: "العربية" },
  { code: "hi", name: "हिन्दी" },
] as const;

export type LanguageCode = typeof supportedLanguages[number]["code"];

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Insert schemas for creating new records
export const insertQuizScoreSchema = z.object({
  type: z.enum(["reading", "dialogue", "vocabulary", "grammar"]),
  itemId: z.string(),
  score: z.number().min(0),
  total: z.number().min(1),
});

export type InsertQuizScore = z.infer<typeof insertQuizScoreSchema>;
