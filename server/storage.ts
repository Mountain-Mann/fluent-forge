import { eq } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  userProgress,
  quizScores,
  User,
  UpsertUser,
  UserProgressData,
  QuizScoreData,
  InsertQuizScore,
} from "@shared/schema";
import { readings } from "./data/readings";
import { dialogues } from "./data/dialogues";
import { vocabulary } from "./data/vocabulary";
import { grammar } from "./data/grammar";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(data: {
    email: string;
    passwordHash: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  }): Promise<User>;
  ensureDemoUser(): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Content operations
  getReadings(): Promise<typeof readings>;
  getDialogues(): Promise<typeof dialogues>;
  getVocabulary(): Promise<typeof vocabulary>;
  getGrammar(): Promise<typeof grammar>;
  
  // Progress operations (user-specific)
  getProgress(userId: string): Promise<UserProgressData>;
  addQuizScore(userId: string, score: InsertQuizScore): Promise<QuizScoreData>;
  getProgressStats(): Promise<{
    readingTotal: number;
    dialoguesTotal: number;
    vocabularyTotal: number;
    grammarTotal: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(data: {
    email: string;
    passwordHash: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  }): Promise<User> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  }

  async ensureDemoUser(): Promise<User> {
    const existing = await this.getUserByEmail("demo@example.com");
    if (existing) return existing;

    const [user] = await db
      .insert(users)
      .values({
        email: "demo@example.com",
        passwordHash: "demo",
        firstName: "Demo",
        lastName: "User",
        profileImageUrl: "",
      })
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Content operations
  async getReadings() {
    return readings;
  }

  async getDialogues() {
    return dialogues;
  }

  async getVocabulary() {
    return vocabulary;
  }

  async getGrammar() {
    return grammar;
  }

  // Progress operations
  async getProgress(userId: string): Promise<UserProgressData> {
    // Get or create user progress
    let [progress] = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId));

    if (!progress) {
      // Create initial progress for user
      [progress] = await db
        .insert(userProgress)
        .values({
          userId,
          readingCompleted: [],
          dialoguesCompleted: [],
          vocabularyMastered: [],
          grammarCompleted: [],
        })
        .returning();
    }

    // Get quiz scores for user
    const scores = await db
      .select()
      .from(quizScores)
      .where(eq(quizScores.userId, userId))
      .orderBy(quizScores.completedAt);

    return {
      id: progress.id,
      userId: progress.userId,
      readingCompleted: progress.readingCompleted || [],
      dialoguesCompleted: progress.dialoguesCompleted || [],
      vocabularyMastered: progress.vocabularyMastered || [],
      grammarCompleted: progress.grammarCompleted || [],
      quizScores: scores.map((s) => ({
        type: s.type as "reading" | "dialogue" | "vocabulary" | "grammar",
        itemId: s.itemId,
        score: s.score,
        total: s.total,
        completedAt: s.completedAt?.toISOString() || new Date().toISOString(),
      })),
    };
  }

  async addQuizScore(userId: string, insertScore: InsertQuizScore): Promise<QuizScoreData> {
    // Insert the quiz score
    const [score] = await db
      .insert(quizScores)
      .values({
        userId,
        type: insertScore.type,
        itemId: insertScore.itemId,
        score: insertScore.score,
        total: insertScore.total,
      })
      .returning();

    // Update progress based on quiz type
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId));

    if (progress) {
      const updates: any = { updatedAt: new Date() };

      if (insertScore.type === "reading") {
        const completed = progress.readingCompleted || [];
        if (!completed.includes(insertScore.itemId)) {
          updates.readingCompleted = [...completed, insertScore.itemId];
        }
      } else if (insertScore.type === "dialogue") {
        const completed = progress.dialoguesCompleted || [];
        if (!completed.includes(insertScore.itemId)) {
          updates.dialoguesCompleted = [...completed, insertScore.itemId];
        }
      } else if (insertScore.type === "vocabulary") {
        const completed = progress.vocabularyMastered || [];
        if (!completed.includes(insertScore.itemId)) {
          updates.vocabularyMastered = [...completed, insertScore.itemId];
        }
      } else if (insertScore.type === "grammar") {
        const completed = progress.grammarCompleted || [];
        if (!completed.includes(insertScore.itemId)) {
          updates.grammarCompleted = [...completed, insertScore.itemId];
        }
      }

      await db
        .update(userProgress)
        .set(updates)
        .where(eq(userProgress.userId, userId));
    }

    return {
      type: score.type as "reading" | "dialogue" | "vocabulary" | "grammar",
      itemId: score.itemId,
      score: score.score,
      total: score.total,
      completedAt: score.completedAt?.toISOString() || new Date().toISOString(),
    };
  }

  async getProgressStats() {
    return {
      readingTotal: readings.length,
      dialoguesTotal: dialogues.length,
      vocabularyTotal: vocabulary.reduce((acc, theme) => acc + theme.words.length, 0),
      grammarTotal: grammar.length,
    };
  }
}

export const storage = new DatabaseStorage();
