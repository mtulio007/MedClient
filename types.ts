export interface Patient {
  id: number;
  name: string;
  age: number;
  weight: number;
  email: string;
  phone: string;
  created_at: string;
}

export interface Schedule {
  id: number;
  patient_id: number;
  patient_name?: string;
  date: string;
  time: string;
  reason: string;
  status: 'pending' | 'completed' | 'cancelled';
  created_at: string;
}

export interface MedicalRecord {
  id: number;
  patient_id: number;
  date: string;
  notes: string;
  diagnosis: string;
  prescription: string;
  considerations?: string;
  file_path?: string;
  created_at: string;
}

export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  crm: string;
  email: string;
  phone: string;
  created_at: string;
}
