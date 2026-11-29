"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Button, Chip } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import type { NormalizedBook } from "@/app/api/books/search/route";
import { Search, Download, GraduationCap, ExternalLink, BookOpen } from "lucide-react";

const QUICK_TOPICS = ["Python", "Algorithms", "Physics", "Calculus", "Philosophy", "Psychology"];

const CURATED_BOOKS: NormalizedBook[] = [
  {
    id: "curated-think-python",
    title: "Think Python: How to Think Like a Computer Scientist",
    author: "Allen B. Downey",
    cover: null,
    year: 2024,
    source: "Open Library",
    license: "CC BY-NC-SA (Open Textbook)",
    pdfUrl: "https://greenteapress.com/thinkpython2/thinkpython2.pdf",
    epubUrl: null,
    infoUrl: "https://greenteapress.com/wp/think-python-2e/",
  },
  {
    id: "curated-meditations",
    title: "Meditations",
    author: "Marcus Aurelius",
    cover: null,
    year: "Classic",
    source: "Project Gutenberg",
    license: "Public Domain",
    pdfUrl: null,
    epubUrl: "https://www.gutenberg.org/ebooks/2680.epub.images",
    infoUrl: "https://www.gutenberg.org/ebooks/2680",
  },
];

export default function LibraryPage() {
  const router = useRouter();
  const { equippedOutfit, addTeacherDoc, awardXp } = useNestStore();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [books, setBooks] = useState<NormalizedBook[]>(CURATED_BOOKS);
  const [searched, setSearched] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runSearch = async (term: string) => {
    if (!term.trim()) return;
    setQuery(term);
    setLoading(true);
    setSearched(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/books/search?q=${encodeURIComponent(term.trim())}`);
      if (!res.ok) throw new Error("Search failed");
      const data = (await res.json()) as { books?: NormalizedBook[] };
      setBooks(data.books ?? []);
    } catch {
      setErrorMsg("Could not reach external book APIs right now. Showing curated open books.");
      setBooks(CURATED_BOOKS);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToTeacher = async (book: NormalizedBook) => {
    setAddingId(book.id);
    try {
      const res = await fetch("/api/teacher/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: book.title,
          author: book.author,
          source: book.source,
          pdfUrl: book.pdfUrl,
          fallbackText: `${book.title} by ${book.author} (${book.source}, ${book.license}). Reference URL: ${book.infoUrl}`,
        }),
      });
      const data = (await res.json()) as {
        docId: string;
        totalPages: number;
        chunkCount: number;
        chunks: Array<{ id: string; pageNumber: number; chapter?: string; content: string }>;
      };

      addTeacherDoc({
        id: data.docId,
        title: book.title,
        author: book.author,
        source: book.source,
        totalPages: data.totalPages || 1,
        chunkCount: data.chunkCount || 1,
        selected: true,
        addedAt: new Date().toISOString(),
        chunks: data.chunks,
      });
      awardXp(10, `Added "${book.title}"`);
      router.push("/teacher");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Book Finder</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Search free, legal & open-access books across Open Library, Internet Archive,
          Project Gutenberg & Google Books.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch(query);
        }}
        className="flex gap-2"
      >
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by book title, topic, or author..."
            className="w-full rounded-full bg-[var(--card)] border border-[var(--card-border)] pl-11 pr-5 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {QUICK_TOPICS.map((topic) => (
          <Chip key={topic} active={query === topic} onClick={() => runSearch(topic)}>
            {topic}
          </Chip>
        ))}
      </div>

      {errorMsg && (
        <Card className="p-3 text-xs font-bold text-[var(--primary)] bg-[var(--primary-soft)]">
          {errorMsg}
        </Card>
      )}

      {loading && (
        <Card className="p-8 flex flex-col items-center gap-3 text-center">
          <Pando state="thinking" outfit={equippedOutfit} size={140} />
          <div className="font-display font-bold text-base">
            Pando is searching legal archives...
          </div>
        </Card>
      )}

      {!loading && searched && books.length === 0 && (
        <Card className="p-8 text-center text-sm text-[var(--text-muted)]">
          No open-access books matched &ldquo;{query}&rdquo;. Try another keyword!
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {books.map((book) => (
          <Card key={book.id} className="p-4 flex flex-col justify-between gap-4">
            <div className="flex gap-3.5">
              <div className="w-16 h-24 rounded-xl bg-[var(--bg-soft)] border border-[var(--card-border)] overflow-hidden shrink-0 flex items-center justify-center">
                {book.cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={book.cover} alt={book.title} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen className="w-6 h-6 text-[var(--text-muted)]" />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <span className="inline-block rounded-full bg-[var(--purple-soft)] text-[var(--purple)] px-2.5 py-0.5 text-[10px] font-bold">
                  {book.source}
                </span>
                <h2 className="font-display font-bold text-sm line-clamp-2">{book.title}</h2>
                <p className="text-xs text-[var(--text-muted)] truncate">{book.author}</p>
                <p className="text-[11px] font-semibold text-[var(--sage)]">{book.license}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {book.pdfUrl ? (
                <a
                  href={book.pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-3.5 py-1.5 text-xs font-bold hover:opacity-85"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </a>
              ) : (
                <a
                  href={book.infoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-3.5 py-1.5 text-xs font-bold hover:opacity-85"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> View
                </a>
              )}

              <Button
                variant="soft"
                onClick={() => handleAddToTeacher(book)}
                disabled={addingId === book.id}
                className="flex-1 text-xs py-1.5 px-3"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                {addingId === book.id ? "Adding..." : "Add to Teacher"}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4 bg-[var(--bg-soft)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
        <span>
          Searches Open Library, Internet Archive, Project Gutenberg, and Google Books in parallel.
          For textbooks not listed here, check{" "}
          <a href="https://openstax.org" target="_blank" rel="noreferrer" className="font-bold text-[var(--primary)] hover:underline">
            OpenStax
          </a>
          ,{" "}
          <a href="https://ocw.mit.edu" target="_blank" rel="noreferrer" className="font-bold text-[var(--primary)] hover:underline">
            MIT OCW
          </a>
          , or{" "}
          <a href="https://libretexts.org" target="_blank" rel="noreferrer" className="font-bold text-[var(--primary)] hover:underline">
            LibreTexts
          </a>
          , then drop the PDF into AI Teacher.
        </span>
      </Card>
    </div>
  );
}
