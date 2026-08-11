'use client';

import React from 'react';
import { useSimStore } from '../../lib/sim/simulationStore';
import { Stethoscope, User, AlertCircle, Sparkles, CheckCircle2, ChevronDown, ShieldAlert } from 'lucide-react';

export function LiveConsultationPanel() {
  const activeConsultations = useSimStore((state) => state.activeConsultations);
  const activeConsultationId = useSimStore((state) => state.activeConsultationId);
  const setActiveConsultation = useSimStore((state) => state.setActiveConsultation);

  if (activeConsultations.length === 0) return null;

  const currentConsult =
    activeConsultations.find((c) => c.id === activeConsultationId) || activeConsultations[0];

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/95 backdrop-blur-md border border-purple-900/80 rounded-xl p-5 shadow-2xl z-30 text-slate-200 w-[520px] select-none animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Consultation Selector Dropdown / Tabs */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Stethoscope className="w-5 h-5 text-purple-400 animate-pulse" />
          <h3 className="text-sm font-bold text-white tracking-wide">Live Consultation Room</h3>
        </div>

        {activeConsultations.length > 1 && (
          <div className="relative">
            <select
              value={currentConsult.id}
              onChange={(e) => setActiveConsultation(e.target.value)}
              className="bg-slate-950 text-purple-300 text-xs font-semibold px-3 py-1 rounded-lg border border-purple-800 focus:outline-none cursor-pointer pr-6"
            >
              {activeConsultations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.doctorName} & {c.patientName}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Header Info: Patient & Chief Complaint */}
      <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800 mb-3 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-sky-400" />
            <span className="font-bold text-xs text-white">{currentConsult.patientName}</span>
            <span
              className={`px-1.5 py-0.2 text-[9px] uppercase font-bold rounded border ${
                currentConsult.urgency === 'high'
                  ? 'bg-rose-950 text-rose-400 border-rose-800'
                  : currentConsult.urgency === 'medium'
                  ? 'bg-amber-950 text-amber-400 border-amber-800'
                  : 'bg-emerald-950 text-emerald-400 border-emerald-800'
              }`}
            >
              {currentConsult.urgency} urgency
            </span>
          </div>
          <div className="text-xs font-semibold text-purple-300 mt-1">
            "{currentConsult.chiefComplaint}"
          </div>
          <div className="text-[11px] text-slate-400 italic mt-0.5">{currentConsult.details}</div>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-slate-500 font-mono">Doc: {currentConsult.doctorName}</span>
        </div>
      </div>

      {/* Live Sequential Chat Bubbles Feed */}
      <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1 custom-scrollbar my-3">
        {currentConsult.turns.map((turn) => {
          const isPatient = turn.role === 'patient';
          return (
            <div
              key={turn.turn}
              className={`flex flex-col ${isPatient ? 'items-start' : 'items-end'}`}
            >
              <span className="text-[10px] font-bold text-slate-400 mb-0.5 px-1">
                {turn.speaker} ({turn.role})
              </span>
              <div
                className={`max-w-[85%] p-3 rounded-xl text-xs leading-relaxed shadow-md ${
                  isPatient
                    ? 'bg-sky-950/80 text-sky-200 border border-sky-800/60 rounded-tl-none'
                    : 'bg-purple-950/80 text-purple-200 border border-purple-800/60 rounded-tr-none'
                }`}
              >
                "{turn.text}"
              </div>
            </div>
          );
        })}

        {currentConsult.turns.length === 0 && (
          <div className="text-center py-6 text-slate-500 text-xs italic flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400 animate-spin" />
            <span>Generating live consultation response...</span>
          </div>
        )}
      </div>

      {/* Doctor's Final Suggestion Card */}
      {currentConsult.suggestion && (
        <div className="bg-emerald-950/40 p-3 rounded-lg border border-emerald-800/80 my-3 animate-in fade-in duration-300">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 mb-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Doctor's Clinical Suggestion
          </div>
          <div className="text-xs text-emerald-200 font-medium leading-normal">
            "{currentConsult.suggestion}"
          </div>
        </div>
      )}

      {/* Mandatory Pin Disclaimer Line */}
      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-center gap-1.5 text-[10px] text-slate-400 italic">
        <ShieldAlert className="w-3 h-3 text-amber-400 shrink-0" />
        <span>Illustrative simulated dialogue — not real medical advice.</span>
      </div>
    </div>
  );
}
