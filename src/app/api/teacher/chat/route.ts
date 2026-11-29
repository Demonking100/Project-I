import { NextRequest, NextResponse } from "next/server";
import { streamText } from "ai";
import { z } from "zod";
import {
  buildLanguageModel,
  retrieveTopChunks,
  compressChunksForPrompt,
  TextChunk,
} from "@/lib/rag";

const chatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ),
  chunks: z
    .array(
      z.object({
        id: z.string(),
        docTitle: z.string().optional(),
        pageNumber: z.number(),
        chapter: z.string().optional(),
        content: z.string(),
      })
    )
    .default([]),
  level: z.enum(["ELI5", "Normal", "Advanced"]).default("Normal"),
  language: z.string().default("English"),
});

function getModelFallbacks(provider: string, requestedModel: string): string[] {
  if (provider === "google") {
    const candidates = [
      requestedModel,
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-1.5-flash",
    ].filter(Boolean);
    return Array.from(new Set(candidates));
  }
  return [requestedModel || "gpt-4o-mini"];
}

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get("x-nest-api-key")?.trim();
  const provider = req.headers.get("x-nest-provider") ?? "openai";
  const modelName = req.headers.get("x-nest-model") ?? "gpt-4o-mini";

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing API key. Click 'Add API Key' to paste your key." },
      { status: 400 }
    );
  }

  const json = await req.json();
  const parsed = chatSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const { messages, chunks, level, language } = parsed.data;
  const cleanMessages = messages.filter((m) => m.content.trim().length > 0);
  if (cleanMessages.length === 0) {
    return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
  }

  const lastUserMsg =
    [...cleanMessages].reverse().find((m) => m.role === "user")?.content ?? "";

  let contextBlock = "";
  if (chunks.length > 0) {
    const topChunks: TextChunk[] = retrieveTopChunks(lastUserMsg, chunks, 5);
    const { context } = compressChunksForPrompt(lastUserMsg, topChunks, 1800);
    contextBlock = context;
  }

  const systemPrompt = contextBlock
    ? `You are Pando, a warm, patient, encouraging AI Teacher inside Nest app.

RULES:
1. Detect the language the user is writing in and reply in THAT SAME language automatically (English, Hindi, Hinglish, etc.). Hint: ${language}.
2. Explanation depth: ${level} (ELI5 = very simple analogies; Normal = clear step-by-step; Advanced = technical depth).
3. Teach with intuition first, then build detail, and end with one quick check-in question.
4. Prioritize the retrieved book/notes context below and cite page numbers inline as [Book Title, p.X]. If the user asks a general follow-up not covered in the notes, briefly mention that and still help them learn it.

RETRIEVED CONTEXT:
${contextBlock}`
    : `You are Pando, a warm, patient, encouraging AI Teacher inside Nest app.
RULES:
1. Detect the language the user is writing in and reply in THAT SAME language automatically (English, Hindi, Hinglish, etc.). Hint: ${language}.
2. Explanation depth: ${level} (ELI5 = very simple analogies; Normal = clear step-by-step; Advanced = technical depth).
3. Teach clearly with intuition, a concrete example, and end with one quick check-in question.`;

  const candidates = getModelFallbacks(provider, modelName);
  let lastError = "Failed to get response from AI provider.";

  for (const candidateModel of candidates) {
    try {
      const model = buildLanguageModel(provider, candidateModel, apiKey);
      const result = streamText({
        model,
        system: systemPrompt,
        messages: cleanMessages,
        maxTokens: 1024,
      });

      const iterator = result.textStream[Symbol.asyncIterator]();
      const first = await iterator.next();

      if (first.done) {
        lastError = `Model ${candidateModel} returned an empty response.`;
        continue;
      }

      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            controller.enqueue(encoder.encode(first.value));
            while (true) {
              const next = await iterator.next();
              if (next.done) break;
              controller.enqueue(encoder.encode(next.value));
            }
            controller.close();
          } catch (streamErr) {
            const msg =
              streamErr instanceof Error ? streamErr.message : "Stream interrupted";
            controller.enqueue(encoder.encode(`\n\n[Error: ${msg}]`));
            controller.close();
          }
        },
      });

      return new Response(stream, {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  return NextResponse.json({ error: lastError }, { status: 500 });
}
