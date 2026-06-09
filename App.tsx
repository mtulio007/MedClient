/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  LayoutDashboard,
  Plus,
  Search,
  ChevronRight,
  Weight,
  User,
  Settings,
  Menu,
  X,
  ArrowRight,
  Stethoscope,
  Info,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from './api';
import { Patient, Schedule, MedicalRecord, Doctor } from './types';
import { format, isToday, isFuture, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type View = 'dashboard' | 'patients' | 'agenda' | 'patient-detail' | 'doctors';

export default function App() {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [showAddSchedule, setShowAddSchedule] = useState(false);
  const [showAddDoctor, setShowAddDoctor] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const p = await api.getPatients();
      const s = await api.getSchedules();
      const d = await api.getDoctors();
      setPatients(p);
      setSchedules(s);
      setDoctors(d);
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
    }
  };

  const handlePatientClick = (id: number) => {
    setSelectedPatientId(id);
    setActiveView('patient-detail');
  };

  return (
    <div className="flex h-screen bg-slate-100 text-slate-900 font-sans selection:bg-primary/20 relative">
      {/* Sidebar Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden" 
          onClick={() => setSidebarOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "bg-slate-900 transition-all duration-300 flex flex-col shadow-xl z-50 fixed inset-y-0 left-0 md:relative h-full",
        isSidebarOpen ? "translate-x-0 w-64" : "-translate-x-full md:translate-x-0 md:w-20"
      )}>
        <div className="p-8 flex items-center gap-3">
          <div className="w-8 h-8 text-primary flex items-center justify-center font-black text-2xl">M</div>
          {isSidebarOpen && <span className="font-extrabold text-2xl tracking-tighter text-white">MedClient</span>}
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          <NavItem 
            icon={<LayoutDashboard size={18} />} 
            label="Dashboard" 
            active={activeView === 'dashboard'} 
            onClick={() => setActiveView('dashboard')}
            isOpen={isSidebarOpen}
          />
          <NavItem 
            icon={<Stethoscope size={18} />} 
            label="Médicos" 
            active={activeView === 'doctors'} 
            onClick={() => setActiveView('doctors')}
            isOpen={isSidebarOpen}
          />
          <NavItem 
            icon={<Users size={18} />} 
            label="Pacientes" 
            active={activeView === 'patients' || activeView === 'patient-detail'} 
            onClick={() => setActiveView('patients')}
            isOpen={isSidebarOpen}
          />
          <NavItem 
            icon={<Calendar size={18} />} 
            label="Agenda" 
            active={activeView === 'agenda'} 
            onClick={() => setActiveView('agenda')}
            isOpen={isSidebarOpen}
          />
        </nav>

        <div className="p-6 mt-auto">
          {isSidebarOpen && (
            <div className="text-[10px] text-slate-500 font-mono uppercase tracking-widest opacity-60">
              Vite + SQLite v2.4.0
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 md:h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors">
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="hidden md:block">
              <h2 className="text-xl font-bold tracking-tight">Olá, Dr. Silva</h2>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-slate-200 text-xs font-bold text-emerald-500 shadow-sm">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Nuvem Sincronizada
            </div>
            
            <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
              <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold overflow-hidden border-2 border-slate-100 shadow-sm">
                <img src="https://picsum.photos/seed/doctor/100/100" alt="Avatar" referrerPolicy="no-referrer" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-10 bg-slate-100">
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' && (
              <DashboardView 
                patients={patients} 
                schedules={schedules} 
                onPatientClick={handlePatientClick}
                onAddSchedule={() => setShowAddSchedule(true)}
              />
            )}
            {activeView === 'patients' && (
              <PatientsView 
                patients={patients} 
                onPatientClick={handlePatientClick}
                onAddPatient={() => setShowAddPatient(true)}
              />
            )}
            {activeView === 'agenda' && (
              <AgendaView 
                schedules={schedules} 
                onPatientClick={handlePatientClick}
                onAddSchedule={() => setShowAddSchedule(true)}
              />
            )}
            {activeView === 'doctors' && (
              <DoctorsView 
                doctors={doctors}
                onAddDoctor={() => setShowAddDoctor(true)}
              />
            )}
            {activeView === 'patient-detail' && selectedPatientId && (
              <PatientDetailView 
                patientId={selectedPatientId} 
                onBack={() => setActiveView('patients')} 
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Modals */}
      {showAddPatient && (
        <AddPatientModal 
          onClose={() => setShowAddPatient(false)} 
          onSuccess={() => { setShowAddPatient(false); loadData(); }} 
        />
      )}
      {showAddSchedule && (
        <AddScheduleModal 
          patients={patients}
          schedules={schedules}
          onClose={() => setShowAddSchedule(false)} 
          onSuccess={() => { setShowAddSchedule(false); loadData(); }} 
        />
      )}
      {showAddDoctor && (
        <AddDoctorModal 
          onClose={() => setShowAddDoctor(false)} 
          onSuccess={() => { setShowAddDoctor(false); loadData(); }} 
        />
      )}
    </div>
  );
}

function NavItem({ icon, label, active, onClick, isOpen }: { 
  icon: React.ReactNode, 
  label: string, 
  active: boolean, 
  onClick: () => void,
  isOpen: boolean
}) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
        active 
          ? "bg-primary text-white shadow-lg shadow-blue-900/40" 
          : "text-slate-400 hover:bg-white/10 hover:text-white",
        !isOpen && "justify-center px-2"
      )}
    >
      <div className="shrink-0">
        {icon}
      </div>
      {isOpen && <span className="font-semibold text-sm">{label}</span>}
    </button>
  );
}

function DashboardView({ patients, schedules, onPatientClick, onAddSchedule }: { patients: Patient[], schedules: Schedule[], onPatientClick: (id: number) => void, onAddSchedule: () => void }) {
  const upcomingSchedules = schedules.filter(s => isFuture(parseISO(s.date)) || isToday(parseISO(s.date))).slice(0, 5);
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Agenda de Hoje */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight">Agenda de Hoje</h2>
            <button
              onClick={onAddSchedule}
              className="bg-primary hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/30 transition-all active:scale-95 w-full sm:w-auto"
            >
              + Novo Agendamento
            </button>
          </div>
          
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-2">
            {upcomingSchedules.length > 0 ? (
              <div className="space-y-2">
                {upcomingSchedules.map(schedule => (
                  <div key={schedule.id} className="p-4 flex items-center gap-4 bg-slate-50 rounded-xl border-l-4 border-primary hover:shadow-md transition-all group">
                    <div className="w-20 font-bold text-primary text-sm flex items-center justify-center border-r border-slate-200 pr-4">
                      {schedule.time}
                    </div>
                    <div className="flex-1">
                      <span className="font-bold text-slate-800 block text-[15px]">{schedule.patient_name}</span>
                      <span className="text-xs text-slate-500 font-medium">{schedule.reason} • 45 min</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm",
                        schedule.status === 'pending' ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                      )}>
                        {schedule.status === 'pending' ? 'Aguardando' : 'Confirmado'}
                      </span>
                      <button 
                        onClick={() => onPatientClick(schedule.patient_id)}
                        className="p-2 text-slate-300 group-hover:text-primary transition-colors"
                      >
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-16 text-center text-slate-400 font-medium">Nenhum atendimento para hoje.</div>
            )}
          </div>
        </div>

        {/* Right: Prontuário Ativo */}
        <div className="lg:col-span-4 space-y-6">
          <h2 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight">Prontuário Ativo</h2>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 flex flex-col gap-8 h-full">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Buscar paciente..." 
                className="w-full h-12 pl-11 pr-4 bg-slate-100 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              />
            </div>

            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-slate-200 mx-auto mb-4 border-4 border-white shadow-sm overflow-hidden">
                <img src="https://picsum.photos/seed/patient/100/100" alt="Patient" referrerPolicy="no-referrer" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 tracking-tight">Ana Paula Souza</h3>
              <p className="text-sm text-slate-500 font-medium uppercase tracking-widest mt-1">34 anos • Feminino</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-primary-light p-4 rounded-xl text-center border border-blue-100">
                <span className="block text-2xl font-extrabold text-primary tracking-tight">62.5 kg</span>
                <span className="text-[10px] font-bold uppercase text-slate-700 tracking-widest mt-1">Peso</span>
              </div>
              <div className="bg-primary-light p-4 rounded-xl text-center border border-blue-100">
                <span className="block text-2xl font-extrabold text-primary tracking-tight">1.68 m</span>
                <span className="text-[10px] font-bold uppercase text-slate-700 tracking-widest mt-1">Altura</span>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100/60">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Histórico Recente</h4>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="shrink-0 w-1.5 h-1.5 bg-primary rounded-full mt-2" />
                  <div>
                    <span className="block text-xs font-bold text-slate-900 uppercase">12 Set 2023</span>
                    <p className="text-xs text-slate-500 leading-relaxed">Acompanhamento cardiológico de rotina.</p>
                  </div>
                </div>
              </div>
            </div>

            <button className="w-full py-4 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-blue-500/30 hover:bg-blue-700 transition-all mt-auto">
              Ver Prontuário Completo
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, icon, color }: { title: string, value: number, icon: React.ReactNode, color: 'blue' | 'emerald' | 'amber' | 'rose' }) {
  const colors = {
    blue: "bg-primary text-white shadow-blue-500/30",
    emerald: "bg-emerald-500 text-white shadow-emerald-500/30",
    amber: "bg-amber-500 text-white shadow-amber-500/30",
    rose: "bg-rose-500 text-white shadow-rose-500/30"
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-center gap-6">
      <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center p-3 shadow-lg", colors[color])}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <p className="text-3xl font-black text-slate-900 tracking-tighter">{value}</p>
      </div>
    </div>
  );
}


function QuickAction({ icon, label, description, active }: { icon: React.ReactNode, label: string, description: string, active?: boolean }) {
  return (
    <button className={cn(
      "w-full p-4 rounded-2xl text-left border transition-all duration-200 group flex items-center gap-4",
      active ? "bg-slate-900 border-slate-900 text-white shadow-lg shadow-slate-200" : "bg-white border-slate-200 text-slate-800 hover:bg-slate-50"
    )}>
      <div className={cn("p-2 rounded-lg", active ? "bg-slate-800 text-blue-400" : "bg-blue-50 text-blue-600 group-hover:bg-blue-100")}>
        {icon}
      </div>
      <div>
        <p className="font-bold">{label}</p>
        <p className={cn("text-xs", active ? "text-slate-400" : "text-slate-500")}>{description}</p>
      </div>
    </button>
  );
}

function DoctorsView({ doctors, onAddDoctor }: { doctors: Doctor[], onAddDoctor: () => void }) {
  const [search, setSearch] = useState('');
  const filtered = doctors.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.specialty.toLowerCase().includes(search.toLowerCase()));

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-800">Médicos</h1>
          <p className="text-slate-500 font-medium">Cadastre e gerencie o corpo clínico</p>
        </div>
        <button 
          onClick={onAddDoctor}
          className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl hover:bg-black transition-all shadow-lg shadow-slate-900/20 font-bold w-full sm:w-auto"
        >
          <Plus size={20} />
          Cadastrar Médico
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
          <Search size={20} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou especialidade..." 
            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 placeholder:text-slate-400 font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase text-slate-400 tracking-[0.15em] font-extrabold border-b border-slate-100">
                <th className="px-8 py-5">Médico</th>
                <th className="px-8 py-5">Especialidade / CRM</th>
                <th className="px-8 py-5">Contato</th>
                <th className="px-8 py-5">Cadastro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(doctor => (
                <tr key={doctor.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-lg border border-slate-200">
                        {doctor.name.charAt(0)}
                      </div>
                      <p className="font-bold text-slate-800 tracking-tight">{doctor.name}</p>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-800 text-sm font-bold">{doctor.specialty}</span>
                      <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded border border-slate-200 w-fit">CRM {doctor.crm}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col text-sm font-medium">
                      <span className="text-slate-800">{doctor.phone}</span>
                      <span className="text-slate-400 text-xs">{doctor.email}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-500 font-medium">
                    {format(parseISO(doctor.created_at), 'dd MMM yyyy', { locale: ptBR })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-20 text-center text-slate-400 font-medium">
              Nenhum médico encontrado.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function PatientsView({ patients, onPatientClick, onAddPatient }: { patients: Patient[], onPatientClick: (id: number) => void, onAddPatient: () => void }) {
  const [search, setSearch] = useState('');
  
  const filtered = patients.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-800">Pacientes</h1>
          <p className="text-slate-500 font-medium">Gerencie o cadastro e histórico clínico completo</p>
        </div>
        <button 
          onClick={onAddPatient}
          className="flex items-center justify-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/30 font-bold w-full sm:w-auto"
        >
          <Plus size={20} />
          Cadastrar Paciente
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
          <Search size={20} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Buscar por nome ou e-mail..." 
            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 placeholder:text-slate-400 font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] uppercase text-slate-400 tracking-[0.15em] font-extrabold border-b border-slate-100">
                <th className="px-8 py-5">Paciente</th>
                <th className="px-8 py-5">Informações</th>
                <th className="px-8 py-5">Contato</th>
                <th className="px-8 py-5">Data Cadastro</th>
                <th className="px-8 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(patient => (
                <tr key={patient.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 rounded-full bg-primary-light text-primary flex items-center justify-center font-bold text-lg border border-blue-100">
                        {patient.name.charAt(0)}
                      </div>
                      <p className="font-bold text-slate-800 tracking-tight">{patient.name}</p>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col gap-1">
                      <span className="text-slate-800 text-sm font-bold">{patient.age} anos</span>
                      <span className="text-slate-500 text-xs font-medium flex items-center gap-1.5 uppercase tracking-wider"><Weight size={12}/> {patient.weight} kg</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex flex-col text-sm font-medium">
                      <span className="text-slate-800">{patient.phone}</span>
                      <span className="text-slate-400 text-xs">{patient.email}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-500 font-medium">
                    {format(parseISO(patient.created_at), 'dd MMM yyyy', { locale: ptBR })}
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button 
                      onClick={() => onPatientClick(patient.id)}
                      className="bg-slate-100 text-slate-600 hover:bg-primary hover:text-white px-4 py-2 rounded-lg font-bold text-xs transition-all flex items-center gap-2 ml-auto"
                    >
                      ABRIR PRONTUÁRIO
                      <ChevronRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-20 text-center text-slate-400 font-medium">
              Nenhum paciente encontrado.
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function AgendaView({ schedules, onPatientClick, onAddSchedule }: { schedules: Schedule[], onPatientClick: (id: number) => void, onAddSchedule: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-800">Agenda Médica</h1>
          <p className="text-slate-500 font-medium">Controle seus horários e agendamentos</p>
        </div>
        <button 
          onClick={onAddSchedule}
          className="flex items-center justify-center gap-2 bg-primary text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/30 font-bold w-full sm:w-auto"
        >
          <Calendar size={20} />
          Novo Agendamento
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {schedules.map(schedule => (
          <div key={schedule.id} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-6 relative overflow-hidden group hover:shadow-xl transition-all border-l-[6px] border-l-primary">
            <div className={cn(
              "absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
              schedule.status === 'pending' ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
            )}>
              {schedule.status === 'pending' ? 'Pendente' : 'Concluído'}
            </div>
            
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-2xl bg-primary-light flex flex-col items-center justify-center text-primary font-black shadow-inner border border-blue-50">
                <span className="text-2xl leading-none">{format(parseISO(schedule.date), 'dd')}</span>
                <span className="text-[10px] uppercase tracking-widest mt-1">{format(parseISO(schedule.date), 'MMM', { locale: ptBR })}</span>
              </div>
              <div>
                <p className="font-black text-2xl text-slate-800 tracking-tighter">{schedule.time}</p>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{format(parseISO(schedule.date), 'EEEE', { locale: ptBR })}</p>
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-slate-50">
              <div className="flex items-center gap-3 text-slate-800 font-bold">
                <User size={18} className="text-primary" />
                {schedule.patient_name}
              </div>
              <div className="bg-slate-50 p-3 rounded-xl text-slate-500 text-xs font-medium italic border border-slate-100 leading-relaxed">
                "{schedule.reason}"
              </div>
            </div>

            <div className="mt-2 flex gap-3">
              <button className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-200 transition-all">Remarcar</button>
              <button onClick={() => onPatientClick(schedule.patient_id)} className="flex-1 bg-primary text-white py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-md shadow-blue-500/20 hover:bg-blue-700 transition-all">Atender</button>
            </div>
          </div>
        ))}
        {schedules.length === 0 && (
          <div className="col-span-full bg-white p-24 rounded-3xl border-2 border-dashed border-slate-200 text-center text-slate-400 font-bold tracking-tight">
            Nenhum agendamento para exibir.
          </div>
        )}
      </div>
    </motion.div>
  );
}

function PatientDetailView({ patientId, onBack }: { patientId: number, onBack: () => void }) {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [showEditPatient, setShowEditPatient] = useState(false);

  useEffect(() => { loadDetails(); }, [patientId]);

  const loadDetails = async () => {
    try {
      const p = await api.getPatient(patientId);
      const r = await api.getRecords(patientId);
      setPatient(p);
      setRecords(r);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  if (loading) return <div className="p-20 text-center font-bold text-slate-400 animate-pulse">Carregando prontuário...</div>;
  if (!patient) return <div>Paciente não encontrado.</div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="max-w-5xl mx-auto space-y-10 pb-20"
    >
      <button onClick={onBack} className="text-slate-400 hover:text-primary flex items-center gap-2 font-black text-xs uppercase tracking-widest transition-colors">
        <ChevronRight size={18} className="rotate-180" />
        Voltar para a lista
      </button>

      <div className="bg-white p-10 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
        
        <div className="flex flex-col md:flex-row gap-10 items-center md:items-start text-center md:text-left">
          <div className="w-20 h-20 md:w-28 md:h-28 rounded-3xl bg-slate-900 flex items-center justify-center text-white text-3xl md:text-4xl font-black shadow-2xl shadow-slate-900/20">
            {patient.name.charAt(0)}
          </div>
          <div className="space-y-6 flex-1">
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tighter leading-tight">{patient.name}</h1>
              <p className="text-slate-500 font-bold text-sm uppercase tracking-widest mt-2 focus-within:">{patient.email} • {patient.phone}</p>
            </div>
            <div className="flex flex-wrap gap-4 justify-center md:justify-start">
              <InfoBadge label="Idade" value={`${patient.age} ANOS`} icon={<User size={14}/>} />
              <InfoBadge label="Peso" value={`${patient.weight} KG`} icon={<Weight size={14}/>} />
              <InfoBadge label="Cadastro" value={format(parseISO(patient.created_at), 'MMM yyyy', { locale: ptBR }).toUpperCase()} icon={<Calendar size={14}/>} />
            </div>
          </div>
          <div className="flex flex-col gap-3">
             <button className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">
               <Plus size={18} /> AGENDAR RETORNO
             </button>
             <button onClick={() => setShowEditPatient(true)} className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:bg-slate-100 transition-all flex items-center justify-center border border-slate-100"><Settings size={20}/></button>
          </div>
        </div>
      </div>

      <div className="space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tighter">Histórico de Evolução</h2>
            <button 
              onClick={() => setShowAddRecord(true)}
              className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-xl hover:bg-black transition-all shadow-lg shadow-slate-900/20 font-bold w-full sm:w-auto"
            >
            <Plus size={20} />
            Nova Consulta
          </button>
        </div>

          <div className="max-h-[600px] overflow-y-auto pr-4 custom-scrollbar space-y-8">
            {records.length > 0 ? records.map((record, i) => (
              <div key={record.id} className="relative pl-12">
                {i !== records.length - 1 && <div className="absolute top-8 bottom-0 left-[11px] w-[2px] bg-slate-200" />}
                <div className="absolute top-0 left-0 w-6 h-6 rounded-full bg-white border-[3px] border-primary shadow-sm flex items-center justify-center z-10" />
                
                <div className="bg-white p-8 rounded-3xl border border-slate-200 space-y-6 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <span className="font-extrabold text-slate-900 text-xl tracking-tight">{format(parseISO(record.date), "dd 'de' MMMM, yyyy", { locale: ptBR })}</span>
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full border border-slate-100">ID #{record.id}</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-3">
                      <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Diagnóstico Clínico</p>
                      <p className="text-slate-800 font-bold text-lg leading-snug">{record.diagnosis}</p>
                    </div>
                    <div className="space-y-3">
                      <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">Conduta / Terapia</p>
                      <p className="text-slate-800 font-bold text-lg leading-snug">{record.prescription}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3 bg-slate-50/80 p-6 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Notas de Exame</p>
                    <p className="text-slate-700 text-sm font-medium whitespace-pre-wrap leading-relaxed">{record.notes}</p>
                  </div>

                  {record.considerations && (
                    <div className="space-y-3 bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                      <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Considerações Médicas</p>
                      <p className="text-slate-800 text-sm font-bold whitespace-pre-wrap leading-relaxed">{record.considerations}</p>
                    </div>
                  )}

                  {record.file_path && (
                    <a href={record.file_path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-black transition-all shadow-md mt-4">
                      Visualizar Anexo
                    </a>
                  )}
                </div>
              </div>
            )) : (
              <div className="bg-white p-20 rounded-3xl border-2 border-dashed border-slate-200 text-center text-slate-400 font-bold tracking-tight">
                Nenhuma evolução registrada para este paciente.
              </div>
            )}
          </div>
        </div>

      {showAddRecord && (
        <AddRecordModal 
          patientId={patientId}
          onClose={() => setShowAddRecord(false)}
          onSuccess={() => { setShowAddRecord(false); loadDetails(); }}
        />
      )}

      {showEditPatient && patient && (
        <EditPatientModal 
          patient={patient}
          onClose={() => setShowEditPatient(false)}
          onSuccess={() => { setShowEditPatient(false); loadDetails(); }}
        />
      )}
    </motion.div>
  );
}

function InfoBadge({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 px-5 py-3 bg-primary-light border border-blue-100 rounded-2xl shadow-sm">
      <div className="text-primary">{icon}</div>
      <div className="flex flex-col">
        <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest">{label}</span>
        <span className="text-sm font-black text-primary tracking-tight">{value}</span>
      </div>
    </div>
  );
}

function EditPatientModal({ patient, onClose, onSuccess }: { patient: Patient, onClose: () => void, onSuccess: () => void }) {
  const [form, setForm] = useState({ name: patient.name, age: patient.age, weight: patient.weight, email: patient.email, phone: patient.phone });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.updatePatient(patient.id, form);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-10 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-tighter">Editar Paciente</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all"><X size={24}/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-10 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nome do Paciente</label>
            <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Idade</label>
              <input type="number" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.age} onChange={e => setForm({...form, age: parseInt(e.target.value) || 0})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Peso (kg)</label>
              <input type="number" step="0.1" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.weight} onChange={e => setForm({...form, weight: parseFloat(e.target.value) || 0})} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">E-mail</label>
            <input type="email" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Telefone</label>
            <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
          </div>
          <button type="submit" className="w-full h-16 bg-primary text-white rounded-2xl font-black text-lg mt-4 shadow-xl shadow-blue-500/30 hover:bg-blue-700 active:scale-[0.98] transition-all tracking-tight">SALVAR ALTERAÇÕES</button>
        </form>
      </motion.div>
    </div>
  );
}

function AddPatientModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
  const [form, setForm] = useState({ name: '', age: 0, weight: 0, email: '', phone: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createPatient(form);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-10 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-tighter">Novo Cadastro</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all"><X size={24}/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-10 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nome do Paciente</label>
            <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Idade</label>
              <input type="number" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.age} onChange={e => setForm({...form, age: parseInt(e.target.value) || 0})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Peso (kg)</label>
              <input type="number" step="0.1" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.weight} onChange={e => setForm({...form, weight: parseFloat(e.target.value) || 0})} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">E-mail</label>
            <input type="email" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Telefone</label>
            <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
          </div>
          <button type="submit" className="w-full h-16 bg-primary text-white rounded-2xl font-black text-lg mt-4 shadow-xl shadow-blue-500/30 hover:bg-blue-700 active:scale-[0.98] transition-all tracking-tight">SALVAR CADASTRO</button>
        </form>
      </motion.div>
    </div>
  );
}

function AddScheduleModal({ patients, schedules, onClose, onSuccess }: { patients: Patient[], schedules: Schedule[], onClose: () => void, onSuccess: () => void }) {
  const [form, setForm] = useState({ patient_id: 0, date: format(new Date(), 'yyyy-MM-dd'), time: '09:00', reason: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_id) return alert("Selecione um paciente");

    const selectedDateTime = new Date(`${form.date}T${form.time}`);
    if (selectedDateTime < new Date()) {
      return alert("Não é possível agendar em horários no passado.");
    }

    const isConflict = schedules.some(s => s.date === form.date && s.time === form.time && s.status !== 'cancelled');
    if (isConflict) {
      return alert("Este horário já está reservado.");
    }

    await api.createSchedule(form);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-10 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-tighter">Agendar Consulta</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all"><X size={24}/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-10 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Paciente</label>
            <select required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.patient_id} onChange={e => setForm({...form, patient_id: parseInt(e.target.value)})}>
              <option value="0">Selecione o paciente...</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Data</label>
              <input type="date" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-center" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Horário</label>
              <input type="time" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-center" value={form.time} onChange={e => setForm({...form, time: e.target.value})} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Objetivo da Visita</label>
            <textarea required rows={4} className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold resize-none" placeholder="Relato inicial ou motivo..." value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} />
          </div>
          <button type="submit" className="w-full h-16 bg-emerald-500 text-white rounded-2xl font-black text-lg mt-4 shadow-xl shadow-emerald-500/30 hover:bg-emerald-600 active:scale-[0.98] transition-all tracking-tight uppercase">CONFIRMAR HORÁRIO</button>
        </form>
      </motion.div>
    </div>
  );
}

function AddRecordModal({ patientId, onClose, onSuccess }: { patientId: number, onClose: () => void, onSuccess: () => void }) {
  const [form, setForm] = useState({ patient_id: patientId, date: format(new Date(), 'yyyy-MM-dd'), notes: '', diagnosis: '', prescription: '', considerations: '' });
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('patient_id', form.patient_id.toString());
    formData.append('date', form.date);
    formData.append('notes', form.notes);
    formData.append('diagnosis', form.diagnosis);
    formData.append('prescription', form.prescription);
    formData.append('considerations', form.considerations);
    if (file) {
      formData.append('file', file);
    }
    await api.createRecord(formData);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="bg-white rounded-[32px] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        <div className="p-8 md:p-10 border-b border-slate-100 flex items-center justify-between shrink-0">
          <h2 className="text-2xl font-black tracking-tighter">Registrar Evolução Clínica</h2>
          <button type="button" onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all"><X size={24}/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-6 overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Diagnóstico Resumo</label>
              <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-slate-900" value={form.diagnosis} onChange={e => setForm({...form, diagnosis: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Data</label>
              <input type="date" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-center text-slate-900" value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Conduta / Medicamentos</label>
            <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-slate-900" value={form.prescription} onChange={e => setForm({...form, prescription: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Considerações Médicas</label>
            <textarea required rows={3} className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold resize-none leading-relaxed text-slate-900" value={form.considerations} onChange={e => setForm({...form, considerations: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Notas Detalhadas</label>
            <textarea required rows={5} className="w-full p-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold resize-none leading-relaxed text-slate-900" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Anexar Arquivo (Opcional)</label>
            <input type="file" className="w-full p-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold text-slate-900" onChange={e => setFile(e.target.files?.[0] || null)} />
          </div>
          <div className="flex gap-4 pt-4">
            <button type="button" onClick={onClose} className="flex-1 h-16 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-200 transition-all">Descartar</button>
            <button type="submit" className="flex-[2] h-16 bg-slate-900 text-white rounded-2xl font-black text-lg shadow-xl shadow-slate-900/20 hover:bg-black active:scale-[0.98] transition-all tracking-tight">SALVAR PRONTUÁRIO</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function AddDoctorModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
  const [form, setForm] = useState({ name: '', specialty: '', crm: '', email: '', phone: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createDoctor(form);
    onSuccess();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="bg-white rounded-[32px] w-full max-w-md overflow-hidden shadow-2xl">
        <div className="p-10 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-2xl font-black tracking-tighter">Cadastro de Médico</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-all"><X size={24}/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-10 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nome Completo</label>
            <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Especialidade</label>
              <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.specialty} onChange={e => setForm({...form, specialty: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">CRM</label>
              <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.crm} onChange={e => setForm({...form, crm: e.target.value})} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">E-mail</label>
            <input type="email" required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Telefone</label>
            <input required className="w-full h-14 px-5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all font-bold" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
          </div>
          <button type="submit" className="w-full h-16 bg-slate-900 text-white rounded-2xl font-black text-lg mt-4 shadow-xl shadow-slate-900/30 hover:bg-black active:scale-[0.98] transition-all tracking-tight uppercase">FINALIZAR CADASTRO</button>
        </form>
      </motion.div>
    </div>
  );
}



