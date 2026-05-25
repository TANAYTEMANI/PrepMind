import { v4 as uuidv4 } from "uuid";
import { scrapeUrls, toSource } from "@/lib/ingestion/scraper";
import { searchPerson } from "@/lib/ingestion/search";
import { chunkContent } from "@/lib/ingestion/chunker";
import { buildPersonaModel } from "@/lib/persona/synthesizer";
import { generateIntelligence } from "@/lib/intelligence";
import type { StreamEvent, SessionInput } from "@/types/schemas";

export const maxDuration = 120;

export async function POST(request: Request) {
  let body: SessionInput;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { personName, urls, meetingContext, meetingType, additionalContext } =
    body;

  if (!personName || !urls?.length || !meetingContext || !meetingType) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  const sessionId = uuidv4();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const emit = (event: StreamEvent) => {
        controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      };

      try {
        // ── Phase 1: Ingestion ──────────────────────────────────────────────
        emit({
          type: "progress",
          phase: "ingestion",
          message: "Scraping provided URLs…",
          detail: `Processing ${urls.length} URL${urls.length > 1 ? "s" : ""}`,
        });

        const [scrapedFromUrls, scrapedFromSearch] = await Promise.all([
          scrapeUrls(urls),
          searchPerson(
            personName,
            additionalContext ? `${meetingContext} ${additionalContext}` : meetingContext
          ),
        ]);

        const allScraped = [...scrapedFromUrls, ...scrapedFromSearch];

        if (allScraped.length === 0) {
          emit({
            type: "error",
            message:
              "Could not retrieve content from any of the provided URLs. Please check they are publicly accessible.",
          });
          controller.close();
          return;
        }

        const sources = allScraped.map(toSource);
        emit({ type: "sources", data: sources });

        emit({
          type: "progress",
          phase: "ingestion",
          message: `Retrieved ${allScraped.length} sources`,
          detail: `${scrapedFromUrls.length} from your URLs, ${scrapedFromSearch.length} from web search`,
        });

        // ── Phase 2: Persona ────────────────────────────────────────────────
        emit({
          type: "progress",
          phase: "persona",
          message: "Chunking and embedding content…",
          detail: "Building semantic index",
        });

        const chunks = chunkContent(allScraped);

        emit({
          type: "progress",
          phase: "persona",
          message: "Extracting persona signals…",
          detail: `Analyzing ${chunks.length} content chunks`,
        });

        const persona = await buildPersonaModel(sessionId, personName, chunks);
        emit({ type: "persona", data: persona });

        emit({
          type: "progress",
          phase: "persona",
          message: "Persona model built",
          detail: `Confidence: ${Math.round(persona.overallConfidence * 100)}%`,
        });

        // ── Phase 3: Intelligence ───────────────────────────────────────────
        emit({
          type: "progress",
          phase: "intelligence",
          message: "Generating meeting intelligence…",
          detail: "Mapping context to persona signals",
        });

        const intelligence = await generateIntelligence(
          personName,
          persona,
          additionalContext
            ? `${meetingContext}\n\nAdditional context: ${additionalContext}`
            : meetingContext,
          meetingType
        );

        emit({ type: "intelligence", data: intelligence });

        // ── Complete ────────────────────────────────────────────────────────
        emit({
          type: "progress",
          phase: "complete",
          message: "Analysis complete",
          detail: `${intelligence.objections.length} objections · ${intelligence.likelyQuestions.length} questions · strategy ready`,
        });

        emit({
          type: "result",
          data: {
            sessionId,
            personName,
            persona,
            intelligence,
            sources,
            meetingContext,
            meetingType,
            createdAt: new Date().toISOString(),
          },
        });
      } catch (error) {
        console.error("Analysis pipeline error:", error);
        emit({
          type: "error",
          message:
            error instanceof Error ? error.message : "An unexpected error occurred",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-cache",
      "X-Accel-Buffering": "no",
    },
  });
}
