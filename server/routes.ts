import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { insertQuizScoreSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Demo auth replacement: always return a demo user
  app.get("/api/auth/user", async (_req, res) => {
    const user = await storage.ensureDemoUser();
    const { passwordHash, ...safeUser } = user;
    res.json(safeUser);
  });

  // Content routes (public - no auth required)
  app.get("/api/readings", async (req, res) => {
    try {
      const readings = await storage.getReadings();
      res.json(readings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch readings" });
    }
  });

  app.get("/api/dialogues", async (req, res) => {
    try {
      const dialogues = await storage.getDialogues();
      res.json(dialogues);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dialogues" });
    }
  });

  app.get("/api/vocabulary", async (req, res) => {
    try {
      const vocabulary = await storage.getVocabulary();
      res.json(vocabulary);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vocabulary" });
    }
  });

  app.get("/api/grammar", async (req, res) => {
    try {
      const grammar = await storage.getGrammar();
      res.json(grammar);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch grammar lessons" });
    }
  });

  // Progress routes (public, but tied to a demo user)
  app.get("/api/progress", async (_req: any, res) => {
    try {
      const user = await storage.ensureDemoUser();
      const progress = await storage.getProgress(user.id);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  app.get("/api/progress/stats", async (req, res) => {
    try {
      const stats = await storage.getProgressStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch progress stats" });
    }
  });

  app.post("/api/progress/quiz", async (_req: any, res) => {
    try {
      const parsed = insertQuizScoreSchema.safeParse(_req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid quiz score data" });
      }

      const user = await storage.ensureDemoUser();
      const score = await storage.addQuizScore(user.id, parsed.data);
      res.json(score);
    } catch (error) {
      console.error("Error saving quiz score:", error);
      res.status(500).json({ error: "Failed to save quiz score" });
    }
  });

  return httpServer;
}
