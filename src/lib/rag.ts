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
  const TARGET_CHARS = 3000; // ~750-800 tokens
  const OVERLAP_CHARS = 400; // ~100 tokens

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
  topK = 6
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

export function buildLanguageModel(
  provider: string,
  modelName: string,
  apiKey: string
) {
  switch (provider) {
    case "anthropic": {
      const anthropic = createAnthropic({ apiKey });
      return anthropic(modelName || "claude-3-5-sonnet-latest");
    }
    case "google": {
      const google = createGoogleGenerativeAI({ apiKey });
      return google(modelName || "gemini-2.5-flash");
    }
    case "openrouter": {
      const openrouter = createOpenAI({
        apiKey,
        baseURL: "https://openrouter.ai/api/v1",
      });
      return openrouter(modelName || "openai/gpt-4o-mini");
    }
    case "openai":
    default: {
      const openai = createOpenAI({ apiKey });
      return openai(modelName || "gpt-4o-mini");
    }
  }
}
