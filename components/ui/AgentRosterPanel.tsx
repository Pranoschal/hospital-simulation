'use client';

import React from 'react';
import { useSimStore } from '../../lib/sim/simulationStore';
import { Users, ChevronRight } from 'lucide-react';

export function AgentRosterPanel() {
  const agents = useSimStore((state) => state.agents);
  const selectedAgentId = useSimStore((state) => state.selectedAgentId);
  const selectAgent = useSimStore((state) => state.selectAgent);

  const getStateBadgeClass = (stateStr: string) => {
    switch (stateStr) {
      case 'available':
        return 'bg-emerald-950 text-emerald-300 border-emerald-800';
      case 'consulting':
      case 'in_consultation':
        return 'bg-purple-950 text-purple-300 border-purple-800';
      case 'waiting':
        return 'bg-amber-950 text-amber-300 border-amber-800';
      case 'admitted_to_ward':
        return 'bg-rose-950 text-rose-300 border-rose-800';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-4 shadow-xl z-20 text-slate-200 w-80 max-h-[calc(100vh-2rem)] flex flex-col select-none">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-sky-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Live Agent Roster</h3>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[11px] font-mono text-sky-400 font-bold border border-slate-700">
          {agents.length} active
        </span>
      </div>

      {/* Agent List */}
      <div className="overflow-y-auto pr-1 space-y-2 max-h-[480px] custom-scrollbar">
        {agents.map((agent) => {
          const isSelected = selectedAgentId === agent.id;
          return (
            <div
              key={agent.id}
              onClick={() => selectAgent(agent.id)}
              className={`p-2.5 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${
                isSelected
                  ? 'bg-sky-950/60 border-sky-500 shadow-md'
                  : 'bg-slate-950/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className="w-3 h-3 rounded-full mt-1 shrink-0"
                  style={{ backgroundColor: agent.color }}
                />
                <div>
                  <div className="text-xs font-bold text-slate-200 leading-snug">{agent.name}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider">
                    {agent.role} {agent.assignedRoomId ? `(${agent.assignedRoomId.replace(/_/g, ' ')})` : ''}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded border ${getStateBadgeClass(
                    agent.state
                  )}`}
                >
                  {agent.state.replace(/_/g, ' ')}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>
          );
        })}

        {agents.length === 0 && (
          <div className="text-center py-6 text-slate-500 text-xs italic">No agents active in simulation</div>
        )}
      </div>
    </div>
  );
}
