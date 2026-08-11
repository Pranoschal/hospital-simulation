import { create } from 'zustand';
import { Agent, EventLog, Vector3D, AgentRole, DialogueEntry, ActiveConsultation } from './types';
import { WAYPOINTS, findPath, ROOMS } from './mapData';
import { AI_CONFIG } from '../config';

interface SimState {
  // State
  agents: Agent[];
  simTime: number; // in seconds
  isRunning: boolean;
  speedMultiplier: number;
  selectedAgentId: string | null;
  logs: EventLog[];
  spawnCounter: number;
  autoSpawn: boolean;
  spawnTimer: number;
  activeConsultations: ActiveConsultation[];
  activeConsultationId: string | null;
  aiMode: boolean;
  inFlightCallCount: number;
  setActiveConsultation: (id: string | null) => void;

  // Actions
  togglePause: () => void;
  setSpeed: (speed: number) => void;
  selectAgent: (id: string | null) => void;
  spawnPatient: (urgency?: 'low' | 'medium' | 'high') => void;
  toggleAutoSpawn: () => void;
  toggleAiMode: () => void;
  reassignDoctor: (doctorId: string, targetRoomId: string) => void;
  resetSimulation: () => void;
  tick: (deltaSeconds: number) => void;
  triggerLLMAgentDecision: (agentId: string) => Promise<void>;
  triggerConsultationDialogue: (doctorId: string, patientId: string) => Promise<void>;
}

const DOCTOR_NAMES = ['Dr. Sarah Chen', 'Dr. Marcus Vance', 'Dr. Elena Rostova'];
const NURSE_NAMES = ['Nurse Priya Patel', 'Nurse John Miller', 'Nurse Aiko Tanaka'];
const PATIENT_FIRST_NAMES = ['Alex', 'Jordan', 'Taylor', 'Sam', 'Morgan', 'Riley', 'Casey', 'Dakota', 'Quinn', 'Avery'];
const PATIENT_LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];

const SYMPTOM_COMPLAINTS = [
  'Persistent throbbing migraine for 3 days',
  'Swollen sprained ankle from slipping',
  'Shortness of breath and mild chest tightness',
  'Acute lower back spasm after lifting boxes',
  'High fever, chills, and body aches',
  'Nausea and stomach cramps',
];

const PERSONALITIES = {
  doctor: [
    'Meticulous, calm, empathetic practitioner who prioritizes thorough diagnosis.',
    'Fast-paced, decisive ER veteran who speaks directly and acts swiftly.',
  ],
  nurse: [
    'Vigilant, proactive, compassionate caregiver who maintains clean organization.',
    'Energetic multitasker focused on patient comfort and speedy restocks.',
  ],
  patient: [
    'Anxious first-time patient seeking reassurance for symptoms.',
    'Stoic patient trying to minimize pain while answering questions.',
  ],
};

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function createInitialAgents(): Agent[] {
  return [
    // Doctor 1 (Room 1)
    {
      id: 'doc_1',
      role: 'doctor',
      name: DOCTOR_NAMES[0],
      personality: PERSONALITIES.doctor[0],
      position: { ...WAYPOINTS.doc1_inside.position },
      currentWaypointId: 'doc1_inside',
      targetWaypointId: null,
      path: [],
      speed: 3.5,
      state: 'available',
      assignedRoomId: 'doctor_room_1',
      stateTimer: 0,
      color: '#3b82f6',
      history: [{ state: 'available', timestamp: 0, description: 'Started duty in Consultation Room 1' }],
      recentMemory: ['Assigned to Consultation Room 1', 'Ready to see patients'],
      nextDecisionTime: 10,
    },
    // Doctor 2 (Room 2)
    {
      id: 'doc_2',
      role: 'doctor',
      name: DOCTOR_NAMES[1],
      personality: PERSONALITIES.doctor[1],
      position: { ...WAYPOINTS.doc2_inside.position },
      currentWaypointId: 'doc2_inside',
      targetWaypointId: null,
      path: [],
      speed: 3.5,
      state: 'available',
      assignedRoomId: 'doctor_room_2',
      stateTimer: 0,
      color: '#8b5cf6',
      history: [{ state: 'available', timestamp: 0, description: 'Started duty in Consultation Room 2' }],
      recentMemory: ['Assigned to Consultation Room 2', 'Standing by for patient triage'],
      nextDecisionTime: 12,
    },
    // Nurse 1
    {
      id: 'nurse_1',
      role: 'nurse',
      name: NURSE_NAMES[0],
      personality: PERSONALITIES.nurse[0],
      position: { ...WAYPOINTS.nurse_station_desk.position },
      currentWaypointId: 'nurse_station_desk',
      targetWaypointId: null,
      path: [],
      speed: 4.0,
      state: 'idle',
      stateTimer: 3,
      color: '#10b981',
      history: [{ state: 'idle', timestamp: 0, description: 'On station standby' }],
      recentMemory: ['At Nurse Station counter', 'Checking task queue'],
      nextDecisionTime: 8,
    },
    // Nurse 2
    {
      id: 'nurse_2',
      role: 'nurse',
      name: NURSE_NAMES[1],
      personality: PERSONALITIES.nurse[1],
      position: { ...WAYPOINTS.nurse_station_supply.position },
      currentWaypointId: 'nurse_station_supply',
      targetWaypointId: null,
      path: [],
      speed: 4.0,
      state: 'idle',
      stateTimer: 5,
      color: '#10b981',
      history: [{ state: 'idle', timestamp: 0, description: 'Organizing medical supplies' }],
      recentMemory: ['At supply closet', 'Organized bandage kits'],
      nextDecisionTime: 14,
    },
  ];
}

export const useSimStore = create<SimState>((set, get) => ({
  agents: createInitialAgents(),
  simTime: 0,
  isRunning: true,
  speedMultiplier: 1,
  selectedAgentId: null,
  logs: [
    {
      id: 'log_0',
      timestamp: 0,
      message: 'Hospital Simulation initialized. Staff on duty.',
      type: 'info',
    },
  ],
  spawnCounter: 1,
  autoSpawn: true,
  spawnTimer: 5,
  aiMode: true, // Default to AI Mode enabled
  inFlightCallCount: 0,

  togglePause: () => set((state) => ({ isRunning: !state.isRunning })),
  setSpeed: (speed) => set({ speedMultiplier: speed }),
  selectAgent: (id) => set({ selectedAgentId: id }),
  toggleAutoSpawn: () => set((state) => ({ autoSpawn: !state.autoSpawn })),
  toggleAiMode: () => set((state) => ({ aiMode: !state.aiMode })),

  activeConsultations: [],
  activeConsultationId: null,
  setActiveConsultation: (id) => set({ activeConsultationId: id }),

  spawnPatient: async (urgencyParam) => {
    const state = get();
    const id = `patient_${state.spawnCounter}`;
    const name = `${getRandomElement(PATIENT_FIRST_NAMES)} ${getRandomElement(PATIENT_LAST_NAMES)}`;
    const personality = getRandomElement(PERSONALITIES.patient);

    let complaintData = {
      chiefComplaint: getRandomElement(SYMPTOM_COMPLAINTS),
      details: 'Discomfort started recently and worsens on exertion.',
      urgency: urgencyParam || (Math.random() > 0.6 ? 'high' : Math.random() > 0.3 ? 'medium' : 'low'),
    };

    // Fetch complaint from LLM if AI Mode is active
    if (state.aiMode) {
      try {
        const res = await fetch('/api/patient-complaint', { method: 'POST' });
        const data = await res.json();
        if (data.complaint) {
          complaintData = data.complaint;
        }
      } catch (e) {
        console.warn('Patient complaint LLM call fallback used');
      }
    }

    const urgency = complaintData.urgency;
    const waitingTargets = ['waiting_area_1', 'waiting_area_2', 'reception_center'];
    const targetSeat = getRandomElement(waitingTargets);
    const path = findPath('entrance', targetSeat);

    let color = '#f97316';
    if (urgency === 'high') color = '#ef4444';
    if (urgency === 'low') color = '#eab308';

    const newPatient: Agent = {
      id,
      role: 'patient',
      name: `${name} (#${state.spawnCounter})`,
      personality,
      medicalComplaint: complaintData,
      symptomComplaint: complaintData.chiefComplaint,
      position: { ...WAYPOINTS.entrance.position },
      currentWaypointId: 'entrance',
      targetWaypointId: path[0] || 'reception_center',
      path: path.slice(1),
      speed: 2.8,
      state: 'arriving',
      stateTimer: 0,
      color,
      urgency,
      history: [{ state: 'arriving', timestamp: Math.floor(state.simTime), description: `Arrived with ${complaintData.chiefComplaint}` }],
      recentMemory: [`Arrived with complaint: "${complaintData.chiefComplaint}"`, 'Walking to waiting area seat'],
      nextDecisionTime: Math.floor(state.simTime) + 12,
    };

    set({
      agents: [...state.agents, newPatient],
      spawnCounter: state.spawnCounter + 1,
      logs: [
        {
          id: `log_${Date.now()}`,
          timestamp: Math.floor(state.simTime),
          message: `${newPatient.name} arrived (${urgency.toUpperCase()} urgency: ${complaintData.chiefComplaint}).`,
          type: urgency === 'high' ? 'urgent' : 'info',
        },
        ...state.logs.slice(0, 49),
      ],
    });
  },

  reassignDoctor: (doctorId, targetRoomId) => {
    const state = get();
    const doctor = state.agents.find((a) => a.id === doctorId);
    if (!doctor || doctor.role !== 'doctor') return;

    const targetWaypoint = targetRoomId === 'doctor_room_1' ? 'doc1_inside' : 'doc2_inside';
    const path = findPath(doctor.currentWaypointId, targetWaypoint);

    const updatedAgents = state.agents.map((a) => {
      if (a.id === doctorId) {
        return {
          ...a,
          assignedRoomId: targetRoomId,
          path: path.slice(1),
          targetWaypointId: path[0] || targetWaypoint,
          state: 'available' as const,
          history: [
            ...a.history,
            {
              state: 'available' as const,
              timestamp: Math.floor(state.simTime),
              description: `Manually reassigned to ${targetRoomId}`,
            },
          ],
          recentMemory: [...a.recentMemory, `Reassigned to ${targetRoomId}`].slice(-8),
        };
      }
      return a;
    });

    set({
      agents: updatedAgents,
      logs: [
        {
          id: `log_${Date.now()}`,
          timestamp: Math.floor(state.simTime),
          message: `${doctor.name} reassigned to ${targetRoomId}.`,
          type: 'warning',
        },
        ...state.logs.slice(0, 49),
      ],
    });
  },

  resetSimulation: () => {
    set({
      agents: createInitialAgents(),
      simTime: 0,
      selectedAgentId: null,
      spawnCounter: 1,
      inFlightCallCount: 0,
      logs: [
        {
          id: `log_${Date.now()}`,
          timestamp: 0,
          message: 'Simulation reset to initial state.',
          type: 'info',
        },
      ],
    });
  },

  // LLM Decision Engine Trigger
  triggerLLMAgentDecision: async (agentId: string) => {
    const state = get();
    const agent = state.agents.find((a) => a.id === agentId);
    if (!agent || agent.isThinking || state.inFlightCallCount >= AI_CONFIG.MAX_IN_FLIGHT_CALLS) {
      return;
    }

    // Set thinking indicator
    set((s) => ({
      inFlightCallCount: s.inFlightCallCount + 1,
      agents: s.agents.map((a) => (a.id === agentId ? { ...a, isThinking: true } : a)),
    }));

    const currentRoom = Object.values(ROOMS).find(
      (r) =>
        agent.position.x >= r.bounds.minX &&
        agent.position.x <= r.bounds.maxX &&
        agent.position.z >= r.bounds.minZ &&
        agent.position.z <= r.bounds.maxZ
    )?.name || 'Corridor';

    const perception = {
      nearbyAgents: state.agents
        .filter((other) => other.id !== agent.id)
        .map((other) => ({ name: other.name, role: other.role, state: other.state })),
      roomState: { name: currentRoom },
    };

    try {
      const res = await fetch('/api/agent-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: agent.id,
          role: agent.role,
          name: agent.name,
          personality: agent.personality,
          state: agent.state,
          location: currentRoom,
          perception,
          recentMemory: agent.recentMemory,
        }),
      });

      const data = await res.json();

      set((s) => {
        const nextTime = Math.floor(s.simTime) + AI_CONFIG.DECISION_INTERVAL_MIN + Math.random() * 6;
        return {
          inFlightCallCount: Math.max(0, s.inFlightCallCount - 1),
          agents: s.agents.map((a) => {
            if (a.id === agentId) {
              const updatedMemory = data.decision?.reasoning
                ? [...a.recentMemory, `AI Decision (${data.decision.action}): ${data.decision.reasoning}`].slice(-8)
                : a.recentMemory;

              return {
                ...a,
                isThinking: false,
                nextDecisionTime: nextTime,
                recentMemory: updatedMemory,
              };
            }
            return a;
          }),
          logs: data.decision?.reasoning
            ? [
                {
                  id: `log_${Date.now()}`,
                  timestamp: Math.floor(s.simTime),
                  message: `🤖 [AI Brain] ${agent.name}: "${data.decision.reasoning}"`,
                  type: 'info',
                },
                ...s.logs.slice(0, 49),
              ]
            : s.logs,
        };
      });
    } catch (err) {
      set((s) => ({
        inFlightCallCount: Math.max(0, s.inFlightCallCount - 1),
        agents: s.agents.map((a) => (a.id === agentId ? { ...a, isThinking: false } : a)),
      }));
    }
  },

  // LLM Doctor-Patient Consultation Dialogue Generator
  triggerConsultationDialogue: async (doctorId: string, patientId: string) => {
    const state = get();
    const doctor = state.agents.find((a) => a.id === doctorId);
    const patient = state.agents.find((a) => a.id === patientId);
    if (!doctor || !patient) return;

    const complaint = patient.medicalComplaint || {
      chiefComplaint: patient.symptomComplaint || 'mild fever',
      details: 'Feeling unwell since yesterday.',
      urgency: patient.urgency || 'medium',
    };

    const consultId = `consult_${doctorId}_${patientId}_${Date.now()}`;
    const newConsultation: ActiveConsultation = {
      id: consultId,
      doctorId,
      patientId,
      doctorName: doctor.name,
      patientName: patient.name,
      chiefComplaint: complaint.chiefComplaint,
      details: complaint.details,
      urgency: complaint.urgency,
      turns: [],
      isComplete: false,
      timestamp: Math.floor(state.simTime),
    };

    // Push new consultation to active list and select it
    set((s) => ({
      activeConsultations: [newConsultation, ...s.activeConsultations],
      activeConsultationId: consultId,
    }));

    try {
      const res = await fetch('/api/dialogue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          doctorName: doctor.name,
          patientName: patient.name,
          chiefComplaint: complaint.chiefComplaint,
          details: complaint.details,
        }),
      });

      const data = await res.json();
      const rawTurns = data.turns || [];
      const suggestion = data.suggestion || 'Get plenty of rest and stay hydrated.';

      // Reveal turns sequentially to simulate live back-and-forth
      for (let i = 0; i < rawTurns.length; i++) {
        const turn = rawTurns[i];
        const entry: DialogueEntry = {
          speaker: turn.speaker,
          role: turn.role,
          text: turn.text,
          turn: i + 1,
          timestamp: Math.floor(get().simTime),
        };

        set((s) => ({
          activeConsultations: s.activeConsultations.map((c) =>
            c.id === consultId ? { ...c, turns: [...c.turns, entry] } : c
          ),
          agents: s.agents.map((a) => {
            if (a.id === doctorId || a.id === patientId) {
              return {
                ...a,
                dialogueHistory: [...(a.dialogueHistory || []), entry],
              };
            }
            return a;
          }),
        }));

        // Small delay between turn reveals
        await new Promise((resolve) => setTimeout(resolve, 800));
      }

      // Mark complete with doctor suggestion
      set((s) => ({
        activeConsultations: s.activeConsultations.map((c) =>
          c.id === consultId ? { ...c, suggestion, isComplete: true } : c
        ),
        agents: s.agents.map((a) => {
          if (a.id === doctorId || a.id === patientId) {
            return {
              ...a,
              doctorSuggestion: suggestion,
            };
          }
          return a;
        }),
      }));
    } catch (e) {
      console.warn('Dialogue API call error, using default dialogue fallback');
    }
  },

  // Frame simulation update tick
  tick: (deltaSeconds) => {
    const { isRunning, speedMultiplier, simTime, agents, autoSpawn, spawnTimer, aiMode } = get();
    if (!isRunning) return;

    const effectiveDelta = deltaSeconds * speedMultiplier;
    const newSimTime = simTime + effectiveDelta;

    let newAgents = [...agents];
    let newLogs = [...get().logs];

    const addLog = (msg: string, type: EventLog['type'] = 'info') => {
      newLogs = [
        {
          id: `log_${Date.now()}_${Math.random()}`,
          timestamp: Math.floor(newSimTime),
          message: msg,
          type,
        },
        ...newLogs.slice(0, 49),
      ];
    };

    // Auto-spawn logic
    let newSpawnTimer = spawnTimer - effectiveDelta;
    if (autoSpawn && newSpawnTimer <= 0) {
      const currentPatientsCount = newAgents.filter((a) => a.role === 'patient').length;
      if (currentPatientsCount < 12) {
        get().spawnPatient();
        newSpawnTimer = 10 + Math.random() * 8;
      } else {
        newSpawnTimer = 5;
      }
    }

    // 1. Position update & movement interpolation
    newAgents = newAgents.map((agent) => {
      let updatedAgent = { ...agent };

      if (updatedAgent.targetWaypointId) {
        const targetWp = WAYPOINTS[updatedAgent.targetWaypointId];
        if (targetWp) {
          const dx = targetWp.position.x - updatedAgent.position.x;
          const dz = targetWp.position.z - updatedAgent.position.z;
          const distance = Math.hypot(dx, dz);

          const step = updatedAgent.speed * effectiveDelta;
          if (distance <= step || distance < 0.05) {
            updatedAgent.position = { ...targetWp.position };
            updatedAgent.currentWaypointId = updatedAgent.targetWaypointId;

            if (updatedAgent.path.length > 0) {
              const nextWp = updatedAgent.path[0];
              updatedAgent.targetWaypointId = nextWp;
              updatedAgent.path = updatedAgent.path.slice(1);
            } else {
              updatedAgent.targetWaypointId = null;
            }
          } else {
            const ratio = step / distance;
            updatedAgent.position = {
              x: updatedAgent.position.x + dx * ratio,
              y: updatedAgent.position.y,
              z: updatedAgent.position.z + dz * ratio,
            };
          }
        }
      }

      if (updatedAgent.stateTimer > 0) {
        updatedAgent.stateTimer -= effectiveDelta;
      }

      // Check if AI decision trigger is due
      if (aiMode && updatedAgent.nextDecisionTime && newSimTime >= updatedAgent.nextDecisionTime && !updatedAgent.isThinking) {
        setTimeout(() => {
          get().triggerLLMAgentDecision(updatedAgent.id);
        }, 0);
      }

      return updatedAgent;
    });

    // 2. Dispatcher / Patient assignments
    const availableDoctors = newAgents.filter(
      (a) => a.role === 'doctor' && a.state === 'available' && !a.targetWaypointId
    );
    const waitingPatients = newAgents.filter(
      (a) => a.role === 'patient' && a.state === 'waiting' && !a.targetWaypointId
    );

    for (const doctor of availableDoctors) {
      if (waitingPatients.length === 0) break;
      const patient = waitingPatients.shift()!;

      const docInsideWp = doctor.assignedRoomId === 'doctor_room_1' ? 'doc1_inside' : 'doc2_inside';
      const patientPath = findPath(patient.currentWaypointId, docInsideWp);

      newAgents = newAgents.map((a) => {
        if (a.id === doctor.id) {
          return {
            ...a,
            state: 'consulting' as const,
            assignedTargetId: patient.id,
            stateTimer: 10 + Math.random() * 5,
            history: [
              ...a.history,
              {
                state: 'consulting' as const,
                timestamp: Math.floor(newSimTime),
                description: `Started consultation with ${patient.name}`,
              },
            ],
            recentMemory: [...a.recentMemory, `Started consultation with ${patient.name}`].slice(-8),
          };
        }
        if (a.id === patient.id) {
          return {
            ...a,
            state: 'in_consultation' as const,
            assignedTargetId: doctor.id,
            targetWaypointId: patientPath[0] || docInsideWp,
            path: patientPath.slice(1),
            history: [
              ...a.history,
              {
                state: 'in_consultation' as const,
                timestamp: Math.floor(newSimTime),
                description: `Heading to ${doctor.name}'s office`,
              },
            ],
            recentMemory: [...a.recentMemory, `Called into ${doctor.name}'s consultation room`].slice(-8),
          };
        }
        return a;
      });

      addLog(`${doctor.name} called ${patient.name} for consultation.`, 'info');

      // Trigger AI Dialogue Generation if AI Mode is active
      if (aiMode) {
        setTimeout(() => {
          get().triggerConsultationDialogue(doctor.id, patient.id);
        }, 0);
      }
    }

    // 3. State Machines & Rule Fallbacks
    const occupiedWardBeds = new Set(
      newAgents.filter((a) => a.role === 'patient' && a.wardBedId).map((a) => a.wardBedId)
    );

    newAgents = newAgents
      .map((agent) => {
        let a = { ...agent };

        if (a.role === 'patient') {
          if (a.state === 'arriving' && !a.targetWaypointId) {
            a.state = 'waiting';
            a.history.push({
              state: 'waiting',
              timestamp: Math.floor(newSimTime),
              description: 'Seated in waiting area',
            });
            a.recentMemory = [...a.recentMemory, 'Seated in waiting area'].slice(-8);
          }

          if (a.state === 'in_consultation' && !a.targetWaypointId) {
            const doctor = newAgents.find((doc) => doc.id === a.assignedTargetId);
            if (doctor && doctor.stateTimer <= 0) {
              const admitProb = a.urgency === 'high' ? 0.8 : 0.25;
              if (Math.random() < admitProb) {
                const freeBed = ['ward_bed_1', 'ward_bed_2', 'ward_bed_3'].find(
                  (bedId) => !occupiedWardBeds.has(bedId)
                );

                if (freeBed) {
                  occupiedWardBeds.add(freeBed);
                  const wardPath = findPath(a.currentWaypointId, freeBed);
                  a.state = 'admitted_to_ward';
                  a.wardBedId = freeBed;
                  a.targetWaypointId = wardPath[0] || freeBed;
                  a.path = wardPath.slice(1);
                  a.color = '#e11d48';
                  a.history.push({
                    state: 'admitted_to_ward',
                    timestamp: Math.floor(newSimTime),
                    description: `Admitted to ward (${WAYPOINTS[freeBed].name})`,
                  });
                  a.recentMemory = [...a.recentMemory, `Admitted to Inpatient Ward Bed (${freeBed})`].slice(-8);
                  addLog(`${a.name} was admitted to Ward Bed (${WAYPOINTS[freeBed].name}).`, 'warning');
                } else {
                  const exitPath = findPath(a.currentWaypointId, 'exit');
                  a.state = 'discharged';
                  a.targetWaypointId = exitPath[0] || 'exit';
                  a.path = exitPath.slice(1);
                  a.history.push({
                    state: 'discharged',
                    timestamp: Math.floor(newSimTime),
                    description: 'Discharged (Ward full, outpatient care)',
                  });
                  a.recentMemory = [...a.recentMemory, 'Discharged home'].slice(-8);
                  addLog(`${a.name} discharged with prescription (Ward full).`, 'success');
                }
              } else {
                const exitPath = findPath(a.currentWaypointId, 'exit');
                a.state = 'discharged';
                a.targetWaypointId = exitPath[0] || 'exit';
                a.path = exitPath.slice(1);
                a.history.push({
                  state: 'discharged',
                  timestamp: Math.floor(newSimTime),
                  description: 'Consultation complete. Discharged home.',
                });
                a.recentMemory = [...a.recentMemory, 'Discharged home after consult'].slice(-8);
                addLog(`${a.name} completed treatment and was discharged.`, 'success');
              }
            }
          }

          if (a.state === 'discharged' && !a.targetWaypointId && a.currentWaypointId === 'exit') {
            return null as unknown as Agent;
          }
        }

        if (a.role === 'doctor') {
          if (a.state === 'consulting' && a.stateTimer <= 0) {
            a.state = 'available';
            a.assignedTargetId = undefined;
            a.history.push({
              state: 'available',
              timestamp: Math.floor(newSimTime),
              description: 'Finished consultation. Ready for next patient.',
            });
            a.recentMemory = [...a.recentMemory, 'Finished consultation. Available for next patient.'].slice(-8);
          }
        }

        if (a.role === 'nurse') {
          if (a.state === 'idle' && !a.targetWaypointId && a.stateTimer <= 0) {
            const taskRoll = Math.random();
            if (taskRoll < 0.4) {
              const wardPath = findPath(a.currentWaypointId, 'ward_door');
              a.state = 'moving_to_task';
              a.assignedTargetId = 'ward_check';
              a.targetWaypointId = wardPath[0] || 'ward_door';
              a.path = wardPath.slice(1);
              a.history.push({
                state: 'moving_to_task',
                timestamp: Math.floor(newSimTime),
                description: 'Heading to Inpatient Ward for patient rounds',
              });
              a.recentMemory = [...a.recentMemory, 'Initiated ward patient rounds'].slice(-8);
              addLog(`${a.name} started ward rounds.`, 'info');
            } else if (taskRoll < 0.75) {
              const supplyPath = findPath(a.currentWaypointId, 'nurse_station_supply');
              a.state = 'moving_to_task';
              a.assignedTargetId = 'restock';
              a.targetWaypointId = supplyPath[0] || 'nurse_station_supply';
              a.path = supplyPath.slice(1);
              a.history.push({
                state: 'moving_to_task',
                timestamp: Math.floor(newSimTime),
                description: 'Moving to restock medical inventory',
              });
              a.recentMemory = [...a.recentMemory, 'Moving to restock supplies'].slice(-8);
            } else {
              const docDoor = Math.random() > 0.5 ? 'doc1_door' : 'doc2_door';
              const docPath = findPath(a.currentWaypointId, docDoor);
              a.state = 'moving_to_task';
              a.assignedTargetId = 'assist_doc';
              a.targetWaypointId = docPath[0] || docDoor;
              a.path = docPath.slice(1);
              a.history.push({
                state: 'moving_to_task',
                timestamp: Math.floor(newSimTime),
                description: 'Assisting doctor room',
              });
              a.recentMemory = [...a.recentMemory, 'Assisting doctor consultation room'].slice(-8);
            }
          } else if (a.state === 'moving_to_task' && !a.targetWaypointId) {
            if (a.assignedTargetId === 'ward_check') {
              a.state = 'assisting_patient';
              a.stateTimer = 6;
            } else if (a.assignedTargetId === 'restock') {
              a.state = 'restocking';
              a.stateTimer = 5;
            } else {
              a.state = 'assisting_doctor';
              a.stateTimer = 6;
            }
            a.history.push({
              state: a.state,
              timestamp: Math.floor(newSimTime),
              description: `Performing task: ${a.state.replace('_', ' ')}`,
            });
          } else if (
            (a.state === 'assisting_patient' || a.state === 'restocking' || a.state === 'assisting_doctor') &&
            a.stateTimer <= 0
          ) {
            const stationPath = findPath(a.currentWaypointId, 'nurse_station_desk');
            a.state = 'idle';
            a.targetWaypointId = stationPath[0] || 'nurse_station_desk';
            a.path = stationPath.slice(1);
            a.stateTimer = 4 + Math.random() * 5;
            a.history.push({
              state: 'idle',
              timestamp: Math.floor(newSimTime),
              description: 'Returned to nurse station',
            });
          }
        }

        return a;
      })
      .filter(Boolean);

    set({
      simTime: newSimTime,
      spawnTimer: newSpawnTimer,
      agents: newAgents,
      logs: newLogs,
    });
  },
}));
