export interface Patient {
  id: string;
  name: string;
  age: number;
  weight: number;
  height: number;
  bmi?: number;
  createdAt: string;
}

export interface Consultation {
  id: string;
  patientId: string;
  date: string;
  notes: string;
  createdAt: string;
}

export interface Exam {
  id: string;
  consultationId: string;
  name: string;
  fileData: string;
  mimeType: string;
  size: number;
}
