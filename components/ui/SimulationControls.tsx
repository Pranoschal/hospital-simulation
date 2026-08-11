'use client';

import React from 'react';
import { useSimStore } from '../../lib/sim/simulationStore';
import { Play, Pause, FastForward, UserPlus, RotateCcw, Activity, Bot, Sparkles } from 'lucide-react';

export function SimulationControls() {
  const isRunning = useSimStore((state) => state.isRunning);
  const speedMultiplier = useSimStore((state) => state.speedMultiplier);
  const simTime = useSimStore((state) => state.simTime);
  const autoSpawn = useSimStore((state) => state.autoSpawn);
  const aiMode = useSimStore((state) => state.aiMode);
  const inFlightCallCount = useSimStore((state) => state.inFlightCallCount);
  const togglePause = useSimStore((state) => state.togglePause);
  const setSpeed = useSimStore((state) => state.setSpeed);
  const spawnPatient = useSimStore((state) => state.spawnPatient);
  const toggleAutoSpawn = useSimStore((state) => state.toggleAutoSpawn);
  const toggleAiMode = useSimStore((state) => state.toggleAiMode);
  const resetSimulation = useSimStore((state) => state.resetSimulation);

  // Format sim time as MM:SS (integer precision only to avoid microsecond rerenders)
  const simSeconds = Math.floor(simTime);
  const minutes = Math.floor(simSeconds / 60);
  const seconds = simSeconds % 60;
  const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-xl px-5 py-2.5 shadow-2xl flex items-center gap-5 z-20 text-slate-200 select-none">
      {/* Simulation Time Display */}
      <div className="flex items-center gap-2 pr-4 border-r border-slate-800">
        <Activity className="w-4 h-4 text-sky-400 animate-pulse" />
        <div>
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Sim Clock</div>
          <div className="text-lg font-mono font-bold text-white tracking-wide">{timeString}</div>
        </div>
      </div>

      {/* Play / Pause Toggle */}
      <button
        onClick={togglePause}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-xs transition-colors shadow-sm ${
          isRunning
            ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40'
            : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40'
        }`}
      >
        {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
        <span>{isRunning ? 'Pause' : 'Resume'}</span>
      </button>

      {/* Speed Multipliers */}
      <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-lg border border-slate-800">
        {[1, 2, 5].map((speed) => (
          <button
            key={speed}
            onClick={() => setSpeed(speed)}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
              speedMultiplier === speed
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            {speed}x
          </button>
        ))}
      </div>

      {/* AI Mode Toggle & Call Indicator */}
      <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
        <button
          onClick={toggleAiMode}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border shadow-sm ${
            aiMode
              ? 'bg-purple-600/30 text-purple-300 border-purple-500/60 hover:bg-purple-600/40'
              : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:bg-slate-800'
          }`}
          title="Toggle Groq LLM Agent Decision Engine"
        >
          <Bot className={`w-4 h-4 ${aiMode ? 'text-purple-400' : 'text-slate-500'}`} />
          <span>AI Mode: {aiMode ? 'ON (Groq)' : 'OFF (Scripted)'}</span>
        </button>

        {aiMode && (
          <span
            className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono transition-opacity duration-200 border ${
              inFlightCallCount > 0
                ? 'bg-purple-950/80 text-purple-300 border-purple-800 opacity-100'
                : 'bg-transparent text-transparent border-transparent opacity-0 pointer-events-none'
            }`}
          >
            <Sparkles className="w-3 h-3 text-purple-400" />
            <span>{inFlightCallCount} thinking</span>
          </span>
        )}
      </div>

      {/* Manual Patient Spawn */}
      <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
        <button
          onClick={() => spawnPatient('medium')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium text-xs shadow-md transition-all active:scale-95"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Spawn Patient</span>
        </button>

        {/* Auto Spawn Toggle */}
        <button
          onClick={toggleAutoSpawn}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            autoSpawn
              ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60'
              : 'bg-slate-800/40 text-slate-500 border-slate-800'
          }`}
          title="Toggle automatic patient arrival"
        >
          Auto: {autoSpawn ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Reset */}
      <button
        onClick={resetSimulation}
        className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-rose-400 transition-colors ml-1"
        title="Reset Simulation"
      >
        <RotateCcw className="w-4 h-4" />
      </button>
    </div>
  );
}
