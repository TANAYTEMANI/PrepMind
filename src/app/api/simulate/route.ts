import { streamText } from "ai";
import { simulationModel } from "@/lib/ai/provider";
import { buildSimulationSystemPrompt } from "@/lib/simulation/roleplay";
import type { PersonaSignal, MeetingType } from "@/types/schemas";

export const maxDuration = 60;

interface SimulateRequest {
  messages: { role: "user" | "assistant"; content: string }[];
  personName: string;
  persona: PersonaSignal;
  meetingContext: string;
  meetingType: MeetingType;
}

export async function POST(request: Request) {
  let body: SimulateRequest;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { messages, personName, persona, meetingContext, meetingType } = body;

  if (!messages || !personName || !persona || !meetingContext || !meetingType) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  const systemPrompt = buildSimulationSystemPrompt(
    personName,
    persona,
    meetingContext,
    meetingType
  );

  const result = streamText({
    model: simulationModel,
    system: systemPrompt,
    messages,
    temperature: 0.7,
  });

  return result.toTextStreamResponse();
}
