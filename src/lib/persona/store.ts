import type { ContentChunk } from "@/lib/ingestion/chunker";

const STOPWORDS = new Set([
  "a","an","the","and","or","but","in","on","at","to","for","of","with",
  "by","from","is","are","was","were","be","been","being","have","has",
  "had","do","does","did","will","would","could","should","may","might",
  "it","its","this","that","these","those","i","you","he","she","we","they",
  "what","which","who","how","when","where","not","no","as","if","so",
]);

interface IndexedChunk extends ContentChunk {
  termFreq: Map<string, number>;
  norm: number;
}

interface SessionIndex {
  chunks: IndexedChunk[];
  idf: Map<string, number>;
}

const sessionStore = new Map<string, SessionIndex>();

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

function computeTF(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const t of tokens) {
    tf.set(t, (tf.get(t) ?? 0) + 1);
  }
  const maxFreq = Math.max(...tf.values(), 1);
  for (const [term, count] of tf) {
    tf.set(term, count / maxFreq);
  }
  return tf;
}

function vectorNorm(tf: Map<string, number>, idf: Map<string, number>): number {
  let sum = 0;
  for (const [term, freq] of tf) {
    const w = freq * (idf.get(term) ?? 0);
    sum += w * w;
  }
  return Math.sqrt(sum);
}

function tfidfScore(
  queryTokens: string[],
  chunk: IndexedChunk,
  idf: Map<string, number>
): number {
  const queryTF = computeTF(queryTokens);
  let dot = 0;

  for (const [term, qFreq] of queryTF) {
    const idfVal = idf.get(term) ?? 0;
    const chunkFreq = chunk.termFreq.get(term) ?? 0;
    dot += qFreq * idfVal * chunkFreq * idfVal;
  }

  const queryNorm = vectorNorm(queryTF, idf);
  if (queryNorm === 0 || chunk.norm === 0) return 0;
  return dot / (queryNorm * chunk.norm);
}

export async function embedAndStore(
  sessionId: string,
  chunks: ContentChunk[]
): Promise<void> {
  const N = chunks.length;
  const docFreq = new Map<string, number>();

  const tokenizedChunks = chunks.map((chunk) => {
    const tokens = tokenize(chunk.text);
    const tf = computeTF(tokens);
    const seen = new Set<string>();
    for (const term of tf.keys()) {
      if (!seen.has(term)) {
        docFreq.set(term, (docFreq.get(term) ?? 0) + 1);
        seen.add(term);
      }
    }
    return { chunk, tf };
  });

  const idf = new Map<string, number>();
  for (const [term, df] of docFreq) {
    idf.set(term, Math.log((N + 1) / (df + 1)) + 1);
  }

  const indexed: IndexedChunk[] = tokenizedChunks.map(({ chunk, tf }) => ({
    ...chunk,
    termFreq: tf,
    norm: vectorNorm(tf, idf),
  }));

  sessionStore.set(sessionId, { chunks: indexed, idf });
}

export async function queryChunks(
  sessionId: string,
  query: string,
  topK = 10
): Promise<ContentChunk[]> {
  const index = sessionStore.get(sessionId);
  if (!index || index.chunks.length === 0) return [];

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return index.chunks.slice(0, topK);

  return index.chunks
    .map((chunk) => ({
      chunk,
      score: tfidfScore(queryTokens, chunk, index.idf),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((r) => r.chunk);
}

export function clearSession(sessionId: string): void {
  sessionStore.delete(sessionId);
}
