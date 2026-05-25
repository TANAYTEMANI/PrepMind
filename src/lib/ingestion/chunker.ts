import type { ScrapedContent } from "./scraper";

export interface ContentChunk {
  id: string;
  text: string;
  sourceUrl: string;
  sourceTitle: string;
  publishedDate?: string;
  chunkIndex: number;
}

const CHUNK_WORDS = 400;
const OVERLAP_WORDS = 40;

export function chunkContent(scraped: ScrapedContent[]): ContentChunk[] {
  const chunks: ContentChunk[] = [];

  for (const source of scraped) {
    const sourceChunks = chunkText(
      source.content,
      CHUNK_WORDS,
      OVERLAP_WORDS
    );

    for (let i = 0; i < sourceChunks.length; i++) {
      chunks.push({
        id: `${encodeURIComponent(source.url)}-${i}`,
        text: sourceChunks[i],
        sourceUrl: source.url,
        sourceTitle: source.title,
        publishedDate: source.publishedDate,
        chunkIndex: i,
      });
    }
  }

  return chunks;
}

function chunkText(
  text: string,
  chunkSize: number,
  overlap: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const chunks: string[] = [];
  const step = chunkSize - overlap;

  for (let i = 0; i < words.length; i += step) {
    const chunk = words.slice(i, i + chunkSize).join(" ");
    if (chunk.trim().length > 20) {
      chunks.push(chunk.trim());
    }
    if (i + chunkSize >= words.length) break;
  }

  return chunks;
}

export function buildContextWindow(
  chunks: ContentChunk[],
  maxWords = 6000
): string {
  let totalWords = 0;
  const selected: ContentChunk[] = [];

  for (const chunk of chunks) {
    const wordCount = chunk.text.split(/\s+/).length;
    if (totalWords + wordCount > maxWords) break;
    selected.push(chunk);
    totalWords += wordCount;
  }

  return selected
    .map(
      (c) =>
        `[SOURCE: ${c.sourceTitle} | ${c.sourceUrl}${c.publishedDate ? ` | ${c.publishedDate}` : ""}]\n${c.text}`
    )
    .join("\n\n---\n\n");
}
