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
    return Array.from(
      new Set(
        [requestedModel, "gemini-2.0-flash", "gemini-1.5-flash", "gemini-2.5-flash"].filter(Boolean)
      )
    );
  }
  if (provider === "groq") {
    return Array.from(
      new Set([requestedModel, "llama-3.3-70b-versatile", "llama-3.1-8b-instant"].filter(Boolean))
    );
  }
  if (provider === "openrouter") {
    return Array.from(
      new Set(
        [
          requestedModel,
          "meta-llama/llama-3.3-70b-instruct:free",
          "google/gemini-2.0-flash-exp:free",
        ].filter(Boolean)
      )
    );
  }
  return [requestedModel || "gpt-4o-mini"];
}

// Direct Gemini REST streaming via SSE — most reliable for Gemini keys
async function* streamGeminiDirectRest(
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>
): AsyncGenerator<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { maxOutputTokens: 1500, temperature: 0.7 },
    }),
  });

  if (!res.ok || !res.body) {
    const errData = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
    throw new Error(errData.error?.message ?? `Gemini REST error (${res.status})`);
  }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });

    const lines = buf.split("\n");
    buf = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const raw = line.slice(5).trim();
      if (raw === "[DONE]") return;
      try {
        const chunk = JSON.parse(raw) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          error?: { message?: string };
        };
        if (chunk.error?.message) throw new Error(chunk.error.message);
        const text = chunk.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
        if (text) yield text;
      } catch (e) {
        if (e instanceof SyntaxError) continue; // partial JSON, skip
        throw e;
      }
    }
  }
}

// Non-streaming Gemini REST fallback for when streaming fails
async function callGeminiDirectRest(
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: { maxOutputTokens: 1500 },
    }),
  });

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    error?: { message?: string };
  };

  if (!res.ok) {
    throw new Error(data.error?.message ?? `Gemini API error (${res.status})`);
  }

  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  if (!text.trim()) throw new Error("Gemini returned an empty response.");
  return text;
}

export async function POST(req: NextRequest) {
  const apiKey = req.headers.get("x-nest-api-key")?.trim();
  const provider = req.headers.get("x-nest-provider") ?? "openai";
  const modelName = req.headers.get("x-nest-model") ?? "gpt-4o-mini";
  const customBaseUrl = req.headers.get("x-nest-base-url") ?? undefined;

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
1. Detect the language the user is writing in and reply in THAT SAME language automatically (English, Hindi, Hinglish, Urdu, etc.). Hint: ${language}.
2. Explanation depth: ${level} (ELI5 = very simple analogies; Normal = clear step-by-step; Advanced = technical depth).
3. Teach with intuition first, then build detail, and end with one quick check-in question.
4. Prioritize the retrieved book/notes context below and cite page numbers inline as [Book Title, p.X]. If the user asks a general follow-up not covered in the notes, briefly mention that and still help them learn it.

RETRIEVED CONTEXT:
${contextBlock}`
    : `You are Pando, a warm, patient, encouraging AI Teacher inside Nest app.
RULES:
1. Detect the language the user is writing in and reply in THAT SAME language automatically (English, Hindi, Hinglish, Urdu, etc.). Hint: ${language}.
2. Explanation depth: ${level} (ELI5 = very simple analogies; Normal = clear step-by-step; Advanced = technical depth).
3. Teach clearly with intuition, a concrete example, and end with one quick check-in question.`;

  const candidates = customBaseUrl ? [modelName || "gpt-4o-mini"] : getModelFallbacks(provider, modelName);
  let lastError = "Failed to get response from AI provider.";

  // For Google provider: use direct REST streaming first (most reliable)
  if (provider === "google" && !customBaseUrl) {
    for (const candidateModel of candidates) {
      try {
        const gen = streamGeminiDirectRest(apiKey, candidateModel, systemPrompt, cleanMessages);
        const encoder = new TextEncoder();

        const stream = new ReadableStream({
          async start(controller) {
            let hadContent = false;
            try {
              for await (const chunk of gen) {
                if (chunk) {
                  hadContent = true;
                  controller.enqueue(encoder.encode(chunk));
                }
              }
              if (!hadContent) {
                controller.enqueue(encoder.encode("I'm having trouble generating a response right now. Please try again."));
              }
              controller.close();
            } catch (err) {
              const msg = err instanceof Error ? err.message : "Stream error";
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
        // Try next model in fallback chain
      }
    }

    // If streaming failed for all models, try non-streaming REST
    for (const candidateModel of candidates) {
      try {
        const text = await callGeminiDirectRest(apiKey, candidateModel, systemPrompt, cleanMessages);
        return new Response(text, {
          status: 200,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
      }
    }

    return NextResponse.json({ error: lastError }, { status: 500 });
  }

  // For all other providers: use AI SDK streamText
  for (const candidateModel of candidates) {
    try {
      const model = buildLanguageModel(provider, candidateModel, apiKey, customBaseUrl);
      const result = streamText({
        model,
        system: systemPrompt,
        messages: cleanMessages,
        maxTokens: 1500,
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
