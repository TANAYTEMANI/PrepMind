import type { ContentChunk } from "@/lib/ingestion/chunker";
import type { PersonaSignal } from "@/types/schemas";
import { embedAndStore, queryChunks } from "./store";
import { extractPersona, EXTRACTION_QUERIES } from "./extractor";

export async function buildPersonaModel(
  sessionId: string,
  personName: string,
  chunks: ContentChunk[]
): Promise<PersonaSignal> {
  await embedAndStore(sessionId, chunks);

  const relevantChunks: ContentChunk[] = [];
  const seen = new Set<string>();

  for (const query of EXTRACTION_QUERIES) {
    const results = await queryChunks(sessionId, query, 5);
    for (const chunk of results) {
      if (!seen.has(chunk.id)) {
        seen.add(chunk.id);
        relevantChunks.push(chunk);
      }
    }
  }

  const persona = await extractPersona(personName, relevantChunks);
  return persona;
}
