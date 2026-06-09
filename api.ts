import { Patient, Schedule, MedicalRecord, Doctor } from "./types";

const API_URL = "/api";

export const api = {
  // Doctors
  getDoctors: async (): Promise<Doctor[]> => {
    const res = await fetch(`${API_URL}/doctors`);
    return res.json();
  },
  createDoctor: async (doctor: Omit<Doctor, "id" | "created_at">): Promise<{ id: number }> => {
    const res = await fetch(`${API_URL}/doctors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(doctor),
    });
    return res.json();
  },

  // Patients
  getPatients: async (): Promise<Patient[]> => {
    const res = await fetch(`${API_URL}/patients`);
    return res.json();
  },
  getPatient: async (id: number): Promise<Patient> => {
    const res = await fetch(`${API_URL}/patients/${id}`);
    return res.json();
  },
  createPatient: async (patient: Omit<Patient, "id" | "created_at">): Promise<{ id: number }> => {
    const res = await fetch(`${API_URL}/patients`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patient),
    });
    return res.json();
  },
  updatePatient: async (id: number, patient: Partial<Patient>): Promise<{ success: boolean }> => {
    const res = await fetch(`${API_URL}/patients/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patient),
    });
    return res.json();
  },

  // Schedules
  getSchedules: async (): Promise<Schedule[]> => {
    const res = await fetch(`${API_URL}/schedules`);
    return res.json();
  },
  createSchedule: async (schedule: Omit<Schedule, "id" | "status" | "created_at">): Promise<{ id: number }> => {
    const res = await fetch(`${API_URL}/schedules`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(schedule),
    });
    return res.json();
  },

  // Medical Records
  getRecords: async (patientId: number): Promise<MedicalRecord[]> => {
    const res = await fetch(`${API_URL}/patients/${patientId}/records`);
    return res.json();
  },
  createRecord: async (record: FormData): Promise<{ id: number }> => {
    const res = await fetch(`${API_URL}/medical-records`, {
      method: "POST",
      body: record,
    });
    return res.json();
  },
};
