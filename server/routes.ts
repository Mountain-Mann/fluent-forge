import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuizScoreSchema } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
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

  // Progress routes (authenticated - user-specific)
  app.get("/api/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getProgress(userId);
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

  app.post("/api/progress/quiz", isAuthenticated, async (req: any, res) => {
    try {
      const parsed = insertQuizScoreSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid quiz score data" });
      }
      
      const userId = req.user.claims.sub;
      const score = await storage.addQuizScore(userId, parsed.data);
      res.json(score);
    } catch (error) {
      console.error("Error saving quiz score:", error);
      res.status(500).json({ error: "Failed to save quiz score" });
    }
  });

  return httpServer;
}
