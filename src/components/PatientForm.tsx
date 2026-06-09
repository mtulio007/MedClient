import React from 'react';
import { createPatient } from '../db/db';
import type { Patient } from '../types';

interface Props {
  onPatientCreated: (patient: Patient) => void;
}

export const PatientForm: React.FC<Props> = ({ onPatientCreated }) => {
  const [form, setForm] = React.useState({ name: '', age: 0, weight: 0, height: 0 });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || form.age <= 0 || form.weight <= 0 || form.height <= 0) return;
    const patient = createPatient(form);
    onPatientCreated(patient);
    setForm({ name: '', age: 0, weight: 0, height: 0 });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Nome</label>
        <input 
          type="text" 
          value={form.name} 
          onChange={e => setForm({ ...form, name: e.target.value })} 
          className="w-full p-2 border rounded" 
          required 
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Idade</label>
          <input 
            type="number" 
            value={form.age} 
            onChange={e => setForm({ ...form, age: Number(e.target.value) })} 
            className="w-full p-2 border rounded" 
            required 
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Peso (kg)</label>
          <input 
            type="number" 
            step="0.1" 
            value={form.weight} 
            onChange={e => setForm({ ...form, weight: Number(e.target.value) })} 
            className="w-full p-2 border rounded" 
            required 
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Altura (cm)</label>
          <input 
            type="number" 
            step="0.1" 
            value={form.height} 
            onChange={e => setForm({ ...form, height: Number(e.target.value) })} 
            className="w-full p-2 border rounded" 
            required 
          />
        </div>
      </div>
      <button type="submit" className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
        Cadastrar Paciente
      </button>
    </form>
  );
};
