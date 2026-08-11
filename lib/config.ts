export const AI_CONFIG = {
  // Groq models
  DECISION_MODEL: 'llama-3.1-8b-instant', // Fast, low-latency per-tick agent decisions
  DIALOGUE_MODEL: 'llama-3.3-70b-versatile', // High-quality language for doctor-patient dialogue
  
  // Rate & concurrency limits
  MAX_IN_FLIGHT_CALLS: 2, // Max concurrent LLM requests to prevent 429 rate limits
  DECISION_INTERVAL_MIN: 8, // Sim-seconds between decisions
  DECISION_INTERVAL_MAX: 16,

  // Fallback defaults
  LLM_TIMEOUT_MS: 5000,
};
