'use client';

import React from 'react';
import { Billboard, Html } from '@react-three/drei';
import * as THREE from 'three';
import { ROOMS, WAYPOINTS } from '../../lib/sim/mapData';

export function HospitalFloorPlan() {
  return (
    <group>
      {/* Base Floor Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[42, 38]} />
        <meshStandardMaterial color="#0f172a" roughness={0.8} />
      </mesh>

      {/* Main Grid Floor Overlay */}
      <gridHelper args={[40, 40, '#334155', '#1e293b']} position={[0, 0.01, 0]} />

      {/* Render Rooms */}
      {Object.values(ROOMS).map((room) => {
        const width = room.bounds.maxX - room.bounds.minX;
        const depth = room.bounds.maxZ - room.bounds.minZ;
        const centerX = (room.bounds.minX + room.bounds.maxX) / 2;
        const centerZ = (room.bounds.minZ + room.bounds.maxZ) / 2;

        return (
          <group key={room.id}>
            {/* Room Floor Tile */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[centerX, 0.02, centerZ]} receiveShadow>
              <planeGeometry args={[width, depth]} />
              <meshStandardMaterial color={room.color} opacity={0.25} transparent roughness={0.5} />
            </mesh>

            {/* Room Border Lines */}
            <mesh position={[centerX, 0.03, centerZ]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[width, depth]} />
              <meshBasicMaterial color={room.color} wireframe />
            </mesh>

            {/* Low Perimeter Walls (Thin extruded boxes) */}
            {/* North Wall */}
            <mesh position={[centerX, 0.5, room.bounds.minZ]} castShadow receiveShadow>
              <boxGeometry args={[width, 1.0, 0.2]} />
              <meshStandardMaterial color="#334155" roughness={0.4} />
            </mesh>
            {/* South Wall */}
            <mesh position={[centerX, 0.5, room.bounds.maxZ]} castShadow receiveShadow>
              <boxGeometry args={[width, 1.0, 0.2]} />
              <meshStandardMaterial color="#334155" roughness={0.4} />
            </mesh>
            {/* West Wall */}
            <mesh position={[room.bounds.minX, 0.5, centerZ]} castShadow receiveShadow>
              <boxGeometry args={[0.2, 1.0, depth]} />
              <meshStandardMaterial color="#334155" roughness={0.4} />
            </mesh>
            {/* East Wall */}
            <mesh position={[room.bounds.maxX, 0.5, centerZ]} castShadow receiveShadow>
              <boxGeometry args={[0.2, 1.0, depth]} />
              <meshStandardMaterial color="#334155" roughness={0.4} />
            </mesh>

            {/* Floating Room Label */}
            <Billboard position={[room.labelPosition.x, room.labelPosition.y, room.labelPosition.z]}>
              <Html center distanceFactor={25}>
                <div className="px-2.5 py-1 bg-slate-900/90 text-white font-bold text-xs rounded-lg border border-slate-700/80 shadow-lg whitespace-nowrap pointer-events-none select-none">
                  {room.name}
                </div>
              </Html>
            </Billboard>
          </group>
        );
      })}

      {/* Corridor Floor Marking */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 4]} receiveShadow>
        <planeGeometry args={[6, 18]} />
        <meshStandardMaterial color="#1e293b" opacity={0.6} transparent />
      </mesh>

      {/* Ward Furniture Props (Beds) */}
      <group position={[11, 0, -9]}>
        {/* Bed 1 */}
        <group position={[-3, 0, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[1.6, 0.4, 2.2]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.4, -0.8]}>
            <boxGeometry args={[1.4, 0.2, 0.5]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
        </group>
        {/* Bed 2 */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[1.6, 0.4, 2.2]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.4, -0.8]}>
            <boxGeometry args={[1.4, 0.2, 0.5]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
        </group>
        {/* Bed 3 */}
        <group position={[3, 0, 0]}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[1.6, 0.4, 2.2]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.4, -0.8]}>
            <boxGeometry args={[1.4, 0.2, 0.5]} />
            <meshStandardMaterial color="#64748b" />
          </mesh>
        </group>
      </group>

      {/* Reception Desk Prop */}
      <group position={[-9, 0, 9]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[4, 1.0, 0.8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      </group>

      {/* Nurse Desk Prop */}
      <group position={[9, 0, 9]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[4, 1.0, 0.8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
      </group>

      {/* Doctor Desks */}
      <mesh position={[-10, 0.4, -9]}>
        <boxGeometry args={[2, 0.8, 1.2]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0, 0.4, -9]}>
        <boxGeometry args={[2, 0.8, 1.2]} />
        <meshStandardMaterial color="#334155" />
      </mesh>

      {/* Visual Waypoint Nodes (Subtle Dots on floor) */}
      {Object.values(WAYPOINTS).map((wp) => (
        <mesh key={wp.id} position={[wp.position.x, 0.03, wp.position.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.2, 16]} />
          <meshBasicMaterial color="#38bdf8" opacity={0.25} transparent />
        </mesh>
      ))}
    </group>
  );
}
