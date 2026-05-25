import { generateText } from "ai";
import { analysisModel } from "@/lib/ai/provider";
import type { PersonaSignal, IntelligenceOutput, MeetingType } from "@/types/schemas";

const MEETING_TYPE_CONTEXT: Record<MeetingType, string> = {
  pitch: "You are pitching a product, service, or idea to them. They are evaluating whether to buy, invest, or support it.",
  negotiation: "You are negotiating terms — salary, contract, deal terms, or scope. Both parties have interests to protect.",
  interview: "This is a job interview. They are assessing your fit. You are trying to demonstrate capability and alignment.",
  partnership: "You are proposing a strategic partnership or collaboration. Mutual benefit and alignment must be established.",
  "client-meeting": "This is a client meeting — a check-in, renewal, or expansion discussion with an existing client.",
  other: "This is a professional meeting. Adjust your approach based on the context provided.",
};

export async function generateIntelligence(
  personName: string,
  persona: PersonaSignal,
  meetingContext: string,
  meetingType: MeetingType
): Promise<IntelligenceOutput> {
  const meetingTypeContext = MEETING_TYPE_CONTEXT[meetingType];

  const { text } = await generateText({
    model: analysisModel,
    temperature: 0.4,
    prompt: `You are a world-class meeting strategist. Based on a detailed persona analysis, generate specific, actionable meeting intelligence.

PERSON: ${personName}

PERSONA MODEL:
${JSON.stringify(persona, null, 2)}

MEETING CONTEXT: ${meetingContext}

MEETING TYPE: ${meetingType}
${meetingTypeContext}

Generate intelligence that is SPECIFIC to this exact person and this exact meeting — not generic advice.

Return a JSON object with EXACTLY this structure (no markdown, just JSON):
{
  "objections": [
    {
      "text": "The exact objection they would raise, in their voice",
      "category": "<one of: technical|financial|strategic|trust|timing|authority>",
      "likelihood": 0.0-1.0,
      "suggestedResponse": "Specific tactical response that addresses the root of this objection given their persona",
      "rootedIn": "Which persona trait or known position causes this objection"
    }
  ],
  "likelyQuestions": [
    {
      "question": "A specific question they would ask",
      "intent": "What they are really trying to assess or understand with this question",
      "suggestedAnswer": "How to answer it given what you know about them"
    }
  ],
  "strategy": {
    "openingMove": "Specific recommendation for how to open this meeting with this person",
    "keyThemes": ["3-5 themes that will resonate with this person given their values"],
    "framingAdvice": "How to frame your message to land with this specific person",
    "redFlags": ["3-5 things to avoid saying or doing with this person"],
    "confidenceLevel": "<one of: high|medium|low>"
  }
}

Rules:
- Generate 4-6 objections, ordered by likelihood (highest first)
- Generate 4-5 likely questions
- Every insight must trace back to a specific persona signal
- Confidence level should reflect quality of available persona data
- Return ONLY valid JSON`,
  });

  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(cleaned) as IntelligenceOutput;
  } catch {
    throw new Error(
      `Failed to parse intelligence response: ${text.slice(0, 200)}`
    );
  }
}
