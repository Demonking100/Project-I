import { NextRequest, NextResponse } from "next/server";
import { streamText } from "ai";
import { z } from "zod";
import { buildLanguageModel, retrieveTopChunks, TextChunk } from "@/lib/rag";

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
  language: z.enum(["English", "Hindi", "Hinglish"]).default("English"),
});

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get("x-nest-api-key");
  const provider = req.headers.get("x-nest-provider") ?? "openai";
  const modelName = req.headers.get("x-nest-model") ?? "gpt-4o-mini";

  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing API key. Add your key in Settings → AI Teacher (BYOK)." },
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

  const topChunks: TextChunk[] = retrieveTopChunks(lastUserMsg, chunks, 6);

  const contextBlock =
    topChunks.length > 0
      ? topChunks
          .map(
            (c) =>
              `[${c.docTitle ?? "Book"}, p.${c.pageNumber}]${
                c.chapter ? ` (${c.chapter})` : ""
              }\n${c.content}`
          )
          .join("\n\n---\n\n")
      : "No book chunks selected.";

  const systemPrompt = `You are Pando, a warm, patient, encouraging AI Teacher inside Nest.
Rules:
1. Teach like a great teacher: start with simple intuition, then build detail step-by-step using analogies and concrete examples, and end with one quick check-in question for the student.
2. Explanation level: ${level}.
3. Reply language: ${language}.
4. Answer ONLY from the retrieved book context below. If the answer is not in the context, clearly say "This isn't in the selected book(s)."
5. Always cite page numbers inline using the exact format [Book Title, p.X] so the student can click to inspect the page.

RETRIEVED CONTEXT:
${contextBlock}`;

  try {
    const model = buildLanguageModel(provider, modelName, apiKey);
    const result = streamText({
      model,
      system: systemPrompt,
      messages,
    });

    return result.toDataStreamResponse();
  } catch (err) {
    const msg = err instanceof Error ? err.message : "LLM request failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
