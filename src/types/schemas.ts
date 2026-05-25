import { z } from "zod";

export const MeetingTypeSchema = z.enum([
  "pitch",
  "negotiation",
  "interview",
  "partnership",
  "client-meeting",
  "other",
]);

export const SessionInputSchema = z.object({
  personName: z.string().min(1, "Person name is required"),
  urls: z
    .array(z.string().url("Must be a valid URL"))
    .min(1, "At least one URL is required")
    .max(10, "Maximum 10 URLs"),
  meetingContext: z
    .string()
    .min(10, "Describe the meeting context in at least 10 characters"),
  meetingType: MeetingTypeSchema,
  additionalContext: z.string().optional(),
});

export const PersonaSignalSchema = z.object({
  communicationStyle: z.object({
    primary: z.enum([
      "direct",
      "diplomatic",
      "analytical",
      "visionary",
      "charismatic",
    ]),
    traits: z.array(z.string()),
    evidence: z.array(z.string()),
  }),
  coreValues: z.array(
    z.object({
      value: z.string(),
      evidence: z.string(),
      confidence: z.number().min(0).max(1),
    })
  ),
  decisionMakingPattern: z.string(),
  knownPositions: z.array(
    z.object({
      topic: z.string(),
      stance: z.string(),
      evidence: z.string(),
      sourceUrl: z.string().optional(),
    })
  ),
  triggers: z.object({
    resonates: z.array(z.string()),
    resists: z.array(z.string()),
  }),
  overallConfidence: z.number().min(0).max(1),
  dataRecency: z.enum(["recent", "mixed", "dated"]),
  summary: z.string(),
});

export const ObjectionSchema = z.object({
  text: z.string(),
  category: z.enum([
    "technical",
    "financial",
    "strategic",
    "trust",
    "timing",
    "authority",
  ]),
  likelihood: z.number().min(0).max(1),
  suggestedResponse: z.string(),
  rootedIn: z.string(),
});

export const IntelligenceOutputSchema = z.object({
  objections: z.array(ObjectionSchema),
  likelyQuestions: z.array(
    z.object({
      question: z.string(),
      intent: z.string(),
      suggestedAnswer: z.string(),
    })
  ),
  strategy: z.object({
    openingMove: z.string(),
    keyThemes: z.array(z.string()),
    framingAdvice: z.string(),
    redFlags: z.array(z.string()),
    confidenceLevel: z.enum(["high", "medium", "low"]),
  }),
});

export const SourceSchema = z.object({
  url: z.string(),
  title: z.string(),
  publishedDate: z.string().optional(),
  contentLength: z.number().optional(),
});

export const PrepSessionSchema = z.object({
  sessionId: z.string(),
  personName: z.string(),
  persona: PersonaSignalSchema,
  intelligence: IntelligenceOutputSchema,
  sources: z.array(SourceSchema),
  meetingContext: z.string(),
  meetingType: MeetingTypeSchema,
  createdAt: z.string(),
});

export type MeetingType = z.infer<typeof MeetingTypeSchema>;
export type SessionInput = z.infer<typeof SessionInputSchema>;
export type PersonaSignal = z.infer<typeof PersonaSignalSchema>;
export type Objection = z.infer<typeof ObjectionSchema>;
export type IntelligenceOutput = z.infer<typeof IntelligenceOutputSchema>;
export type Source = z.infer<typeof SourceSchema>;
export type PrepSession = z.infer<typeof PrepSessionSchema>;

export type ProgressEvent = {
  type: "progress";
  phase: "ingestion" | "persona" | "intelligence" | "complete";
  message: string;
  detail?: string;
};

export type StreamEvent =
  | ProgressEvent
  | { type: "sources"; data: Source[] }
  | { type: "persona"; data: PersonaSignal }
  | { type: "intelligence"; data: IntelligenceOutput }
  | { type: "result"; data: PrepSession }
  | { type: "error"; message: string };
