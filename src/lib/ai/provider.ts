import { openai } from "@ai-sdk/openai";

export const analysisModel = openai("gpt-4o");
export const fastModel = openai("gpt-4o-mini");
export const simulationModel = openai("gpt-4o");
