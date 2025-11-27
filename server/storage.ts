import { randomUUID } from "crypto";
import { UserProgress, QuizScore, InsertQuizScore } from "@shared/schema";
import { readings } from "./data/readings";
import { dialogues } from "./data/dialogues";
import { vocabulary } from "./data/vocabulary";
import { grammar } from "./data/grammar";

export interface IStorage {
  getReadings(): Promise<typeof readings>;
  getDialogues(): Promise<typeof dialogues>;
  getVocabulary(): Promise<typeof vocabulary>;
  getGrammar(): Promise<typeof grammar>;
  getProgress(): Promise<UserProgress>;
  addQuizScore(score: InsertQuizScore): Promise<QuizScore>;
  getProgressStats(): Promise<{
    readingTotal: number;
    dialoguesTotal: number;
    vocabularyTotal: number;
    grammarTotal: number;
  }>;
}

export class MemStorage implements IStorage {
  private progress: UserProgress;

  constructor() {
    this.progress = {
      id: randomUUID(),
      readingCompleted: [],
      dialoguesCompleted: [],
      vocabularyMastered: [],
      grammarCompleted: [],
      quizScores: [],
    };
  }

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

  async getProgress(): Promise<UserProgress> {
    return this.progress;
  }

  async addQuizScore(insertScore: InsertQuizScore): Promise<QuizScore> {
    const score: QuizScore = {
      ...insertScore,
      completedAt: new Date().toISOString(),
    };

    this.progress.quizScores.push(score);

    if (score.type === "reading" && !this.progress.readingCompleted.includes(score.itemId)) {
      this.progress.readingCompleted.push(score.itemId);
    } else if (score.type === "dialogue" && !this.progress.dialoguesCompleted.includes(score.itemId)) {
      this.progress.dialoguesCompleted.push(score.itemId);
    } else if (score.type === "vocabulary" && !this.progress.vocabularyMastered.includes(score.itemId)) {
      this.progress.vocabularyMastered.push(score.itemId);
    } else if (score.type === "grammar" && !this.progress.grammarCompleted.includes(score.itemId)) {
      this.progress.grammarCompleted.push(score.itemId);
    }

    return score;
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

export const storage = new MemStorage();
