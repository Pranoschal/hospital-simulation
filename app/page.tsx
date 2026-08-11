'use client';

import dynamic from 'next/dynamic';
import { SimulationControls } from '../components/ui/SimulationControls';
import { LegendPanel } from '../components/ui/LegendPanel';
import { AgentRosterPanel } from '../components/ui/AgentRosterPanel';
import { AgentInfoCard } from '../components/ui/AgentInfoCard';
import { EventLogFeed } from '../components/ui/EventLogFeed';

import { LiveConsultationPanel } from '../components/ui/LiveConsultationPanel';

// Dynamically import client-only 3D Canvas component (ssr: false)
const HospitalScene = dynamic(() => import('../components/scene/HospitalScene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-300">
      <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mb-4" />
      <h2 className="text-lg font-bold">Loading 3D Hospital Environment...</h2>
      <p className="text-sm text-slate-500">Initializing WebGL graphics & spatial waypoint graph</p>
    </div>
  ),
});

export default function Home() {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans">
      {/* 3D WebGL Scene */}
      <HospitalScene />

      {/* HTML / CSS Overlays */}
      <SimulationControls />
      <LegendPanel />
      <AgentRosterPanel />
      <AgentInfoCard />
      <EventLogFeed />
      <LiveConsultationPanel />
    </main>
  );
}
