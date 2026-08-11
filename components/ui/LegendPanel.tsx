'use client';

import React from 'react';
import { Info } from 'lucide-react';

export function LegendPanel() {
  return (
    <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl p-4 shadow-xl z-20 text-slate-200 w-64 select-none">
      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-800">
        <Info className="w-4 h-4 text-sky-400" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Legend & Roles</h3>
      </div>

      {/* Role Colors */}
      <div className="space-y-2 text-xs">
        <div className="font-semibold text-slate-400 text-[11px] uppercase tracking-wider">Agent Roles</div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-500 ring-2 ring-blue-500/30" />
            <span>Doctor</span>
          </div>
          <span className="text-[10px] text-slate-400">Consultation</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-emerald-500/30" />
            <span>Nurse</span>
          </div>
          <span className="text-[10px] text-slate-400">Rounds / Supply</span>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-orange-500 ring-2 ring-orange-500/30" />
            <span>Patient</span>
          </div>
          <span className="text-[10px] text-slate-400">Triage & Care</span>
        </div>
      </div>

      {/* State Badge Meanings */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-2 text-xs">
        <div className="font-semibold text-slate-400 text-[11px] uppercase tracking-wider">Patient Status</div>
        
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
          <span className="text-slate-300">Low Urgency / Waiting</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
          <span className="text-slate-300">Medium Urgency</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="text-slate-300">High Urgency / Ward</span>
        </div>
      </div>
    </div>
  );
}
