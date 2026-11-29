import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

export interface RawPage {
  pageNumber: number;
  text: string;
}

export interface TextChunk {
  id: string;
  docTitle?: string;
  pageNumber: number;
  chapter?: string;
  content: string;
}

export function chunkPages(pages: RawPage[], docId: string): TextChunk[] {
  const chunks: TextChunk[] = [];
  const TARGET_CHARS = 2400; // ~600 tokens for leaner retrieval
  const OVERLAP_CHARS = 300;

  for (const page of pages) {
    const clean = page.text.replace(/\s+/g, " ").trim();
    if (!clean) continue;

    const headingMatch = clean.match(/^(Chapter\s+\d+[^.]{0,60}|[A-Z][A-Z\s]{4,40})/);
    const chapter = headingMatch ? headingMatch[1].trim() : undefined;

    if (clean.length <= TARGET_CHARS) {
      chunks.push({
        id: `${docId}-p${page.pageNumber}-0`,
        pageNumber: page.pageNumber,
        chapter,
        content: clean,
      });
      continue;
    }

    let start = 0;
    let idx = 0;
    while (start < clean.length) {
      const end = Math.min(clean.length, start + TARGET_CHARS);
      chunks.push({
        id: `${docId}-p${page.pageNumber}-${idx}`,
        pageNumber: page.pageNumber,
        chapter,
        content: clean.slice(start, end),
      });
      if (end === clean.length) break;
      start = end - OVERLAP_CHARS;
      idx += 1;
    }
  }
  return chunks;
}

export function retrieveTopChunks(
  query: string,
  candidates: TextChunk[],
  topK = 4
): TextChunk[] {
  const terms = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);

  if (terms.length === 0) return candidates.slice(0, topK);

  const scored = candidates.map((chunk) => {
    const lower = chunk.content.toLowerCase();
    let score = 0;
    for (const term of terms) {
      const matches = lower.split(term).length - 1;
      if (matches > 0) {
        score += 1 + Math.log1p(matches);
      }
    }
    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).map((s) => s.chunk);
}

/**
 * Compresses retrieved chunks to the most relevant sentences to cut token usage by ~70%.
 */
export function compressChunksForPrompt(
  query: string,
  chunks: TextChunk[],
  maxChars = 1800
): { context: string; approxTokens: number } {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  const parts: string[] = [];
  let used = 0;

  for (const c of chunks) {
    const sentences = c.content.split(/(?<=[.!?])\s+/);
    const ranked = sentences
      .map((s) => {
        const l = s.toLowerCase();
        const hits = terms.reduce((acc, t) => acc + (l.includes(t) ? 1 : 0), 0);
        return { s, hits };
      })
      .sort((a, b) => b.hits - a.hits);

    const snippet = ranked
      .slice(0, 4)
      .map((r) => r.s)
      .join(" ")
      .slice(0, 520);

    const block = `[${c.docTitle ?? "Book"}, p.${c.pageNumber}] ${snippet}`;
    if (used + block.length > maxChars && parts.length > 0) break;
    parts.push(block);
    used += block.length;
  }

  const context = parts.join("\n---\n");
  return { context, approxTokens: Math.ceil(context.length / 4) };
}

export function buildLanguageModel(
  provider: string,
  modelName: string,
  apiKey: string,
  customBaseUrl?: string
) {
  const BASE_URLS: Record<string, string> = {
    openrouter: "https://openrouter.ai/api/v1",
    groq: "https://api.groq.com/openai/v1",
    huggingface: "https://router.huggingface.co/v1",
    cerebras: "https://api.cerebras.ai/v1",
    together: "https://api.together.xyz/v1",
    mistral: "https://api.mistral.ai/v1",
    deepseek: "https://api.deepseek.com/v1",
  };

  if (customBaseUrl?.trim()) {
    const custom = createOpenAI({
      apiKey,
      baseURL: customBaseUrl.trim(),
    });
    return custom(modelName || "gpt-4o-mini");
  }

  switch (provider) {
    case "anthropic": {
      const anthropic = createAnthropic({ apiKey });
      return anthropic(modelName || "claude-3-5-haiku-latest");
    }
    case "google": {
      const google = createGoogleGenerativeAI({ apiKey });
      return google(modelName || "gemini-2.0-flash");
    }
    case "openrouter":
    case "groq":
    case "huggingface":
    case "cerebras":
    case "together":
    case "mistral":
    case "deepseek": {
      const client = createOpenAI({
        apiKey,
        baseURL: BASE_URLS[provider],
      });
      return client(modelName || "gpt-4o-mini");
    }
    case "openai":
    default: {
      const openai = createOpenAI({ apiKey });
      return openai(modelName || "gpt-4o-mini");
    }
  }
}
