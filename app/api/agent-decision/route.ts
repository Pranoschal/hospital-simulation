import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { AI_CONFIG } from '@/lib/config';

// Lazy init Groq client using server-side key
const apiKey = process.env.GROQ_API_KEY;
const groq = apiKey ? new Groq({ apiKey }) : null;

export async function POST(req: Request) {
  try {
    if (!groq) {
      return NextResponse.json(
        { fallback: true, error: 'GROQ_API_KEY is not configured on server' },
        { status: 200 }
      );
    }

    const body = await req.json();
    const { id, role, name, personality, state, location, perception, recentMemory } = body;

    const systemPrompt = `You are an AI decision engine for an autonomous ${role} agent named "${name}" in a 3D Hospital simulation.
Personality traits: ${personality || 'Professional and focused'}.
Current Location: ${location || 'Corridor'}.
Current State: ${state}.

Your goal is to decide the agent's NEXT action based on its perceptions and recent memories.
Valid actions for ${role}:
- doctor: "available", "consulting", "move_to"
- nurse: "pick_task", "restocking", "assisting_patient", "assisting_doctor", "move_to", "wait"
- patient: "waiting", "in_consultation", "admitted_to_ward", "discharged", "move_to"

Output MUST be a valid JSON object matching this schema:
{
  "action": "move_to" | "consulting" | "available" | "pick_task" | "restocking" | "assisting_patient" | "assisting_doctor" | "waiting" | "admitted_to_ward" | "discharged" | "wait",
  "target": "<waypoint_id or room_id or null>",
  "dialogue": "<short 1-sentence utterance or thought, if applicable>",
  "reasoning": "<1 short sentence explaining why>"
}`;

    const userPrompt = `Perception:
- Nearby Room/Area: ${location}
- Nearby Agents: ${JSON.stringify(perception?.nearbyAgents || [])}
- Room State: ${JSON.stringify(perception?.roomState || {})}

Recent Memories:
${recentMemory?.slice(-5).map((m: string) => `- ${m}`).join('\n') || '- Just initialized'}

What is your decision? Return JSON strictly.`;

    // Timeout protection
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), AI_CONFIG.LLM_TIMEOUT_MS);

    try {
      const completion = await groq.chat.completions.create(
        {
          model: AI_CONFIG.DECISION_MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.6,
          max_tokens: 200,
        },
        { signal: controller.signal }
      );
      clearTimeout(timeout);

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        return NextResponse.json({ fallback: true, error: 'Empty LLM response' });
      }

      const parsed = JSON.parse(content);

      // Simple schema validation
      if (!parsed.action || typeof parsed.action !== 'string') {
        return NextResponse.json({ fallback: true, error: 'Invalid response shape' });
      }

      return NextResponse.json({
        fallback: false,
        decision: {
          action: parsed.action,
          target: parsed.target || null,
          dialogue: parsed.dialogue || '',
          reasoning: parsed.reasoning || 'LLM autonomous decision',
        },
      });
    } catch (err: any) {
      clearTimeout(timeout);
      console.warn('Groq decision call error/timeout, triggering fallback:', err?.message || err);
      return NextResponse.json({ fallback: true, error: err?.message || 'Groq call error' });
    }
  } catch (error: any) {
    return NextResponse.json({ fallback: true, error: 'Request parse failure' }, { status: 200 });
  }
}
