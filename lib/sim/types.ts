export type AgentRole = 'doctor' | 'nurse' | 'patient';

export type DoctorState = 'idle' | 'available' | 'consulting';
export type NurseState = 'idle' | 'moving_to_task' | 'assisting_patient' | 'restocking' | 'assisting_doctor';
export type PatientState = 'arriving' | 'waiting' | 'in_consultation' | 'waiting_for_results' | 'admitted_to_ward' | 'discharged';

export type AgentState = DoctorState | NurseState | PatientState;

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface Waypoint {
  id: string;
  name: string;
  position: Vector3D;
  room: string;
  connections: string[];
}

export interface StateHistoryEntry {
  state: AgentState;
  timestamp: number; // Sim time in seconds
  description: string;
}

export interface PatientMedicalComplaint {
  chiefComplaint: string;
  details: string;
  urgency: 'low' | 'medium' | 'high';
}

export interface DialogueEntry {
  speaker: string;
  role: AgentRole;
  text: string;
  turn: number;
  timestamp: number;
}

export interface ActiveConsultation {
  id: string;
  doctorId: string;
  patientId: string;
  doctorName: string;
  patientName: string;
  chiefComplaint: string;
  details: string;
  urgency: 'low' | 'medium' | 'high';
  turns: DialogueEntry[];
  suggestion?: string;
  isComplete: boolean;
  timestamp: number;
}

export interface Agent {
  id: string;
  role: AgentRole;
  name: string;
  personality: string;
  medicalComplaint?: PatientMedicalComplaint;
  symptomComplaint?: string; // Fictional complaint string
  position: Vector3D;
  currentWaypointId: string;
  targetWaypointId: string | null;
  path: string[]; // List of waypoint IDs to traverse
  speed: number;
  state: AgentState;
  assignedRoomId?: string;
  assignedTargetId?: string;
  stateTimer: number;
  color: string;
  history: StateHistoryEntry[];
  recentMemory: string[]; // Rolling 5-10 memory buffer for LLM prompt
  dialogueHistory?: DialogueEntry[]; // Active consultation dialogue
  doctorSuggestion?: string;
  urgency?: 'low' | 'medium' | 'high';
  wardBedId?: string;
  isThinking?: boolean; // Indicator for in-flight LLM call
  nextDecisionTime?: number; // Sim timestamp for next LLM decision
}

export interface EventLog {
  id: string;
  timestamp: number; // Sim time in seconds
  message: string;
  type: 'info' | 'success' | 'warning' | 'urgent';
}

export interface RoomDefinition {
  id: string;
  name: string;
  color: string;
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  center: Vector3D;
  labelPosition: Vector3D;
}
