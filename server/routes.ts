import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertQuizScoreSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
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

  app.get("/api/progress", async (req, res) => {
    try {
      const progress = await storage.getProgress();
      res.json(progress);
    } catch (error) {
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

  app.post("/api/progress/quiz", async (req, res) => {
    try {
      const parsed = insertQuizScoreSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid quiz score data" });
      }
      
      const score = await storage.addQuizScore(parsed.data);
      res.json(score);
    } catch (error) {
      res.status(500).json({ error: "Failed to save quiz score" });
    }
  });

  return httpServer;
}
