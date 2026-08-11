'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Agent } from '../../lib/sim/types';
import { useSimStore } from '../../lib/sim/simulationStore';

interface AgentMeshProps {
  agent: Agent;
}

export function AgentMesh({ agent }: AgentMeshProps) {
  const meshRef = useRef<THREE.Group>(null);
  const selectAgent = useSimStore((state) => state.selectAgent);
  const selectedAgentId = useSimStore((state) => state.selectedAgentId);

  const isSelected = selectedAgentId === agent.id;

  // Smooth position lerp & body animation
  useFrame((_, delta) => {
    if (!meshRef.current) return;

    // Smooth movement interpolate
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, agent.position.x, 0.3);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, agent.position.y, 0.3);
    meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, agent.position.z, 0.3);

    // Subtle bobbing animation when moving
    if (agent.targetWaypointId) {
      meshRef.current.position.y = agent.position.y + Math.abs(Math.sin(Date.now() * 0.008)) * 0.15;
    }
  });

  // State color mapping
  const getStateBadgeColor = () => {
    switch (agent.state) {
      case 'available':
        return 'bg-emerald-500 text-white';
      case 'consulting':
      case 'in_consultation':
        return 'bg-purple-600 text-white';
      case 'waiting':
        return 'bg-amber-500 text-white';
      case 'admitted_to_ward':
        return 'bg-rose-600 text-white';
      case 'assisting_patient':
      case 'assisting_doctor':
      case 'restocking':
        return 'bg-blue-600 text-white';
      default:
        return 'bg-slate-700 text-slate-200';
    }
  };

  return (
    <group
      ref={meshRef}
      position={[agent.position.x, agent.position.y, agent.position.z]}
      onClick={(e) => {
        e.stopPropagation();
        selectAgent(agent.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Selection Glow / Ring */}
      {isSelected && (
        <mesh position={[0, -0.45, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.9, 32]} />
          <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Humanoid Body: Capsule/Cylinder + Head Sphere */}
      <group position={[0, 0, 0]}>
        {/* Torso */}
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.3, 0.35, 0.8, 16]} />
          <meshStandardMaterial
            color={agent.color}
            roughness={0.3}
            metalness={0.1}
            emissive={isSelected ? agent.color : '#000000'}
            emissiveIntensity={isSelected ? 0.3 : 0}
          />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshStandardMaterial color={agent.role === 'patient' ? '#fde047' : '#f8fafc'} roughness={0.4} />
        </mesh>

        {/* Doctor Stethoscope or Nurse Cap hint */}
        {agent.role === 'doctor' && (
          <mesh position={[0, 0.65, 0.2]}>
            <torusGeometry args={[0.22, 0.04, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
        )}
      </group>

      {/* Floating Billboard Label */}
      <Billboard position={[0, 1.75, 0]}>
        <Html distanceFactor={15} center>
          <div className="flex flex-col items-center pointer-events-none select-none">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-900/90 text-white border border-slate-700/80 shadow-md whitespace-nowrap text-xs font-semibold">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: agent.color }} />
              <span>{agent.name}</span>
            </div>
            <div
              className={`mt-0.5 px-2 py-0.2 rounded-md text-[10px] uppercase font-bold tracking-wider shadow flex items-center gap-1 ${getStateBadgeColor()}`}
            >
              {agent.isThinking && <span className="w-1.5 h-1.5 rounded-full bg-sky-300 animate-ping" />}
              <span>{agent.isThinking ? 'THINKING...' : agent.state.replace(/_/g, ' ')}</span>
            </div>
          </div>
        </Html>
      </Billboard>
    </group>
  );
}
