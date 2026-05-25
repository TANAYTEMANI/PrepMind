import { tavily } from "@tavily/core";
import type { ScrapedContent } from "./scraper";

let client: ReturnType<typeof tavily> | null = null;

function getTavily() {
  if (!client) {
    client = tavily({ apiKey: process.env.TAVILY_API_KEY! });
  }
  return client;
}

export async function searchPerson(
  personName: string,
  context: string
): Promise<ScrapedContent[]> {
  const tc = getTavily();

  const queries = [
    `"${personName}" interview thoughts leadership philosophy`,
    `"${personName}" recent articles writing opinions`,
    `"${personName}" ${context.slice(0, 60)}`,
  ];

  const results = await Promise.allSettled(
    queries.map((q) =>
      tc.search(q, {
        maxResults: 5,
      })
    )
  );

  const seen = new Set<string>();
  const content: ScrapedContent[] = [];

  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Tavily search failed:", result.reason);
      continue;
    }
    for (const item of result.value.results) {
      if (seen.has(item.url)) continue;
      seen.add(item.url);

      const text = item.content || "";
      if (!text || text.length < 20) continue;

      content.push({
        url: item.url,
        title: item.title || item.url,
        content: text,
        publishedDate:
          (item as unknown as Record<string, string>).publishedDate,
      });
    }
  }

  console.log(`Tavily returned ${content.length} results`);
  return content;
}
