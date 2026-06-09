import React, { useState, useEffect } from 'react';
import type { Consultation } from '../types';
import { getConsultations } from '../db/db';

interface Props {
  patientId: string;
}

export const ConsultationHistory: React.FC<Props> = ({ patientId }) => {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setConsultations(getConsultations(patientId));
      } catch (e) {
        console.error('Failed to load consultations', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [patientId]);

  if (loading) return <div>Carregando histórico...</div>;

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Histórico de Consultas</h2>
      <div className="grid gap-4">
        {consultations.map((consult) => (
          <div key={consult.id} className="p-4 border rounded-lg bg-white">
            <p className="text-lg font-semibold">{new Date(consult.date).toLocaleDateString('pt-BR')}</p>
            <p>{consult.notes || 'Sem observações'}</p>
            <p className="text-sm text-gray-500 mt-1">{new Date(consult.createdAt).toLocaleDateString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        ))}
        {consultations.length === 0 && (
          <p className="text-gray-500">Nenhuma consulta encontrada.</p>
        )}
      </div>
    </div>
  );
};
