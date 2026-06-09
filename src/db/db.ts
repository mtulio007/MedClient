import initSqlJs from 'sql.js';
import { v4 as uuidv4 } from 'uuid';
import type { Patient, Consultation } from '../types';

let db: any = null;

export async function initDB(): Promise<void> {
  const SQL = await initSqlJs({
    locateFile: file => `https://sql.js.org/dist/${file}`
  });
  db = new SQL.Database();

  db.run(`
    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      weight REAL NOT NULL,
      height REAL NOT NULL,
      bmi REAL,
      created_at TEXT NOT NULL
    );
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS consultations (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    );
  `);

  console.log('DB initialized');
}

export function getDB() {
  if (!db) throw new Error('DB not initialized');
  return db;
}

export function createPatient(patient: Omit<Patient, 'id' | 'createdAt' | 'bmi'>): Patient {
  const id = uuidv4();
  const now = new Date().toISOString();
  const bmi = patient.weight / Math.pow(patient.height / 100, 2);
  getDB().run(
    'INSERT INTO patients (id, name, age, weight, height, bmi, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, patient.name, patient.age, patient.weight, patient.height, bmi, now]
  );
  return { id, ...patient, bmi, createdAt: now };
}

export function getPatients(): Patient[] {
  const res = getDB().exec('SELECT * FROM patients ORDER BY created_at DESC');
  if (!res[0]) return [];
  return res[0].values.map(([id, name, age, weight, height, bmi, createdAt]: any) => ({
    id: id as string,
    name: name as string,
    age: Number(age),
    weight: Number(weight),
    height: Number(height),
    bmi: Number(bmi),
    createdAt: createdAt as string
  }));
}

export function createConsultation(consult: Omit<Consultation, 'id' | 'createdAt'>): Consultation {
  const id = uuidv4();
  const now = new Date().toISOString();
  getDB().run(
    'INSERT INTO consultations (id, patient_id, date, notes, created_at) VALUES (?, ?, ?, ?, ?)',
    [id, consult.patientId, consult.date, consult.notes, now]
  );
  return { id, ...consult, createdAt: now };
}

export function getConsultations(patientId: string): Consultation[] {
  const stmt = getDB().prepare('SELECT * FROM consultations WHERE patient_id = ? ORDER BY date DESC');
  stmt.bind([patientId]);
  const consultations: Consultation[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    consultations.push({
      id: row.id as string,
      patientId: row.patient_id as string,
      date: row.date as string,
      notes: row.notes as string || '',
      createdAt: row.created_at as string
    });
  }
  stmt.free();
  return consultations;
}
