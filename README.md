# PrepMind — AI Meeting Intelligence

> **Outthink anyone in any room.**
> 
> Give PrepMind a person's name and their public content. It builds a strategic persona model — the objections they'll raise, the questions they'll ask, and how to frame your pitch — before you walk in.

---

## What it does

PrepMind is an AI-native meeting preparation tool. It:

1. **Ingests** public content about a person (LinkedIn, articles, interviews, any URL) + web-searches for recent content via Tavily
2. **Builds a persona model** by chunking, indexing, and extracting structured signals: communication style, core values, decision-making patterns, known positions, and triggers
3. **Generates meeting intelligence** specific to your context: likely objections (with suggested responses), questions they'll ask, strategic framing advice, and red flags
4. **Runs a simulation** where you can rehearse against an AI playing that person — maintaining persona consistency across the conversation

## Why this is AI-native

Remove the AI and this product doesn't get slower — it becomes **impossible**.

Modeling a specific person's likely objections from unstructured public content, mapped to your exact meeting context, requires semantic understanding and generative reasoning. A keyword-matching system or static tips sheet can't simulate *this person* in *this scenario*.

**The non-AI baseline** lives at `/baseline` — a form that takes a personality type and returns generic tips. It demonstrates exactly what's lost without AI.

## Architecture

```
Ingestion Layer
  Firecrawl (URL scraping) + Tavily (web search)
  → Content chunks with source attribution

TF-IDF Index
  Pure-JS cosine similarity over term-frequency vectors
  → Retrieves relevant chunks for persona extraction queries

Persona Engine (Claude 3.5 Sonnet via OpenRouter)
  → Structured persona signals: style, values, positions, triggers
  → Confidence scoring, data recency assessment

Intelligence Layer (Claude 3.5 Sonnet via OpenRouter)
  → Context-aware objections mapped to persona signals
  → Likely questions with intent analysis
  → Strategic framing, red flags, opening move

Simulation Engine (Claude 3.5 Sonnet via OpenRouter)
  → Stateful roleplay with persona consistency
  → Objection injection at natural conversational moments

Streaming Pipeline
  → NDJSON event stream for progressive UI updates
  → Phase-by-phase progress with source attribution
```

## Tech stack

- **Framework:** Next.js 16 (App Router)
- **LLM:** Claude 3.5 Sonnet via OpenRouter (`@ai-sdk/openai` with custom base URL)
- **Scraping:** Firecrawl (`@mendable/firecrawl-js`)
- **Search:** Tavily (`@tavily/core`)
- **Retrieval:** Custom TF-IDF cosine similarity (pure JS, no external API)
- **Streaming:** Native `ReadableStream` (analyze) + AI SDK `streamText` (simulate)
- **State:** Zustand with localStorage persistence
- **UI:** Tailwind CSS v4 + shadcn/ui, Graphite design system

## Run locally

### 1. Clone and install

```bash
git clone <repo>
cd prepmind
npm install
```

### 2. Set up environment variables

Create `.env.local` in the project root:

```
OPENROUTER_API_KEY=sk-or-v1-...
FIRECRAWL_API_KEY=fc-...
TAVILY_API_KEY=tvly-...
```

### 3. Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Use it

1. Enter the name of the person you're meeting
2. Paste their LinkedIn URL, personal site, articles, or any public content
3. Select meeting type and describe your context specifically
4. Click **Build Meeting Intelligence**
5. Review the persona model, objections, questions, and strategy
6. Click **Simulate** to rehearse against an AI playing them

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page + input form |
| `/prep/[sessionId]` | Results dashboard (persona, objections, questions, strategy) |
| `/simulate/[sessionId]` | Roleplay chat against AI playing the target person |
| `/baseline` | Non-AI comparison: generic tips by personality type |

## Deploy

```bash
npm run build
```

Deploy to Vercel — add the three environment variables in project settings.
