import FirecrawlApp from "@mendable/firecrawl-js";
import type { Source } from "@/types/schemas";

let firecrawl: FirecrawlApp | null = null;

function getFirecrawl(): FirecrawlApp {
  if (!firecrawl) {
    firecrawl = new FirecrawlApp({
      apiKey: process.env.FIRECRAWL_API_KEY!,
    });
  }
  return firecrawl;
}

export interface ScrapedContent {
  url: string;
  title: string;
  content: string;
  publishedDate?: string;
}

export async function scrapeUrl(url: string): Promise<ScrapedContent | null> {
  try {
    const app = getFirecrawl();
    // Cast to unknown first — Firecrawl v4 return type conflicts with DOM Document
    const result = (await app.scrapeUrl(url, {
      formats: ["markdown"],
    })) as unknown as Record<string, unknown>;

    if (!result.success) {
      console.warn(`Firecrawl failed for ${url}:`, result);
      return null;
    }

    const metadata = (result.metadata as Record<string, string>) || {};

    const content =
      (result.markdown as string) ||
      (result.content as string) ||
      (metadata.ogDescription as string) ||
      (metadata.description as string) ||
      "";

    if (!content || content.length < 20) {
      console.warn(`Skipping ${url}: content too short (${content.length} chars)`);
      return null;
    }

    console.log(`Scraped ${url}: ${content.length} chars`);

    return {
      url,
      title: metadata.title || metadata.ogTitle || url,
      content,
      publishedDate: metadata.publishedDate || metadata.datePublished,
    };
  } catch (error) {
    console.error(`Scraping error for ${url}:`, error);
    return null;
  }
}

export async function scrapeUrls(urls: string[]): Promise<ScrapedContent[]> {
  const results = await Promise.allSettled(urls.map((url) => scrapeUrl(url)));
  return results
    .filter(
      (r): r is PromiseFulfilledResult<ScrapedContent | null> =>
        r.status === "fulfilled"
    )
    .map((r) => r.value)
    .filter((v): v is ScrapedContent => v !== null);
}

export function toSource(scraped: ScrapedContent): Source {
  return {
    url: scraped.url,
    title: scraped.title,
    publishedDate: scraped.publishedDate,
    contentLength: scraped.content.length,
  };
}
