"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { Card, Button, Chip, Modal } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import {
  loadEncryptedKeyConfig,
  saveEncryptedKeyConfig,
  detectProviderFromKey,
  PROVIDER_DEFAULTS,
  LLMProvider,
  SavedKeyConfig,
} from "@/lib/cryptoKeys";
import { retrieveTopChunks } from "@/lib/rag";
import {
  Upload,
  Send,
  BookOpen,
  Trash2,
  KeyRound,
  Sparkles,
  CheckSquare,
  Square,
  FileText,
  Zap,
  Check,
  Cpu,
  Languages,
} from "lucide-react";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SAMPLE_DSA_TEXT = `Chapter 1: Binary Search & Time Complexity.
Binary search works on sorted arrays by repeatedly dividing the search interval in half. At each step, compare the target with the middle element: if equal, return the index; if smaller, search the left half; if larger, search the right half. Time complexity is O(log n) and space complexity is O(1) iteratively.
Chapter 2: Dynamic Programming (DP).
Dynamic Programming solves complex problems by breaking them into overlapping subproblems and storing results (memoization or tabulation) so each subproblem is solved only once. Classic examples include Fibonacci, 0/1 Knapsack, and Longest Common Subsequence.`;

const PROVIDER_LABELS: Record<string, string> = Object.fromEntries(
  Object.entries(PROVIDER_DEFAULTS).map(([k, v]) => [k, v.label])
);

export default function TeacherPage() {
  const {
    teacherDocs,
    addTeacherDoc,
    toggleTeacherDoc,
    removeTeacherDoc,
    language,
    equippedOutfit,
    awardXp,
  } = useNestStore();

  const [keyConfig, setKeyConfig] = useState<SavedKeyConfig | null>(null);
  const [keyModal, setKeyModal] = useState(false);
  const [rawKeyInput, setRawKeyInput] = useState("");
  const [overrideProvider, setOverrideProvider] = useState<"auto" | LLMProvider>("auto");
  const [customModel, setCustomModel] = useState("");
  const [customBaseUrl, setCustomBaseUrl] = useState("");
  const [level, setLevel] = useState<"ELI5" | "Normal" | "Advanced">("Normal");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm Pando, your AI Teacher. Upload a **PDF / TXT / MD** file, paste notes, or click **Sample DSA** on the left. Ask me in **any language** (English, Hindi, Hinglish, etc.)!",
    },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pasteModal, setPasteModal] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [citationModal, setCitationModal] = useState<{
    title: string;
    page: number;
    content: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadEncryptedKeyConfig().then((cfg) => {
      setKeyConfig(cfg);
      if (cfg?.apiKey) {
        setRawKeyInput(cfg.apiKey);
        if (cfg.baseUrl) setCustomBaseUrl(cfg.baseUrl);
        if (cfg.model) setCustomModel(cfg.model);
      }
    });
  }, []);

  const detectedPreview =
    rawKeyInput.trim().length > 6 ? detectProviderFromKey(rawKeyInput) : null;

  const handleQuickSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawKeyInput.trim()) return;
    const auto = detectProviderFromKey(rawKeyInput);
    const finalProvider = overrideProvider === "auto" ? auto.provider : overrideProvider;
    const def = PROVIDER_DEFAULTS[finalProvider];
    const cfg: SavedKeyConfig = {
      provider: finalProvider,
      model: customModel.trim() || (overrideProvider === "auto" ? auto.model : def.model),
      apiKey: rawKeyInput.trim(),
      baseUrl: customBaseUrl.trim() || def.baseUrl,
    };
    await saveEncryptedKeyConfig(cfg);
    setKeyConfig(cfg);
    setKeyModal(false);
  };

  const selectedDocs = teacherDocs.filter((d) => d.selected);
  const allSelectedChunks = selectedDocs.flatMap((d) =>
    (d.chunks ?? []).map((c) => ({ ...c, docTitle: d.title }))
  );

  const loadSampleNotes = async () => {
    const res = await fetch("/api/teacher/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "DSA Quick Notes", rawText: SAMPLE_DSA_TEXT }),
    });
    const data = await res.json();
    addTeacherDoc({
      id: data.docId,
      title: data.title,
      source: "Sample Pack",
      totalPages: data.totalPages,
      chunkCount: data.chunkCount,
      selected: true,
      addedAt: new Date().toISOString(),
      chunks: data.chunks,
    });
  };

  const handlePasteNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    const res = await fetch("/api/teacher/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: noteTitle.trim() || "My Study Notes",
        rawText: noteBody.trim(),
      }),
    });
    const data = await res.json();
    addTeacherDoc({
      id: data.docId,
      title: data.title,
      source: "Pasted Notes",
      totalPages: 1,
      chunkCount: data.chunkCount,
      selected: true,
      addedAt: new Date().toISOString(),
      chunks: data.chunks,
    });
    setNoteTitle("");
    setNoteBody("");
    setPasteModal(false);
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    for (const file of Array.from(files)) {
      setUploadStatus(`Extracting ${file.name}...`);
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/teacher/ingest", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Upload failed");
        continue;
      }
      addTeacherDoc({
        id: data.docId,
        title: data.title,
        source: "Uploaded File",
        totalPages: data.totalPages,
        chunkCount: data.chunkCount,
        selected: true,
        addedAt: new Date().toISOString(),
        chunks: data.chunks,
      });
    }
    setUploadStatus(null);
  };

  const sendMessage = async (promptText: string) => {
    if (!promptText.trim() || streaming) return;
    setErrorMsg(null);

    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: "user", content: promptText.trim() };
    const nextMessages = [...messages, userMsg];
    const assistantId = `a-${Date.now()}`;
    setInput("");

    // Direct RAG Search Fallback if user hasn't configured an API Key yet
    if (!keyConfig?.apiKey) {
      if (allSelectedChunks.length === 0) {
        setErrorMsg("Click 'Add API Key' above to chat with Pando, or upload/select notes for offline search.");
        return;
      }
      const hits = retrieveTopChunks(promptText, allSelectedChunks, 3);
      const reply =
        hits.length > 0
          ? `*(No API key set — showing direct RAG matches from your notes. Click **Add API Key** above for full AI explanations & quizzes in any language!)*\n\n` +
            hits
              .map(
                (h) =>
                  `**[${h.docTitle ?? "Book"}, p.${h.pageNumber}]**\n> ${h.content.slice(0, 320)}...`
              )
              .join("\n\n")
          : "No matching passages found in your selected books.";
      setMessages([...nextMessages, { id: assistantId, role: "assistant", content: reply }]);
      return;
    }

    // Auto-detect provider from key on send in case key was pasted directly
    const auto = detectProviderFromKey(keyConfig.apiKey);

    setMessages([...nextMessages, { id: assistantId, role: "assistant", content: "" }]);
    setStreaming(true);

    try {
      const res = await fetch("/api/teacher/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-nest-provider": keyConfig.provider || auto.provider,
          "x-nest-model": keyConfig.model || auto.model,
          "x-nest-api-key": keyConfig.apiKey,
          ...(keyConfig.baseUrl ? { "x-nest-base-url": keyConfig.baseUrl } : {}),
        },
        body: JSON.stringify({
          messages: nextMessages
            .filter((m) => m.id !== "welcome" && m.content.trim().length > 0)
            .map((m) => ({ role: m.role, content: m.content })),
          chunks: allSelectedChunks,
          level,
          language,
        }),
      });

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        setErrorMsg(err.error ?? "Request failed");
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        setStreaming(false);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: acc } : m))
        );
      }

      if (!acc.trim()) {
        setErrorMsg("No response received. Please check your API key or quota.");
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
      } else {
        awardXp(5);
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Streaming error");
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
    } finally {
      setStreaming(false);
    }
  };

  const openCitation = (text: string) => {
    const match = text.match(/\[([^,\]]+),\s*p\.(\d+)\]/i);
    if (!match) return;
    const [, bookTitle, pageStr] = match;
    const pageNum = Number(pageStr);
    const found =
      allSelectedChunks.find(
        (c) =>
          c.pageNumber === pageNum &&
          c.docTitle?.toLowerCase().includes(bookTitle.trim().toLowerCase())
      ) ?? allSelectedChunks.find((c) => c.pageNumber === pageNum);

    setCitationModal({
      title: found?.docTitle ?? bookTitle,
      page: pageNum,
      content: found?.content ?? "Chunk preview unavailable for this page.",
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">AI Teacher</h1>
          <p className="text-sm text-[var(--text-muted)] flex items-center gap-1.5">
            <Languages className="w-3.5 h-3.5 text-[var(--purple)]" />
            Compressed RAG (~70% fewer tokens) • Replies in any language you write
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["ELI5", "Normal", "Advanced"] as const).map((lvl) => (
            <Chip key={lvl} active={level === lvl} onClick={() => setLevel(lvl)}>
              {lvl}
            </Chip>
          ))}
          <button
            type="button"
            onClick={() => setKeyModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] px-3.5 py-1.5 text-xs font-bold cursor-pointer hover:opacity-90"
          >
            <KeyRound className="w-3.5 h-3.5" />
            {keyConfig?.apiKey ? (
              <span className="inline-flex items-center gap-1">
                {PROVIDER_LABELS[keyConfig.provider] ?? keyConfig.provider}
                <Check className="w-3 h-3" />
              </span>
            ) : (
              "Add API Key"
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-4 flex flex-col gap-3.5 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[var(--sage)]" /> Study Library
            </h2>
            <Link href="/library" className="text-xs font-bold text-[var(--primary)] hover:underline">
              + Book Finder
            </Link>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileUpload(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[var(--card-border)] rounded-2xl p-4 text-center cursor-pointer hover:border-[var(--primary)]/50 bg-[var(--bg-soft)] transition"
          >
            <Upload className="w-5 h-5 mx-auto text-[var(--primary)] mb-1" />
            <div className="text-xs font-bold">Drop PDF, TXT, or MD here</div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              {uploadStatus ?? "Click to browse files"}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
              multiple
              hidden
              onChange={(e) => handleFileUpload(e.target.files)}
            />
          </div>

          <div className="flex gap-2">
            <Button variant="soft" onClick={() => setPasteModal(true)} className="flex-1 text-xs py-1.5 px-2">
              <FileText className="w-3.5 h-3.5" /> Paste Notes
            </Button>
            <Button variant="soft" onClick={loadSampleNotes} className="flex-1 text-xs py-1.5 px-2">
              <Zap className="w-3.5 h-3.5 text-[var(--gold)]" /> Sample DSA
            </Button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {teacherDocs.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--bg-soft)] p-2.5 text-xs"
              >
                <button
                  type="button"
                  onClick={() => toggleTeacherDoc(doc.id)}
                  className="flex items-center gap-2 text-left min-w-0 flex-1 cursor-pointer"
                >
                  {doc.selected ? (
                    <CheckSquare className="w-4 h-4 text-[var(--sage)] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-bold truncate">{doc.title}</div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      {doc.totalPages}p • {doc.chunkCount} chunks
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  aria-label="Remove book"
                  onClick={() => removeTeacherDoc(doc.id)}
                  className="p-1 text-[var(--text-muted)] hover:text-[var(--primary)] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[var(--card-border)] flex items-center gap-3">
            <Pando state={streaming ? "thinking" : "studying"} outfit={equippedOutfit} size={74} />
            <div className="text-xs text-[var(--text-muted)]">
              {streaming ? "Pando is reading your book..." : "Ready to teach!"}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-8 flex flex-col h-[70vh] min-h-[480px] p-5">
          <div className="flex flex-wrap gap-1.5 pb-3 border-b border-[var(--card-border)]">
            {[
              "Summarize the main chapter",
              "Generate a 3-question MCQ quiz",
              "Create 4 study flashcards",
              "Explain this like I'm 10",
            ].map((tool) => (
              <Chip key={tool} onClick={() => sendMessage(tool)}>
                <Sparkles className="w-3 h-3 text-[var(--purple)]" /> {tool}
              </Chip>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--bg-soft)] border border-[var(--card-border)]"
                  }`}
                >
                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                    {m.content}
                  </ReactMarkdown>
                  {m.role === "assistant" && /\[\s*[^,\]]+,\s*p\.\d+\s*\]/i.test(m.content) && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {Array.from(
                        new Set(m.content.match(/\[[^,\]]+,\s*p\.\d+\]/gi) ?? [])
                      ).map((cit) => (
                        <button
                          key={cit}
                          type="button"
                          onClick={() => openCitation(cit)}
                          className="inline-flex items-center gap-1 rounded-full bg-[var(--purple-soft)] text-[var(--purple)] px-2.5 py-0.5 text-[11px] font-bold hover:opacity-85 cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3" /> {cit}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {errorMsg && (
            <div className="mb-2 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] px-3 py-2 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-2 pt-2 border-t border-[var(--card-border)]"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Pando in any language about your book or notes..."
              className="flex-1 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
            />
            <Button type="submit" disabled={streaming}>
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </Card>
      </div>

      <Modal open={keyModal} onClose={() => setKeyModal(false)} title="Use Any AI API Key (Free or Paid)">
        <form onSubmit={handleQuickSaveKey} className="space-y-3">
          <p className="text-xs text-[var(--text-muted)]">
            Paste any API key — Gemini (`AIza...`), Groq (`gsk_...`), OpenRouter (`sk-or-...`),
            HuggingFace (`hf_...`), Cerebras (`csk-...`), OpenAI (`sk-...`), Anthropic (`sk-ant-...`),
            or pick any custom provider below. Stored encrypted on-device.
          </p>
          <input
            type="password"
            value={rawKeyInput}
            onChange={(e) => setRawKeyInput(e.target.value)}
            placeholder="Paste API key here..."
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--purple)]"
            required
          />
          {overrideProvider === "auto" && detectedPreview && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--sage)]">
              <Cpu className="w-3.5 h-3.5" />
              Auto-detected: {PROVIDER_LABELS[detectedPreview.provider]} ({detectedPreview.model})
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                Provider (optional)
              </label>
              <select
                value={overrideProvider}
                onChange={(e) => {
                  const val = e.target.value as "auto" | LLMProvider;
                  setOverrideProvider(val);
                  if (val !== "auto") {
                    setCustomModel(PROVIDER_DEFAULTS[val].model);
                    setCustomBaseUrl(PROVIDER_DEFAULTS[val].baseUrl ?? "");
                  } else {
                    setCustomModel("");
                    setCustomBaseUrl("");
                  }
                }}
                className="w-full rounded-xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-3 py-2 text-xs outline-none"
              >
                <option value="auto">Auto-Detect from Key</option>
                {(Object.keys(PROVIDER_DEFAULTS) as LLMProvider[]).map((p) => (
                  <option key={p} value={p}>
                    {PROVIDER_DEFAULTS[p].label}
                    {PROVIDER_DEFAULTS[p].freeNote ? ` (${PROVIDER_DEFAULTS[p].freeNote})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                Model (optional)
              </label>
              <input
                value={customModel}
                onChange={(e) => setCustomModel(e.target.value)}
                placeholder="Auto"
                className="w-full rounded-xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-3 py-2 text-xs outline-none"
              />
            </div>
          </div>

          {overrideProvider === "custom" && (
            <div>
              <label className="block text-[11px] font-bold text-[var(--text-muted)] mb-1">
                OpenAI-Compatible Base URL
              </label>
              <input
                value={customBaseUrl}
                onChange={(e) => setCustomBaseUrl(e.target.value)}
                placeholder="https://api.example.com/v1"
                className="w-full rounded-xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-3 py-2 text-xs outline-none"
              />
            </div>
          )}

          <Button type="submit" className="w-full">
            Save & Use Key
          </Button>
        </form>
      </Modal>

      <Modal open={pasteModal} onClose={() => setPasteModal(false)} title="Paste Study Notes">
        <form onSubmit={handlePasteNotes} className="space-y-3">
          <input
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            placeholder="Title (e.g. DBMS Normalization)"
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none"
          />
          <textarea
            rows={6}
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            placeholder="Paste lecture notes, textbook paragraphs, or syllabus..."
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] p-3 text-sm outline-none"
            required
          />
          <Button type="submit" className="w-full">Add to Teacher</Button>
        </form>
      </Modal>

      <Modal
        open={Boolean(citationModal)}
        onClose={() => setCitationModal(null)}
        title={`${citationModal?.title ?? "Book"} — Page ${citationModal?.page ?? 1}`}
      >
        <div className="rounded-2xl bg-[var(--bg-soft)] p-4 text-sm leading-relaxed max-h-80 overflow-y-auto border-l-4 border-[var(--purple)]">
          {citationModal?.content}
        </div>
      </Modal>
    </div>
  );
}
