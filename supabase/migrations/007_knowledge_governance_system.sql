-- ============================================================================
-- ADBA EXPERIENCE OS — Migration 007
-- Business Knowledge Center · Knowledge Governance · Auto-Content Proposals
-- Experience Memory (Lessons Learned)
-- ============================================================================

create extension if not exists "pgcrypto";

create table if not exists public.business_knowledge (
  id uuid primary key default gen_random_uuid(),
  category varchar(100) not null check (
    category in (
      'diseno', 'web', 'seo', 'dtf_uv', 'dtf_textil',
      'promocionales', 'impresion', 'ventas', 'produccion'
    )
  ),
  level varchar(50) not null default 'comercial' check (
    level in ('operativo', 'comercial', 'estrategico')
  ),
  status varchar(50) not null default 'draft' check (
    status in ('draft', 'review', 'approved', 'published', 'archived')
  ),
  question text not null,
  answer text not null,
  tags text[] not null default '{}',
  frequency int not null default 1,
  knowledge_score numeric(6,2) not null default 50,
  source_channel varchar(100) not null default 'whatsapp',
  created_by uuid,
  approved_by uuid,
  last_reviewed_at timestamptz,
  next_review_at timestamptz default (now() + interval '90 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_business_knowledge_status_freq
  on public.business_knowledge (status, frequency desc);

create table if not exists public.knowledge_proposals (
  id uuid primary key default gen_random_uuid(),
  knowledge_id uuid not null references public.business_knowledge(id) on delete cascade,
  proposed_outputs jsonb not null default '["faq", "seo_landing", "facebook_post", "instagram_post"]'::jsonb,
  trigger_reason text not null,
  status varchar(50) not null default 'pending' check (
    status in ('pending', 'approved', 'executed', 'dismissed')
  ),
  created_at timestamptz not null default now()
);

create table if not exists public.lessons_learned (
  id uuid primary key default gen_random_uuid(),
  category varchar(100) not null,
  title varchar(255) not null,
  what_happened text not null,
  why_it_happened text not null,
  decision_taken text not null,
  measured_result text not null,
  confidence numeric(5,2) not null default 80,
  created_at timestamptz not null default now()
);
