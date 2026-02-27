import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("kredipam.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    full_name TEXT,
    balance_usd REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    kyc_status TEXT DEFAULT 'pending', -- pending, verified, rejected
    total_volume REAL DEFAULT 0,
    references_count INTEGER DEFAULT 0,
    level2_referrals INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    amount REAL,
    currency TEXT,
    type TEXT, -- deposit, withdrawal, transfer, loan
    status TEXT, -- completed, pending, failed
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS loan_applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    amount REAL,
    profession TEXT,
    monthly_income REAL,
    social_link TEXT,
    purpose TEXT,
    status TEXT DEFAULT 'pending', -- pending, approved, rejected
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

// Seed a demo user if not exists
const seedUser = db.prepare("SELECT * FROM users WHERE email = ?").get("tguerlin5@gmail.com");
if (!seedUser) {
  db.prepare("INSERT INTO users (email, full_name, balance_usd, total_volume, created_at) VALUES (?, ?, ?, ?, ?)").run(
    "tguerlin5@gmail.com",
    "Thomas Guerlin",
    1250.50,
    8500.00,
    new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString() // 400 days ago
  );
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/user", (req, res) => {
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get("tguerlin5@gmail.com") as any;
    if (!user) return res.status(404).json({ error: "User not found" });
    
    // Calculate eligibility
    const accountAgeDays = Math.floor((Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24));
    
    const eligibility = {
      level1: accountAgeDays >= 90 && user.total_volume >= 600,
      level2: accountAgeDays >= 180 && user.total_volume >= 2500 && user.references_count >= 5,
      level3: accountAgeDays >= 365 && user.total_volume >= 7500 && user.level2_referrals >= 2,
    };

    res.json({ ...user, accountAgeDays, eligibility });
  });

  app.get("/api/transactions", (req, res) => {
    const user = db.prepare("SELECT id FROM users WHERE email = ?").get("tguerlin5@gmail.com") as any;
    const transactions = db.prepare("SELECT * FROM transactions WHERE user_id = ? ORDER BY created_at DESC LIMIT 10").all(user.id);
    res.json(transactions);
  });

  app.post("/api/loans", (req, res) => {
    const { amount, profession, monthly_income, social_link, purpose } = req.body;
    const user = db.prepare("SELECT id FROM users WHERE email = ?").get("tguerlin5@gmail.com") as any;
    
    try {
      db.prepare(`
        INSERT INTO loan_applications (user_id, amount, profession, monthly_income, social_link, purpose)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(user.id, amount, profession, monthly_income, social_link, purpose);
      
      res.json({ success: true, message: "Demande de prêt soumise avec succès." });
    } catch (error) {
      res.status(500).json({ error: "Erreur lors de la soumission." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
