-- AI Knowledge Base (RAG) — documents are ingested from Brand Repository
-- uploads, chunked, embedded and retrieved as grounding context before generation.

create table knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id) on delete cascade,
  file_id uuid references files(id) on delete set null,
  title text not null,
  source_type text not null default 'upload', -- upload | manual | url
  status knowledge_status not null default 'draft',
  raw_text text,
  chunk_count int not null default 0,
  ingested_at timestamptz,
  is_demo boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);

create trigger trg_knowledge_documents_updated_at before update on knowledge_documents
  for each row execute function set_updated_at();

create index idx_knowledge_documents_brand on knowledge_documents(brand_id) where deleted_at is null;

-- 1536 dims matches OpenAI text-embedding-3-small; adjust if a different
-- embeddings model is configured (see src/lib/ai/embeddings.ts).
create table knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references knowledge_documents(id) on delete cascade,
  brand_id uuid not null references brands(id) on delete cascade,
  chunk_index int not null,
  content text not null,
  embedding vector(1536),
  status knowledge_status not null default 'draft',
  created_at timestamptz not null default now()
);

create index idx_knowledge_chunks_document on knowledge_chunks(document_id);
create index idx_knowledge_chunks_brand on knowledge_chunks(brand_id);
create index idx_knowledge_chunks_embedding on knowledge_chunks
  using ivfflat (embedding vector_cosine_ops) with (lists = 100);

create or replace function match_knowledge_chunks(
  query_embedding vector(1536),
  target_brand_id uuid,
  match_count int default 6
)
returns table (id uuid, document_id uuid, content text, similarity float)
language sql stable
as $$
  select kc.id, kc.document_id, kc.content, 1 - (kc.embedding <=> query_embedding) as similarity
  from knowledge_chunks kc
  where kc.brand_id = target_brand_id
    and kc.status = 'approved'
  order by kc.embedding <=> query_embedding
  limit match_count;
$$;

-- Every AI generation call is logged here for auditability, cost tracking and
-- to show retrieved sources / approval status alongside the output.
create table generated_outputs (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid references brands(id) on delete set null,
  content_type text not null,
  content_id uuid,
  action text not null default 'generate', -- generate | regenerate | shorten | expand | translate | ...
  prompt text not null,
  retrieved_sources jsonb not null default '[]'::jsonb,
  ai_provider text not null,
  ai_model text not null,
  input_tokens int,
  output_tokens int,
  estimated_cost_usd numeric(10, 5),
  output text,
  approval_status approval_status not null default 'pending',
  contains_pii boolean not null default false,
  created_at timestamptz not null default now(),
  created_by uuid
);

create index idx_generated_outputs_brand on generated_outputs(brand_id, created_at desc);
create index idx_generated_outputs_content on generated_outputs(content_type, content_id);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references user_profiles(id) on delete cascade,
  type notification_type not null,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_notifications_user on notifications(user_id, is_read, created_at desc);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  action text not null, -- 'create' | 'update' | 'delete' | 'export' | 'login' | 'sync' | 'ai_generate'
  entity_type text not null,
  entity_id uuid,
  brand_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_audit_logs_entity on audit_logs(entity_type, entity_id);
create index idx_audit_logs_actor on audit_logs(actor_id, created_at desc);
