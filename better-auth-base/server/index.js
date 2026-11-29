import express from "express";
import cors from "cors";
import { toNodeHandler, fromNodeHeaders } from "better-auth/node";

import { initializeDatabase, closeDatabase, getDatabase } from "./database.js";
import { auth } from "./auth.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database before starting server
await initializeDatabase();

// CORS Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:4321",
    credentials: true
  })
);

// Better Auth routes (sign up, sign in, sign out, session).
// Must be mounted before express.json() or the request body gets consumed.
app.all("/api/auth/*splat", toNodeHandler(auth));

// JSON body parsing...
app.use(express.json());

// Only lets the request through if the user has a valid session
async function requireAuth(req, res, next) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    });

    if (!session) {
      return res.status(401).json({ error: "You must be logged in" });
    }

    req.user = session.user;
    next();
  } catch (error) {
    console.error("Error checking session:", error);
    res.status(500).json({ error: "Failed to check session" });
  }
}

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "Server is running" });
});

// Notes endpoints - protected, and each user only sees their own notes
app.get("/api/notes", requireAuth, async (req, res) => {
  try {
    const db = getDatabase();

    const notes = await db
      .collection("notes")
      .find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    res.json(notes);
  } catch (error) {
    console.error("Error fetching notes:", error);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
});

app.post("/api/notes", requireAuth, async (req, res) => {
  try {
    const db = getDatabase();
    const { content } = req.body;

    if (!content || content.trim() === "") {
      return res.status(400).json({ error: "Content is required" });
    }

    const note = {
      content: content.trim(),
      userId: req.user.id,
      createdAt: new Date().toISOString()
    };

    await db.collection("notes").insertOne(note);

    res.status(201).json(note);
  } catch (error) {
    console.error("Error creating note:", error);
    res.status(500).json({ error: "Failed to create note" });
  }
});

const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\nShutting down gracefully...");
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
});
