import { generateText } from "ai";
import { analysisModel } from "@/lib/ai/provider";
import type { ContentChunk } from "@/lib/ingestion/chunker";
import type { PersonaSignal } from "@/types/schemas";
import { buildContextWindow } from "@/lib/ingestion/chunker";

const EXTRACTION_QUERIES = [
  "communication style leadership approach decision making",
  "values beliefs principles philosophy",
  "opinions positions stances topics industry",
  "what they care about priorities goals",
  "challenges problems they face or discuss",
];

export async function extractPersona(
  personName: string,
  chunks: ContentChunk[]
): Promise<PersonaSignal> {
  const context = buildContextWindow(chunks, 5000);

  const { text } = await generateText({
    model: analysisModel,
    temperature: 0.2,
    prompt: `You are an expert behavioral analyst specializing in building strategic persona models from public content.

Analyze the following content about ${personName} and extract a structured persona model.

CONTENT:
${context}

Return a JSON object with EXACTLY this structure (no markdown, just JSON):
{
  "communicationStyle": {
    "primary": "<one of: direct|diplomatic|analytical|visionary|charismatic>",
    "traits": ["2-4 specific communication traits observed"],
    "evidence": ["1-2 direct quotes or specific paraphrases from the content"]
  },
  "coreValues": [
    {
      "value": "specific value name",
      "evidence": "what in the content shows this value",
      "confidence": 0.0-1.0
    }
  ],
  "decisionMakingPattern": "2-3 sentences describing how they make decisions based on evidence",
  "knownPositions": [
    {
      "topic": "topic they have a position on",
      "stance": "their position",
      "evidence": "what they said or did that shows this",
      "sourceUrl": "url if available"
    }
  ],
  "triggers": {
    "resonates": ["3-5 things they respond positively to, grounded in evidence"],
    "resists": ["3-5 things they push back on, grounded in evidence"]
  },
  "overallConfidence": 0.0-1.0,
  "dataRecency": "<one of: recent|mixed|dated>",
  "summary": "2-3 sentence strategic summary of this person useful before a meeting"
}

Rules:
- Ground every insight in the actual content provided
- If insufficient data exists for a field, use low confidence scores
- Keep "knownPositions" to the most strategically relevant ones (max 6)
- Keep "coreValues" to the most prominent ones (max 5)
- Return ONLY valid JSON`,
  });

  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(cleaned) as PersonaSignal;
  } catch {
    throw new Error(`Failed to parse persona extraction response: ${text.slice(0, 200)}`);
  }
}

export { EXTRACTION_QUERIES };
