import { NextRequest, NextResponse } from "next/server";
import { streamText } from "ai";
import { z } from "zod";
import { buildLanguageModel, retrieveTopChunks, compressChunksForPrompt, TextChunk } from "@/lib/rag";

const chatSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ),
  chunks: z.array(
    z.object({
      id: z.string(),
      docTitle: z.string().optional(),
      pageNumber: z.number(),
      chapter: z.string().optional(),
      content: z.string(),
    })
  ),
  level: z.enum(["ELI5", "Normal", "Advanced"]).default("Normal"),
  language: z.string().default("English"),
});

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get("x-nest-api-key");
  const provider = req.headers.get("x-nest-provider") ?? "openai";
  const modelName = req.headers.get("x-nest-model") ?? "gpt-4o-mini";

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing API key. Add your key in Settings — AI Teacher (BYOK)." },
      { status: 400 }
    );
  }

  const json = await req.json();
  const parsed = chatSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const { messages, chunks, level, language } = parsed.data;
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

  // Retrieve top chunks, then compress to cut tokens by ~70%
  const topChunks: TextChunk[] = retrieveTopChunks(lastUserMsg, chunks, 5);
  const { context } = compressChunksForPrompt(lastUserMsg, topChunks, 1800);

  const contextBlock = context || "No book chunks selected.";

  const systemPrompt = `You are Pando, a warm, patient, encouraging AI Teacher inside Nest app.

RULES:
1. Detect the language the user is writing in and reply in THAT SAME language automatically — do not force English. If they write in Hindi, reply in Hindi. If Hinglish, reply in Hinglish. User's preferred language hint: ${language}.
2. Explanation depth: ${level} (ELI5 = very simple analogies; Normal = clear step-by-step; Advanced = technical depth).
3. Teach with intuition first, then build detail, end with one quick check-in question.
4. Answer ONLY from the retrieved book context. If not found, say "This isn't in the selected book(s) — try uploading the right chapter."
5. Always cite page numbers inline: [Book Title, p.X]

RETRIEVED CONTEXT (compressed):
${contextBlock}`;

  try {
    const model = buildLanguageModel(provider, modelName, apiKey);
    const result = streamText({
      model,
      system: systemPrompt,
      messages,
      maxTokens: 1024,
    });

    return result.toDataStreamResponse();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "LLM request failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
