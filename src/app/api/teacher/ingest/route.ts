import { NextRequest, NextResponse } from "next/server";
import { extractText } from "unpdf";
import { chunkPages, RawPage } from "@/lib/rag";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";
    const docId = `doc-${Date.now()}`;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }

      const isText =
        file.type.startsWith("text/") ||
        /\.(txt|md)$/i.test(file.name);

      if (isText) {
        const text = await file.text();
        const pages: RawPage[] = [{ pageNumber: 1, text }];
        const chunks = chunkPages(pages, docId);
        return NextResponse.json({
          docId,
          title: file.name.replace(/\.(txt|md)$/i, ""),
          totalPages: 1,
          chunkCount: chunks.length,
          chunks,
        });
      }

      const buffer = new Uint8Array(await file.arrayBuffer());
      const { totalPages, text } = await extractText(buffer, { mergePages: false });
      const pageArray = Array.isArray(text) ? text : [String(text)];
      const pages: RawPage[] = pageArray.map((t, i) => ({
        pageNumber: i + 1,
        text: t,
      }));
      const chunks = chunkPages(pages, docId);

      return NextResponse.json({
        docId,
        title: file.name.replace(/\.pdf$/i, ""),
        totalPages,
        chunkCount: chunks.length,
        chunks,
      });
    }

    const body = (await req.json()) as {
      title?: string;
      pdfUrl?: string | null;
      fallbackText?: string;
      rawText?: string;
    };

    if (body.rawText) {
      const chunks = chunkPages([{ pageNumber: 1, text: body.rawText }], docId);
      return NextResponse.json({
        docId,
        title: body.title ?? "Study Notes",
        totalPages: 1,
        chunkCount: chunks.length,
        chunks,
      });
    }

    let pages: RawPage[] = [];
    let totalPages = 1;

    if (body.pdfUrl) {
      try {
        const res = await fetch(body.pdfUrl, { signal: AbortSignal.timeout(8000) });
        if (res.ok) {
          const buffer = new Uint8Array(await res.arrayBuffer());
          const extracted = await extractText(buffer, { mergePages: false });
          totalPages = extracted.totalPages;
          const pageArray = Array.isArray(extracted.text)
            ? extracted.text
            : [String(extracted.text)];
          pages = pageArray.map((t, i) => ({ pageNumber: i + 1, text: t }));
        }
      } catch {
        // Fallback to metadata text if remote PDF blocks server fetch
      }
    }

    if (pages.length === 0) {
      pages = [{ pageNumber: 1, text: body.fallbackText ?? body.title ?? "Book content" }];
    }

    const chunks = chunkPages(pages, docId);
    return NextResponse.json({
      docId,
      title: body.title ?? "Untitled Book",
      totalPages,
      chunkCount: chunks.length,
      chunks,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to ingest document";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
