-- Enable required extensions
create extension if not exists vector;
create extension if not exists pg_trgm;

-- Documents table (PDFs uploaded or imported from Book Finder)
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  author text,
  source text default 'upload',
  total_pages integer default 0,
  chunk_count integer default 0,
  storage_path text,
  created_at timestamptz default now() not null
);

-- Chunks table with pgvector embedding + tsvector for hybrid search
create table if not exists public.chunks (
  id uuid primary key default gen_random_uuid(),
  doc_id uuid references public.documents(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  page_number integer not null default 1,
  chapter text,
  content text not null,
  token_count integer default 0,
  embedding vector(1536),
  fts tsvector generated always as (to_tsvector('english', content)) stored,
  created_at timestamptz default now() not null
);

-- Indexes
create index if not exists chunks_user_doc_idx on public.chunks (user_id, doc_id);
create index if not exists chunks_fts_idx on public.chunks using gin (fts);
create index if not exists chunks_embedding_idx on public.chunks
  using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- Row Level Security
alter table public.documents enable row level security;
alter table public.chunks enable row level security;

create policy "Users manage own documents"
  on public.documents for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own chunks"
  on public.chunks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Hybrid Search with Reciprocal Rank Fusion (RRF)
create or replace function public.hybrid_search_chunks(
  query_text text,
  query_embedding vector(1536),
  match_user_id uuid,
  doc_ids uuid[] default null,
  match_count int default 20,
  rrf_k int default 60
)
returns table (
  id uuid,
  doc_id uuid,
  doc_title text,
  page_number integer,
  chapter text,
  content text,
  score float
)
language sql stable
as $$
with vector_matches as (
  select
    c.id,
    row_number() over (order by c.embedding <=> query_embedding) as rank_ix
  from public.chunks c
  where c.user_id = match_user_id
    and (doc_ids is null or c.doc_id = any(doc_ids))
    and c.embedding is not null
  order by c.embedding <=> query_embedding
  limit match_count
),
fts_matches as (
  select
    c.id,
    row_number() over (order by ts_rank_cd(c.fts, websearch_to_tsquery('english', query_text)) desc) as rank_ix
  from public.chunks c
  where c.user_id = match_user_id
    and (doc_ids is null or c.doc_id = any(doc_ids))
    and c.fts @@ websearch_to_tsquery('english', query_text)
  limit match_count
),
combined as (
  select
    coalesce(v.id, f.id) as id,
    coalesce(1.0 / (rrf_k + v.rank_ix), 0.0) +
    coalesce(1.0 / (rrf_k + f.rank_ix), 0.0) as rrf_score
  from vector_matches v
  full outer join fts_matches f on v.id = f.id
)
select
  c.id,
  c.doc_id,
  d.title as doc_title,
  c.page_number,
  c.chapter,
  c.content,
  combined.rrf_score as score
from combined
join public.chunks c on c.id = combined.id
join public.documents d on d.id = c.doc_id
order by combined.rrf_score desc
limit match_count;
$$;
