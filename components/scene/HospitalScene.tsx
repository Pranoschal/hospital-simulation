'use client';

import React from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { HospitalFloorPlan } from './HospitalFloorPlan';
import { AgentMesh } from '../agents/AgentMesh';
import { useSimStore } from '../../lib/sim/simulationStore';

// Controller component to advance simulation tick on every animation frame
function SimulationLoop() {
  const tick = useSimStore((state) => state.tick);

  useFrame((_, delta) => {
    // Clamp delta to prevent huge jumps on tab switch
    const clampedDelta = Math.min(delta, 0.1);
    tick(clampedDelta);
  });

  return null;
}

export default function HospitalScene() {
  const agents = useSimStore((state) => state.agents);
  const selectAgent = useSimStore((state) => state.selectAgent);

  return (
    <div className="w-full h-full relative bg-slate-950">
      <Canvas
        shadows
        camera={{ position: [0, 26, 26], fov: 45 }}
        onPointerDown={(e) => {
          // Deselect if clicking on empty space ground
          if (e.target === e.currentTarget) {
            selectAgent(null);
          }
        }}
      >
        {/* Lights */}
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[15, 25, 15]}
          intensity={1.2}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-far={60}
          shadow-camera-left={-25}
          shadow-camera-right={25}
          shadow-camera-top={25}
          shadow-camera-bottom={-25}
        />
        <pointLight position={[-10, 10, -10]} intensity={0.5} color="#38bdf8" />
        <pointLight position={[10, 10, 10]} intensity={0.5} color="#10b981" />

        {/* Orbit Controls */}
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.05}
          maxPolarAngle={Math.PI / 2.1} // Prevent going below floor plane
          minDistance={10}
          maxDistance={50}
          target={[0, 0, 0]}
        />

        {/* Floor Plan & Geometry */}
        <HospitalFloorPlan />

        {/* Agent 3D Meshes */}
        {agents.map((agent) => (
          <AgentMesh key={agent.id} agent={agent} />
        ))}

        {/* Simulation Frame Tick Loop */}
        <SimulationLoop />
      </Canvas>
    </div>
  );
}
