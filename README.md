# 3D Multi-Agent Hospital Simulation

A browser-based 3D simulation of a hospital environment populated by autonomous agents powered by **Next.js (App Router, TypeScript)**, **Three.js via `@react-three/fiber` & `@react-three/drei`**, **Zustand**, and **Groq LLM SDK**.

## Features

- **3D Interactive Floor Plan**: Low-poly hospital floor plan with Reception, Doctor Rooms, Nurse Station, Inpatient Ward, and Corridor waypoints.
- **Autonomous Multi-Agent System**: Doctor, Nurse, and Patient agents with individual role state machines and BFS graph pathfinding.
- **Groq AI Decision Engine**: Server-side LLM calls (`llama-3.1-8b-instant`) for agent reasoning with rate-limit throttling and fallback logic.
- **Real Patient Medical Complaints**: LLM-generated non-alarming chief complaints (`llama-3.1-8b-instant`) driving urgency color highlights.
- **Live Consultation Dialogue UI**: Sequential doctor-patient dialogue (`llama-3.3-70b-versatile`) with non-prescriptive clinical suggestions and pinned medical disclaimers.
- **Control Overlay**: Play/pause, 1x/2x/5x speed multipliers, AI Mode toggle, agent roster panel, event log, and detailed info card.

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **3D Graphics**: Three.js, `@react-three/fiber`, `@react-three/drei`
- **State Management**: Zustand
- **AI Integration**: `groq-sdk` (Server-side Route Handlers)
- **Styling**: Tailwind CSS, Lucide Icons

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/Pranoschal/hospital-simulation.git
   cd hospital-simulation
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables in `.env.local`:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.
