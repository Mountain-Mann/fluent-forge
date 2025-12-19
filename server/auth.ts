import bcrypt from "bcryptjs";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { z } from "zod";
import type { Express, RequestHandler } from "express";
import { storage } from "./storage";

const PgStore = connectPg(session);
const sessionTtl = 7 * 24 * 60 * 60 * 1000;

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

declare module "express-serve-static-core" {
  interface Request {
    userId?: string;
  }
}

export const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || "dev-secret",
  store: new PgStore({
    conString: process.env.DATABASE_URL,
    tableName: "sessions",
    createTableIfMissing: true,
    ttl: sessionTtl / 1000,
    ssl: { rejectUnauthorized: false },
  }),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: sessionTtl,
  },
});

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export const requireAuth: RequestHandler = (req, res, next) => {
  if (!req.session?.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  req.userId = req.session.userId;
  next();
};

export function registerAuthRoutes(app: Express) {
  const sanitizeUser = (user: any) => {
    // remove sensitive fields before sending to client
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, ...rest } = user || {};
    return rest;
  };

  app.post("/api/auth/register", async (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const { email, password, firstName, lastName } = parsed.data;
    const existing = await storage.getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: "Email already in use" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await storage.createUser({
      email,
      passwordHash,
      firstName,
      lastName,
    });

    req.session.userId = user.id;
    res.json(sanitizeUser(user));
  });

  app.post("/api/auth/login", async (req, res) => {
    const parsed = credentialsSchema
      .pick({ email: true, password: true })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid input" });
    }

    const { email, password } = parsed.data;
    const user = await storage.getUserByEmail(email);
    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    req.session.userId = user.id;
    res.json(sanitizeUser(user));
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session?.destroy(() => res.json({ success: true }));
  });

  app.get("/api/auth/user", (req, res) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    storage.getUser(req.session.userId).then((user) => res.json(sanitizeUser(user)));
  });
}

