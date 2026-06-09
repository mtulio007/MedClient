import React, { useState, useEffect } from 'react';
import { initDB } from './db/db';
import { PatientList } from './components/PatientList';
import { PatientForm } from './components/PatientForm';
import { ConsultationHistory } from './components/ConsultationHistory';
import type { Patient } from './types';

function App() {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [tab, setTab] = useState<'list' | 'form' | 'history'>('list');

  useEffect(() => {
    initDB().catch(console.error);
  }, []);

  const handlePatientCreated = (patient: Patient) => {
    setSelectedPatient(patient);
    setTab('history');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white/80 backdrop-blur-md shadow-lg border-b">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            🩺 MedClient
          </h1>
          <p className="text-gray-600 mt-1">Medicina preventiva e social</p>
        </div>
      </header>
      <div className="max-w-6xl mx-auto p-6 grid lg:grid-cols-3 gap-8">
        <aside className="lg:col-span-1 space-y-4 bg-white/50 backdrop-blur-md rounded-2xl p-6 shadow-xl">
          <button 
            onClick={() => setTab('list')} 
            className={`w-full p-4 rounded-xl transition-all duration-200 ${tab === 'list' ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg transform scale-105' : 'bg-white/70 hover:bg-white shadow-md'}`}
          >
            📋 Lista de Pacientes
          </button>
          <button 
            onClick={() => setTab('form')} 
            className={`w-full p-4 rounded-xl transition-all duration-200 ${tab === 'form' ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg transform scale-105' : 'bg-white/70 hover:bg-white shadow-md'}`}
          >
            ➕ Novo Paciente
          </button>
        </aside>
        <main className="lg:col-span-2 bg-white/70 backdrop-blur-md rounded-2xl shadow-2xl p-8">
          {tab === 'list' && (
            <PatientList onSelectPatient={setSelectedPatient} />
          )}
          {tab === 'form' && (
            <PatientForm onPatientCreated={handlePatientCreated} />
          )}
          {tab === 'history' && selectedPatient && (
            <ConsultationHistory patientId={selectedPatient.id} />
          )}
          {tab !== 'list' && tab !== 'form' && !selectedPatient && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👤</div>
              <h3 className="text-2xl font-bold mb-2">Selecione um paciente</h3>
              <p className="text-gray-600">Use a lista ou cadastre um novo paciente</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
