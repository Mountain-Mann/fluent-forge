import { z } from "zod";
import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
} from "drizzle-orm/pg-core";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// User progress table - stores progress per user
export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  readingCompleted: text("reading_completed").array().default([]),
  dialoguesCompleted: text("dialogues_completed").array().default([]),
  vocabularyMastered: text("vocabulary_mastered").array().default([]),
  grammarCompleted: text("grammar_completed").array().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Quiz scores table - stores individual quiz attempts
export const quizScores = pgTable("quiz_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type", { length: 20 }).notNull(),
  itemId: varchar("item_id").notNull(),
  score: integer("score").notNull(),
  total: integer("total").notNull(),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Reading Passage Schema - Enhanced with sections and multiple question types
export interface ReadingPassage {
  id: string;
  title: string;
  level: "beginner" | "elementary" | "intermediate";
  category: string;
  description: string;
  imageUrl?: string;
  sections: PassageSection[];
  questions: ReadingQuestion[];
  funFact?: string;
}

export interface PassageSection {
  id: string; // e.g., "1.1", "1.2"
  content: string;
}

// Discriminated union for different question types
export type ReadingQuestion = 
  | MultipleChoiceQuestion
  | OrderingQuestion
  | MatchingQuestion
  | FillTableQuestion
  | TrueFalseQuestion;

export interface BaseQuestion {
  id: string;
  hint?: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: "multipleChoice";
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option
}

export interface OrderingQuestion extends BaseQuestion {
  type: "ordering";
  question: string;
  items: { id: string; text: string }[];
  correctOrder: string[]; // Array of item IDs in correct order
}

export interface MatchingQuestion extends BaseQuestion {
  type: "matching";
  question: string;
  pairs: { id: string; left: string; right: string }[];
}

export interface FillTableQuestion extends BaseQuestion {
  type: "fillTable";
  question: string;
  categories: { id: string; label: string }[];
  items: { id: string; text: string; categoryId: string }[];
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: "trueFalse";
  question: string; // e.g., "Which statement is TRUE?" or "Which is FALSE?"
  statements: { id: string; text: string; isCorrect: boolean }[];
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

// User Progress Schema (for API responses)
export interface UserProgressData {
  id: string;
  userId: string;
  readingCompleted: string[];
  dialoguesCompleted: string[];
  vocabularyMastered: string[];
  grammarCompleted: string[];
  quizScores: QuizScoreData[];
}

export interface QuizScoreData {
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
