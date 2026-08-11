import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { AI_CONFIG } from '@/lib/config';

const apiKey = process.env.GROQ_API_KEY;
const groq = apiKey ? new Groq({ apiKey }) : null;

const FALLBACK_COMPLAINTS = [
  { chiefComplaint: 'lower back pain for 3 days', details: 'Ache started after lifting a heavy box. Worse when sitting down.', urgency: 'medium' },
  { chiefComplaint: 'swollen right ankle', details: 'Twisted foot while stepping off a curb yesterday afternoon.', urgency: 'low' },
  { chiefComplaint: 'throbbing headache & mild fever', details: 'Felt feverish since morning with discomfort around temples.', urgency: 'medium' },
  { chiefComplaint: 'persistent dry cough & sore throat', details: 'Tickle in throat started 2 days ago, no difficulty breathing.', urgency: 'low' },
  { chiefComplaint: 'acute stomach tightness', details: 'Mild nausea and cramps after eating lunch.', urgency: 'high' },
];

export async function POST(req: Request) {
  try {
    const fallbackComplaint = FALLBACK_COMPLAINTS[Math.floor(Math.random() * FALLBACK_COMPLAINTS.length)];

    if (!groq) {
      return NextResponse.json({ fallback: true, complaint: fallbackComplaint });
    }

    const systemPrompt = `You generate realistic, low-stakes fictional patient chief complaints for an illustrative hospital 3D simulation.
CRITICAL GUARDRAIL: Keep complaints grounded in common, non-alarming, everyday presentations (headache, sprained ankle, sore throat, mild fever, stomach ache, seasonal allergies, minor cuts, back pain). 
EXPLICITLY AVOID severe, graphic, emergency, or alarming conditions (no heart attacks, severe trauma, stroke, cancer, organ failure).

Output JSON strictly:
{
  "chiefComplaint": "<short phrase, e.g. 'lower back pain for 3 days'>",
  "details": "<1-2 short sentences describing onset and context>",
  "urgency": "low" | "medium" | "high"
}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), AI_CONFIG.LLM_TIMEOUT_MS);

    try {
      const completion = await groq.chat.completions.create(
        {
          model: AI_CONFIG.DECISION_MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: 'Generate a fictional patient complaint.' },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.8,
          max_tokens: 150,
        },
        { signal: controller.signal }
      );
      clearTimeout(timeout);

      const content = completion.choices[0]?.message?.content;
      if (!content) return NextResponse.json({ fallback: true, complaint: fallbackComplaint });

      const parsed = JSON.parse(content);
      if (!parsed.chiefComplaint || !parsed.details || !parsed.urgency) {
        return NextResponse.json({ fallback: true, complaint: fallbackComplaint });
      }

      return NextResponse.json({
        fallback: false,
        complaint: {
          chiefComplaint: parsed.chiefComplaint,
          details: parsed.details,
          urgency: parsed.urgency,
        },
      });
    } catch (err: any) {
      clearTimeout(timeout);
      return NextResponse.json({ fallback: true, complaint: fallbackComplaint });
    }
  } catch (error) {
    return NextResponse.json({ fallback: true });
  }
}
