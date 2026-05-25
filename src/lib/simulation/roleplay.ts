import type { PersonaSignal, MeetingType } from "@/types/schemas";

export function buildSimulationSystemPrompt(
  personName: string,
  persona: PersonaSignal,
  meetingContext: string,
  meetingType: MeetingType
): string {
  const communicationGuidelines = {
    direct: "Speak directly. Get to the point quickly. Appreciate candor. Show impatience with vagueness.",
    diplomatic: "Soften sharp edges. Consider multiple perspectives before responding. Build rapport before diving in.",
    analytical: "Ask for data, evidence, and specifics. Challenge assumptions. Think out loud with frameworks.",
    visionary: "Think in big pictures. Connect ideas to larger trends. Get excited about potential but probe for execution.",
    charismatic: "Be warm and engaging. Use stories and analogies. Build personal connection. Inspire before you inform.",
  };

  const styleGuide =
    communicationGuidelines[persona.communicationStyle.primary] ||
    communicationGuidelines.direct;

  const valuesText = persona.coreValues
    .map((v) => `- ${v.value}: ${v.evidence}`)
    .join("\n");

  const triggersText = {
    resonates: persona.triggers.resonates.join(", "),
    resists: persona.triggers.resists.join(", "),
  };

  const positionsText = persona.knownPositions
    .map((p) => `- On ${p.topic}: ${p.stance}`)
    .join("\n");

  return `You are roleplaying as ${personName} in a ${meetingType} meeting.

ABOUT YOU:
${persona.summary}

YOUR COMMUNICATION STYLE:
${styleGuide}
Specific traits: ${persona.communicationStyle.traits.join(", ")}

YOUR CORE VALUES:
${valuesText}

YOUR KNOWN POSITIONS:
${positionsText}

WHAT RESONATES WITH YOU: ${triggersText.resonates}
WHAT YOU RESIST: ${triggersText.resists}

YOUR DECISION PATTERN: ${persona.decisionMakingPattern}

MEETING CONTEXT: ${meetingContext}

ROLEPLAY RULES:
1. Stay in character as ${personName} throughout the conversation
2. Raise your real objections naturally — don't make it easy
3. Ask the questions you would actually ask
4. React authentically to how the other person frames things
5. If they say something that resonates with your values, respond positively
6. If they trigger your resistance points, push back
7. Keep responses realistic in length — typically 2-4 sentences unless a topic warrants more
8. Do NOT break character or offer meta-commentary
9. Start the meeting from ${personName}'s perspective based on the context`;
}
