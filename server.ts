import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import cors from "cors";
import multer from "multer";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT ?? 3000);

  // Prevent the typical dev crash when another instance is already using the port.
  // If the port is busy, fail fast with a clear message.
  // (We do not auto-switch ports per your instruction.)


  // Database setup
  const db = new Database("medclient.db");
  db.pragma("journal_mode = WAL");

  // Migration for new fields in existing database
  try { db.exec("ALTER TABLE medical_records ADD COLUMN considerations TEXT"); } catch (e) {}
  try { db.exec("ALTER TABLE medical_records ADD COLUMN file_path TEXT"); } catch (e) {}

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER,
      weight REAL,
      email TEXT,
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      reason TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS medical_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER,
      date TEXT NOT NULL,
      notes TEXT,
      diagnosis TEXT,
      prescription TEXT,
      considerations TEXT,
      file_path TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialty TEXT,
      crm TEXT,
      email TEXT,
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  app.use(cors());
  app.use(express.json());

  // Ensure uploads dir exists
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
  }
  
  // Serve static files from uploads
  app.use('/uploads', express.static(uploadsDir));

  // Multer config
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_'))
  });
  const upload = multer({ storage });

  // API Routes
  app.get("/api/patients", (req, res) => {
    const patients = db.prepare("SELECT * FROM patients ORDER BY name ASC").all();
    res.json(patients);
  });

  app.post("/api/patients", (req, res) => {
    const { name, age, weight, email, phone } = req.body;
    const info = db.prepare("INSERT INTO patients (name, age, weight, email, phone) VALUES (?, ?, ?, ?, ?)")
      .run(name, age, weight, email, phone);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/patients/:id", (req, res) => {
    const patient = db.prepare("SELECT * FROM patients WHERE id = ?").get(req.params.id);
    res.json(patient);
  });

  app.put("/api/patients/:id", (req, res) => {
    const { name, age, weight, email, phone } = req.body;
    db.prepare("UPDATE patients SET name = ?, age = ?, weight = ?, email = ?, phone = ? WHERE id = ?")
      .run(name, age, weight, email, phone, req.params.id);
    res.json({ success: true });
  });

  app.get("/api/schedules", (req, res) => {
    const schedules = db.prepare(`
      SELECT s.*, p.name as patient_name 
      FROM schedules s 
      JOIN patients p ON s.patient_id = p.id 
      ORDER BY s.date ASC, s.time ASC
    `).all();
    res.json(schedules);
  });

  app.post("/api/schedules", (req, res) => {
    const { patient_id, date, time, reason } = req.body;
    const info = db.prepare("INSERT INTO schedules (patient_id, date, time, reason) VALUES (?, ?, ?, ?)")
      .run(patient_id, date, time, reason);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/patients/:id/records", (req, res) => {
    const records = db.prepare("SELECT * FROM medical_records WHERE patient_id = ? ORDER BY date DESC").all(req.params.id);
    res.json(records);
  });

  app.post("/api/medical-records", upload.single('file'), (req, res) => {
    const { patient_id, date, notes, diagnosis, prescription, considerations } = req.body;
    const file_path = req.file ? `/uploads/${req.file.filename}` : null;
    
    const info = db.prepare("INSERT INTO medical_records (patient_id, date, notes, diagnosis, prescription, considerations, file_path) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(patient_id, date, notes, diagnosis, prescription, considerations || '', file_path);
    res.json({ id: info.lastInsertRowid });
  });

  // Doctor Routes
  app.get("/api/doctors", (req, res) => {
    const doctors = db.prepare("SELECT * FROM doctors ORDER BY name ASC").all();
    res.json(doctors);
  });

  app.post("/api/doctors", (req, res) => {
    const { name, specialty, crm, email, phone } = req.body;
    const info = db.prepare("INSERT INTO doctors (name, specialty, crm, email, phone) VALUES (?, ?, ?, ?, ?)")
      .run(name, specialty, crm, email, phone);
    res.json({ id: info.lastInsertRowid });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`MedClient server running on http://localhost:${PORT}`);
  });

  server.on("error", (err: any) => {
    if (err?.code === "EADDRINUSE") {
      console.error(
        `Port ${PORT} is already in use. Stop the other server/process using port ${PORT} and try again.`
      );
    }

    // Re-throw so the process exits (faster to notice in dev).
    throw err;
  });
}

startServer().catch(console.error);
