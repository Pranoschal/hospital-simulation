'use client';

import React from 'react';
import { useSimStore } from '../../lib/sim/simulationStore';
import { ScrollText } from 'lucide-react';

export function EventLogFeed() {
  const logs = useSimStore((state) => state.logs);

  const getLogBadge = (type: string) => {
    switch (type) {
      case 'urgent':
        return 'text-rose-400 bg-rose-950/60 border-rose-800';
      case 'warning':
        return 'text-amber-400 bg-amber-950/60 border-amber-800';
      case 'success':
        return 'text-emerald-400 bg-emerald-950/60 border-emerald-800';
      default:
        return 'text-sky-400 bg-sky-950/60 border-sky-800';
    }
  };

  return (
    <div className="absolute bottom-4 right-4 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-4 shadow-xl z-20 text-slate-200 w-80 max-h-52 flex flex-col select-none">
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-800">
        <ScrollText className="w-4 h-4 text-emerald-400" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Live Hospital Activity Feed</h3>
      </div>

      <div className="overflow-y-auto pr-1 space-y-1.5 custom-scrollbar flex-1">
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
  );
}
