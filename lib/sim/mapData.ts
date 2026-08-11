import { Waypoint, RoomDefinition } from './types';

export const ROOMS: Record<string, RoomDefinition> = {
  reception: {
    id: 'reception',
    name: 'Reception & Waiting',
    color: '#3b82f6', // Light Blue
    bounds: { minX: -14, maxX: -4, minZ: 4, maxZ: 14 },
    center: { x: -9, y: 0, z: 9 },
    labelPosition: { x: -9, y: 3.5, z: 9 },
  },
  nurse_station: {
    id: 'nurse_station',
    name: 'Nurse Station',
    color: '#10b981', // Emerald Green
    bounds: { minX: 4, maxX: 14, minZ: 4, maxZ: 14 },
    center: { x: 9, y: 0, z: 9 },
    labelPosition: { x: 9, y: 3.5, z: 9 },
  },
  doctor_room_1: {
    id: 'doctor_room_1',
    name: 'Consultation Room 1',
    color: '#8b5cf6', // Violet
    bounds: { minX: -14, maxX: -6, minZ: -14, maxZ: -4 },
    center: { x: -10, y: 0, z: -9 },
    labelPosition: { x: -10, y: 3.5, z: -9 },
  },
  doctor_room_2: {
    id: 'doctor_room_2',
    name: 'Consultation Room 2',
    color: '#ec4899', // Pink
    bounds: { minX: -4, maxX: 4, minZ: -14, maxZ: -4 },
    center: { x: 0, y: 0, z: -9 },
    labelPosition: { x: 0, y: 3.5, z: -9 },
  },
  ward: {
    id: 'ward',
    name: 'Inpatient Ward',
    color: '#f59e0b', // Amber
    bounds: { minX: 6, maxX: 16, minZ: -14, maxZ: -4 },
    center: { x: 11, y: 0, z: -9 },
    labelPosition: { x: 11, y: 3.5, z: -9 },
  },
};

export const WAYPOINTS: Record<string, Waypoint> = {
  // Spawn & Entrance
  entrance: {
    id: 'entrance',
    name: 'Hospital Entrance',
    position: { x: -9, y: 0.5, z: 15 },
    room: 'reception',
    connections: ['reception_center'],
  },
  
  // Reception / Waiting Area
  reception_center: {
    id: 'reception_center',
    name: 'Reception Desk',
    position: { x: -9, y: 0.5, z: 9 },
    room: 'reception',
    connections: ['entrance', 'waiting_area_1', 'waiting_area_2', 'corridor_south'],
  },
  waiting_area_1: {
    id: 'waiting_area_1',
    name: 'Waiting Seat A',
    position: { x: -12, y: 0.5, z: 7 },
    room: 'reception',
    connections: ['reception_center'],
  },
  waiting_area_2: {
    id: 'waiting_area_2',
    name: 'Waiting Seat B',
    position: { x: -6, y: 0.5, z: 7 },
    room: 'reception',
    connections: ['reception_center'],
  },

  // Nurse Station
  nurse_station_desk: {
    id: 'nurse_station_desk',
    name: 'Nurse Counter',
    position: { x: 9, y: 0.5, z: 9 },
    room: 'nurse_station',
    connections: ['corridor_south'],
  },
  nurse_station_supply: {
    id: 'nurse_station_supply',
    name: 'Medical Supplies',
    position: { x: 12, y: 0.5, z: 11 },
    room: 'nurse_station',
    connections: ['nurse_station_desk'],
  },

  // Central Corridor System
  corridor_south: {
    id: 'corridor_south',
    name: 'South Corridor',
    position: { x: 0, y: 0.5, z: 9 },
    room: 'corridor',
    connections: ['reception_center', 'nurse_station_desk', 'corridor_center'],
  },
  corridor_center: {
    id: 'corridor_center',
    name: 'Central Junction',
    position: { x: 0, y: 0.5, z: 0 },
    room: 'corridor',
    connections: ['corridor_south', 'corridor_north'],
  },
  corridor_north: {
    id: 'corridor_north',
    name: 'North Corridor',
    position: { x: 0, y: 0.5, z: -2 },
    room: 'corridor',
    connections: ['corridor_center', 'doc1_door', 'doc2_door', 'ward_door'],
  },

  // Doctor Consultation Room 1
  doc1_door: {
    id: 'doc1_door',
    name: 'Room 1 Entrance',
    position: { x: -10, y: 0.5, z: -4 },
    room: 'doctor_room_1',
    connections: ['corridor_north', 'doc1_inside'],
  },
  doc1_inside: {
    id: 'doc1_inside',
    name: 'Room 1 Desk',
    position: { x: -10, y: 0.5, z: -9 },
    room: 'doctor_room_1',
    connections: ['doc1_door'],
  },

  // Doctor Consultation Room 2
  doc2_door: {
    id: 'doc2_door',
    name: 'Room 2 Entrance',
    position: { x: 0, y: 0.5, z: -4 },
    room: 'doctor_room_2',
    connections: ['corridor_north', 'doc2_inside'],
  },
  doc2_inside: {
    id: 'doc2_inside',
    name: 'Room 2 Desk',
    position: { x: 0, y: 0.5, z: -9 },
    room: 'doctor_room_2',
    connections: ['doc2_door'],
  },

  // Ward & Beds
  ward_door: {
    id: 'ward_door',
    name: 'Ward Entrance',
    position: { x: 11, y: 0.5, z: -4 },
    room: 'ward',
    connections: ['corridor_north', 'ward_bed_1', 'ward_bed_2', 'ward_bed_3'],
  },
  ward_bed_1: {
    id: 'ward_bed_1',
    name: 'Ward Bed 1',
    position: { x: 8, y: 0.5, z: -9 },
    room: 'ward',
    connections: ['ward_door'],
  },
  ward_bed_2: {
    id: 'ward_bed_2',
    name: 'Ward Bed 2',
    position: { x: 11, y: 0.5, z: -9 },
    room: 'ward',
    connections: ['ward_door'],
  },
  ward_bed_3: {
    id: 'ward_bed_3',
    name: 'Ward Bed 3',
    position: { x: 14, y: 0.5, z: -9 },
    room: 'ward',
    connections: ['ward_door'],
  },
  
  // Exit / Discharge
  exit: {
    id: 'exit',
    name: 'Hospital Exit',
    position: { x: -16, y: 0.5, z: 9 },
    room: 'reception',
    connections: ['reception_center'],
  }
};

// BFS Pathfinding between waypoints
export function findPath(startId: string, endId: string): string[] {
  if (startId === endId) return [endId];
  if (!WAYPOINTS[startId] || !WAYPOINTS[endId]) return [];

  const queue: { id: string; path: string[] }[] = [{ id: startId, path: [startId] }];
  const visited = new Set<string>([startId]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.id === endId) {
      return current.path;
    }

    const node = WAYPOINTS[current.id];
    if (node) {
      for (const neighborId of node.connections) {
        if (!visited.has(neighborId)) {
          visited.add(neighborId);
          queue.push({
            id: neighborId,
            path: [...current.path, neighborId],
          });
        }
      }
    }
  }

  return [];
}
