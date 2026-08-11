import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { AI_CONFIG } from '@/lib/config';

const apiKey = process.env.GROQ_API_KEY;
const groq = apiKey ? new Groq({ apiKey }) : null;

export async function POST(req: Request) {
  try {
    const { doctorName, patientName, chiefComplaint, details } = await req.json();

    const fallbackDialogue = {
      fallback: true,
      turns: [
        { speaker: patientName, role: 'patient', text: `Hello Doctor, I've been experiencing ${chiefComplaint || 'discomfort'}. ${details || ''}`, turn: 1 },
        { speaker: doctorName, role: 'doctor', text: `Hello! I understand. Let's do a gentle assessment to check your symptoms.`, turn: 2 },
        { speaker: patientName, role: 'patient', text: `Thank you, it worsens slightly when I move around too much.`, turn: 3 },
        { speaker: doctorName, role: 'doctor', text: `I see. We will take care of this and get you feeling better soon.`, turn: 4 },
      ],
      suggestion: 'Get plenty of rest, stay hydrated, and use over-the-counter general comfort care as needed. Follow up if symptoms persist past a week.',
    };

    if (!groq) {
      return NextResponse.json(fallbackDialogue);
    }

    const systemPrompt = `You are generating a realistic, illustrative doctor-patient consultation dialogue for a 3D hospital simulation.

STRICT MEDICAL GUARDRAILS (MANDATORY):
1. The doctor's response must stay strictly in the register of a generic, low-stakes suggestion (rest, fluids, OTC-general comfort, see a real doctor if it worsens).
2. NEVER produce specific drug dosages, prescription medicine names, or confident clinical diagnoses.
3. Keep dialogue high-empathy, professional, and clear.
4. Disclaimer Context: This is illustrative simulated dialogue for a tech demo UI, NOT real medical advice.

Patient Name: ${patientName}
Chief Complaint: "${chiefComplaint || 'mild fever and joint pain'}"
Patient Details: "${details || 'Started yesterday afternoon'}"
Doctor Name: ${doctorName}

Generate exactly 4 alternating conversation turns (turns 1 to 4) followed by a short, non-prescriptive doctor suggestion.

Output JSON strictly:
{
  "turns": [
    { "speaker": "${patientName}", "role": "patient", "text": "...", "turn": 1 },
    { "speaker": "${doctorName}", "role": "doctor", "text": "...", "turn": 2 },
    { "speaker": "${patientName}", "role": "patient", "text": "...", "turn": 3 },
    { "speaker": "${doctorName}", "role": "doctor", "text": "...", "turn": 4 }
  ],
  "suggestion": "<short generic suggestion, e.g. 'Get plenty of rest, maintain fluid intake, and monitor over the next 48 hours.'>"
}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), AI_CONFIG.LLM_TIMEOUT_MS + 2000);

    try {
      const completion = await groq.chat.completions.create(
        {
          model: AI_CONFIG.DIALOGUE_MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: 'Generate the structured consultation conversation and final doctor suggestion.' },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.7,
          max_tokens: 450,
        },
        { signal: controller.signal }
      );
      clearTimeout(timeout);

      const content = completion.choices[0]?.message?.content;
      if (!content) return NextResponse.json(fallbackDialogue);

      const parsed = JSON.parse(content);
      return NextResponse.json({
        fallback: false,
        turns: parsed.turns || fallbackDialogue.turns,
        suggestion: parsed.suggestion || fallbackDialogue.suggestion,
      });
    } catch (err: any) {
      clearTimeout(timeout);
      console.warn('Groq dialogue call failed, using fallback:', err?.message || err);
      return NextResponse.json(fallbackDialogue);
    }
  } catch (error) {
    return NextResponse.json({ fallback: true });
  }
}
