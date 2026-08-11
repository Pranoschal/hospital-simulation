'use client';

import React from 'react';
import { useSimStore } from '../../lib/sim/simulationStore';
import { X, Clock, MapPin, User, Stethoscope, History, RefreshCw, MessageSquare, CheckCircle2, ShieldAlert } from 'lucide-react';
import { ROOMS } from '../../lib/sim/mapData';

export function AgentInfoCard() {
  const selectedAgentId = useSimStore((state) => state.selectedAgentId);
  const selectAgent = useSimStore((state) => state.selectAgent);
  const agents = useSimStore((state) => state.agents);
  const reassignDoctor = useSimStore((state) => state.reassignDoctor);

  const agent = agents.find((a) => a.id === selectedAgentId);

  if (!agent) return null;

  const currentRoomName =
    Object.values(ROOMS).find(
      (r) =>
        agent.position.x >= r.bounds.minX &&
        agent.position.x <= r.bounds.maxX &&
        agent.position.z >= r.bounds.minZ &&
        agent.position.z <= r.bounds.maxZ
    )?.name || 'Corridor Junction';

  return (
    <div className="absolute top-4 left-4 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-2xl z-30 text-slate-200 w-96 max-h-[calc(100vh-2rem)] flex flex-col select-none animate-in fade-in slide-in-from-left-3 duration-200">
      {/* Header */}
      <div className="flex items-start justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-slate-800 border border-slate-700">
            <User className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">{agent.name}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: agent.color }}
              />
              <span className="text-xs uppercase font-semibold text-slate-400 tracking-wider">
                {agent.role}
              </span>
              {agent.urgency && (
                <span className="px-1.5 py-0.2 text-[9px] uppercase font-bold bg-slate-800 text-amber-400 rounded border border-amber-500/30">
                  {agent.urgency} urgency
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={() => selectAgent(null)}
          className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Content Container */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-4 my-2">
        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1 mb-1">
              <Clock className="w-3 h-3 text-sky-400" /> Current State
            </div>
            <div className="font-bold text-sky-300 uppercase">{agent.state.replace(/_/g, ' ')}</div>
          </div>

          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase font-semibold flex items-center gap-1 mb-1">
              <MapPin className="w-3 h-3 text-emerald-400" /> Current Location
            </div>
            <div className="font-medium text-slate-200 truncate">{currentRoomName}</div>
          </div>
        </div>

        {/* Doctor Reassignment Control */}
        {agent.role === 'doctor' && (
          <div className="p-3 bg-slate-950/70 rounded-lg border border-slate-800">
            <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 mb-2">
              <Stethoscope className="w-3.5 h-3.5 text-purple-400" /> Manual Room Override
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => reassignDoctor(agent.id, 'doctor_room_1')}
                disabled={agent.assignedRoomId === 'doctor_room_1'}
                className="flex-1 py-1 px-2 rounded bg-slate-800 hover:bg-purple-900/60 text-[11px] font-medium text-purple-200 disabled:opacity-40 disabled:hover:bg-slate-800 border border-purple-800/40 transition-colors flex items-center justify-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Room 1
              </button>
              <button
                onClick={() => reassignDoctor(agent.id, 'doctor_room_2')}
                disabled={agent.assignedRoomId === 'doctor_room_2'}
                className="flex-1 py-1 px-2 rounded bg-slate-800 hover:bg-purple-900/60 text-[11px] font-medium text-purple-200 disabled:opacity-40 disabled:hover:bg-slate-800 border border-purple-800/40 transition-colors flex items-center justify-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Room 2
              </button>
            </div>
          </div>
        )}

        {/* Consultation Dialogue Feed & Chat Bubbles */}
        {agent.dialogueHistory && agent.dialogueHistory.length > 0 && (
          <div className="p-3 bg-purple-950/40 rounded-lg border border-purple-800/60">
            <div className="flex items-center justify-between text-xs font-bold text-purple-300 mb-2">
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-purple-400" /> Live AI Consultation Transcript
              </span>
              <span className="text-[9px] text-purple-400 font-mono">Groq Llama 3.3 70B</span>
            </div>

            {/* Chief Complaint Sub-header if Patient */}
            {agent.medicalComplaint && (
              <div className="p-2 rounded bg-slate-950/70 border border-purple-900/60 text-[11px] mb-2">
                <div className="font-bold text-purple-300 text-[10px] uppercase tracking-wider">
                  Chief Complaint: "{agent.medicalComplaint.chiefComplaint}"
                </div>
                <div className="text-slate-300 text-[10px] italic mt-0.5">{agent.medicalComplaint.details}</div>
              </div>
            )}

            {/* Chat Bubbles */}
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 text-xs custom-scrollbar">
              {agent.dialogueHistory.map((d, i) => {
                const isPatient = d.role === 'patient';
                return (
                  <div key={i} className={`flex flex-col ${isPatient ? 'items-start' : 'items-end'}`}>
                    <span className="text-[9px] font-bold text-slate-400 mb-0.5 px-0.5">
                      {d.speaker} ({d.role})
                    </span>
                    <div
                      className={`max-w-[90%] p-2 rounded-lg text-[11px] leading-relaxed shadow-sm ${
                        isPatient
                          ? 'bg-sky-950/80 text-sky-200 border border-sky-800/60 rounded-tl-none'
                          : 'bg-purple-950/80 text-purple-200 border border-purple-800/60 rounded-tr-none'
                      }`}
                    >
                      "{d.text}"
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Doctor Clinical Suggestion Card */}
            {agent.doctorSuggestion && (
              <div className="mt-2.5 p-2 rounded bg-emerald-950/50 border border-emerald-800/80 text-[11px]">
                <div className="font-bold text-emerald-400 text-[10px] uppercase tracking-wider flex items-center gap-1 mb-0.5">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Doctor's Clinical Suggestion
                </div>
                <div className="text-emerald-200 font-medium leading-snug">"{agent.doctorSuggestion}"</div>
              </div>
            )}

            <div className="mt-2 text-[9px] italic text-slate-400 text-center flex items-center justify-center gap-1">
              <ShieldAlert className="w-2.5 h-2.5 text-amber-400 shrink-0" />
              <span>Illustrative dialogue — not real medical guidance.</span>
            </div>
          </div>
        )}

        {/* State History Feed */}
        <div>
          <div className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5 mb-2">
            <History className="w-3.5 h-3.5 text-amber-400" /> Transition Log
          </div>

          <div className="space-y-2 max-h-36 overflow-y-auto pr-1 text-xs custom-scrollbar">
            {agent.history
              .slice()
              .reverse()
              .map((entry, idx) => {
                const minutes = Math.floor(entry.timestamp / 60);
                const seconds = Math.floor(entry.timestamp % 60);
                const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

                return (
                  <div
                    key={idx}
                    className="p-2 rounded bg-slate-950/40 border border-slate-800/60 text-[11px] leading-snug"
                  >
                    <div className="flex items-center justify-between text-slate-400 font-mono text-[10px] mb-0.5">
                      <span className="font-bold text-sky-400 uppercase">{entry.state.replace(/_/g, ' ')}</span>
                      <span>T+{timeStr}</span>
                    </div>
                    <div className="text-slate-300">{entry.description}</div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
