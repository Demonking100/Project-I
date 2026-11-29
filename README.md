# Nest — Grow gently, live fully

A cozy, gamified productivity & wellness web app with an animated panda companion (**Pando**), a legal **Book Finder**, and a **BYOK AI Teacher** powered by RAG.

## Stack
- **Next.js 15** (App Router) + **TypeScript** + **React 19**
- **Tailwind CSS v4** + custom warm pastel design tokens & dark mode
- **Framer Motion** + layered animated `<Pando />` SVG (Lottie drop-in ready)
- **Zustand** (persisted gamification store: XP, levels, streaks, energy, outfits)
- **Recharts** (Mood & Focus analytics)
- **Supabase** (`supabase/migrations/001_init.sql` with `pgvector` + hybrid RRF search + RLS)
- **Vercel AI SDK** (`ai`, `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google`) + `unpdf`

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` (redirects to `/home`).

## Supabase Setup (Optional for Cloud Persistence & pgvector)
1. Create a Supabase project.
2. Run `supabase/migrations/001_init.sql` in the SQL Editor.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.

## BYOK AI Teacher
Go to **Settings → AI Teacher — API Keys (BYOK)** to paste your OpenAI, Anthropic, Google Gemini, or OpenRouter key. Keys are encrypted client-side with WebCrypto AES-GCM in IndexedDB and sent per-request via header without server persistence.
