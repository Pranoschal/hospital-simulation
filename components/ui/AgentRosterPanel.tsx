'use client';

import React from 'react';
import { useSimStore } from '../../lib/sim/simulationStore';
import { Users, ChevronRight, ScrollText } from 'lucide-react';

export function AgentRosterPanel() {
  const agents = useSimStore((state) => state.agents);
  const logs = useSimStore((state) => state.logs);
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
    <div className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-4 shadow-xl z-20 text-slate-200 w-80 max-h-[calc(100vh-2rem)] flex flex-col select-none space-y-4">
      {/* Roster Section */}
      <div className="flex flex-col flex-1 min-h-0">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Live Agent Roster</h3>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[11px] font-mono text-sky-400 font-bold border border-slate-700">
            {agents.length} active
          </span>
        </div>

        {/* Agent List */}
        <div className="overflow-y-auto space-y-2 custom-scrollbar flex-1 pr-0.5">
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

      {/* Activity Feed Section */}
      <div className="flex flex-col h-44 shrink-0 border-t border-slate-800 pt-3">
        <div className="flex items-center gap-2 mb-2 shrink-0">
          <ScrollText className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Live Hospital Activity Feed</h3>
        </div>

        <div className="overflow-y-auto space-y-1.5 custom-scrollbar flex-1 pr-0.5">
          {logs.map((log) => {
            const minutes = Math.floor(log.timestamp / 60);
            const seconds = Math.floor(log.timestamp % 60);
            const timeStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

            return (
              <div
                key={log.id}
                className="text-[11px] p-2 rounded bg-slate-950/50 border border-slate-800/80 flex items-start gap-2 leading-tight"
              >
                <span className="font-mono text-[10px] text-slate-500 font-semibold shrink-0 mt-0.5">
                  [{timeStr}]
                </span>
                <span className="text-slate-300 flex-1">{log.message}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
