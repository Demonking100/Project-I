import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const querySchema = z.object({
  q: z.string().trim().min(1).max(150),
});

export interface NormalizedBook {
  id: string;
  title: string;
  author: string;
  cover: string | null;
  year: string | number | null;
  source: "Open Library" | "Internet Archive" | "Project Gutenberg" | "Google Books";
  license: string;
  pdfUrl: string | null;
  epubUrl: string | null;
  infoUrl: string;
}

const TIMEOUT = 6500;

async function searchOpenLibrary(q: string): Promise<NormalizedBook[]> {
  const res = await fetch(
    `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=6`,
    { signal: AbortSignal.timeout(TIMEOUT) }
  );
  if (!res.ok) return [];
  const data = (await res.json()) as {
    docs?: Array<{
      key: string;
      title: string;
      author_name?: string[];
      cover_i?: number;
      first_publish_year?: number;
      ia?: string[];
      public_scan_b?: boolean;
    }>;
  };
  return (data.docs ?? []).map((d) => {
    const iaId = d.ia?.[0];
    const pdfUrl =
      d.public_scan_b && iaId
        ? `https://archive.org/download/${iaId}/${iaId}.pdf`
        : null;
    return {
      id: `ol-${d.key}`,
      title: d.title,
      author: d.author_name?.[0] ?? "Unknown Author",
      cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
      year: d.first_publish_year ?? null,
      source: "Open Library",
      license: d.public_scan_b ? "Public Domain / Open" : "Open Library Preview",
      pdfUrl,
      epubUrl: null,
      infoUrl: `https://openlibrary.org${d.key}`,
    };
  });
}

async function searchInternetArchive(q: string): Promise<NormalizedBook[]> {
  const url = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(
    `${q} AND mediatype:(texts)`
  )}&fl[]=identifier&fl[]=title&fl[]=creator&fl[]=year&rows=6&output=json`;
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    response?: {
      docs?: Array<{
        identifier: string;
        title?: string;
        creator?: string | string[];
        year?: string | number;
      }>;
    };
  };
  return (data.response?.docs ?? []).map((d) => ({
    id: `ia-${d.identifier}`,
    title: d.title ?? d.identifier,
    author: Array.isArray(d.creator) ? d.creator[0] : d.creator ?? "Unknown",
    cover: `https://archive.org/services/img/${d.identifier}`,
    year: d.year ?? null,
    source: "Internet Archive",
    license: "Open Access / Archive",
    pdfUrl: `https://archive.org/download/${d.identifier}/${d.identifier}.pdf`,
    epubUrl: `https://archive.org/download/${d.identifier}/${d.identifier}.epub`,
    infoUrl: `https://archive.org/details/${d.identifier}`,
  }));
}

async function searchGutendex(q: string): Promise<NormalizedBook[]> {
  const res = await fetch(
    `https://gutendex.com/books/?search=${encodeURIComponent(q)}`,
    { signal: AbortSignal.timeout(TIMEOUT) }
  );
  if (!res.ok) return [];
  const data = (await res.json()) as {
    results?: Array<{
      id: number;
      title: string;
      authors?: Array<{ name: string }>;
      formats: Record<string, string>;
    }>;
  };
  return (data.results ?? []).slice(0, 6).map((b) => ({
    id: `pg-${b.id}`,
    title: b.title,
    author: b.authors?.[0]?.name ?? "Public Domain",
    cover: b.formats["image/jpeg"] ?? null,
    year: "Classic",
    source: "Project Gutenberg",
    license: "Public Domain",
    pdfUrl: b.formats["application/pdf"] ?? null,
    epubUrl: b.formats["application/epub+zip"] ?? null,
    infoUrl: `https://www.gutenberg.org/ebooks/${b.id}`,
  }));
}

async function searchGoogleBooks(q: string): Promise<NormalizedBook[]> {
  const key = process.env.GOOGLE_BOOKS_API_KEY
    ? `&key=${process.env.GOOGLE_BOOKS_API_KEY}`
    : "";
  const res = await fetch(
    `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&filter=free-ebooks&maxResults=6${key}`,
    { signal: AbortSignal.timeout(TIMEOUT) }
  );
  if (!res.ok) return [];
  const data = (await res.json()) as {
    items?: Array<{
      id: string;
      volumeInfo: {
        title: string;
        authors?: string[];
        publishedDate?: string;
        imageLinks?: { thumbnail?: string };
        infoLink?: string;
      };
      accessInfo?: {
        pdf?: { isAvailable?: boolean; downloadLink?: string };
        epub?: { isAvailable?: boolean; downloadLink?: string };
        publicDomain?: boolean;
      };
    }>;
  };
  return (data.items ?? []).map((item) => ({
    id: `gb-${item.id}`,
    title: item.volumeInfo.title,
    author: item.volumeInfo.authors?.[0] ?? "Unknown",
    cover: item.volumeInfo.imageLinks?.thumbnail?.replace("http://", "https://") ?? null,
    year: item.volumeInfo.publishedDate?.slice(0, 4) ?? null,
    source: "Google Books",
    license: item.accessInfo?.publicDomain ? "Public Domain" : "Free eBook",
    pdfUrl: item.accessInfo?.pdf?.downloadLink ?? null,
    epubUrl: item.accessInfo?.epub?.downloadLink ?? null,
    infoUrl: item.volumeInfo.infoLink ?? "https://books.google.com",
  }));
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const parsed = querySchema.safeParse({ q });
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid search query" }, { status: 400 });
  }

  const settled = await Promise.allSettled([
    searchOpenLibrary(parsed.data.q),
    searchGutendex(parsed.data.q),
    searchInternetArchive(parsed.data.q),
    searchGoogleBooks(parsed.data.q),
  ]);

  const books = settled.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  return NextResponse.json({ books });
}
