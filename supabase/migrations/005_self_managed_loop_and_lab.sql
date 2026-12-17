-- ============================================================================
-- ADBA EXPERIENCE OS — Migration 005
-- Self-Managed System (Runtime Loop), Strategic Recommendations,
-- Opportunity Engine, Platform Scorecards, Experience Lab & A/B Tests
-- ============================================================================

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. ADBA RUNTIME LOOP (OBSERVAR -> ANALIZAR -> DECIDIR -> PROPONER -> APRENDER)
-- ============================================================================
create table if not exists public.experience_cycles (
  id bigserial primary key,
  cycle_type varchar(100) not null check (cycle_type in ('hourly', 'daily', 'weekly', 'campaign')),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  decisions_made int not null default 0,
  conversions_generated int not null default 0,
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.strategic_recommendations (
  id uuid primary key default gen_random_uuid(),
  cycle_id bigint references public.experience_cycles(id) on delete set null,
  category varchar(100) not null,
  title varchar(255) not null,
  description text not null,
  priority int not null default 100,
  status varchar(50) not null default 'pending_approval'
    check (status in ('pending_approval', 'approved', 'rejected', 'executed')),
  proposed_command jsonb not null default '{}'::jsonb,
  generated_at timestamptz not null default now()
);

create index if not exists idx_strategic_recs_status
  on public.strategic_recommendations (status, priority desc);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  opportunity_type varchar(100) not null,
  title varchar(255) not null,
  confidence numeric(10,4) not null default 0,
  revenue_potential numeric(12,2) not null default 0,
  status varchar(50) not null default 'detected',
  detected_at timestamptz not null default now()
);

create table if not exists public.market_observations (
  id uuid primary key default gen_random_uuid(),
  category varchar(100) not null,
  observation text not null,
  source text,
  created_at timestamptz not null default now()
);

create table if not exists public.platform_scorecards (
  id uuid primary key default gen_random_uuid(),
  period varchar(50) not null,
  seo_score numeric(10,2) not null default 0,
  conversion_score numeric(10,2) not null default 0,
  experience_score numeric(10,2) not null default 0,
  engagement_score numeric(10,2) not null default 0,
  growth_score numeric(10,2) not null default 0,
  calculated_at timestamptz not null default now()
);

-- ============================================================================
-- 2. ASSISTANT PERSISTENT MEMORY & KNOWLEDGE EVOLUTION
-- ============================================================================
create table if not exists public.assistant_memory (
  id uuid primary key default gen_random_uuid(),
  memory_type varchar(100) not null,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.knowledge_revisions (
  id uuid primary key default gen_random_uuid(),
  entity_id uuid not null,
  revision_number int not null,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (entity_id, revision_number)
);

-- ============================================================================
-- 3. EXPERIENCE LAB & A/B TESTING SYSTEM
-- ============================================================================
create table if not exists public.experiments (
  id uuid primary key default gen_random_uuid(),
  name varchar(255) not null,
  hypothesis text not null,
  configuration jsonb not null default '{}'::jsonb,
  active boolean not null default false,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create table if not exists public.experiment_results (
  id uuid primary key default gen_random_uuid(),
  experiment_id uuid not null references public.experiments(id) on delete cascade,
  metric_name varchar(255) not null,
  metric_value numeric(10,4) not null,
  measured_at timestamptz not null default now()
);

create table if not exists public.ab_tests (
  id uuid primary key default gen_random_uuid(),
  subject varchar(255) not null,
  variant_a jsonb not null default '{}'::jsonb,
  variant_b jsonb not null default '{}'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
