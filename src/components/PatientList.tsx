import React, { useState, useEffect } from 'react';
import type { Patient } from '../types';
import { getPatients, initDB } from '../db/db';

interface Props {
  onSelectPatient: (patient: Patient) => void;
}

export const PatientList: React.FC<Props> = ({ onSelectPatient }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        await initDB();
        setPatients(getPatients());
      } catch (e) {
        console.error('Failed to load patients', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <div>Carregando...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Pacientes</h2>
      <div className="grid gap-4">
        {patients.map((patient) => (
          <div key={patient.id} className="p-4 border rounded-lg hover:shadow-md cursor-pointer bg-white" onClick={() => onSelectPatient(patient)}>
            <h3 className="font-semibold">{patient.name}</h3>
            <p>Idade: {patient.age} | BMI: {patient.bmi?.toFixed(1)}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
