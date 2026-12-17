-- ============================================================================
-- ADBA EXPERIENCE OS — Migration 004
-- Quotation Director · BOS (CRM Pipeline, Orders, Production Board)
-- Knowledge Graph & RAG · Governance Safety Rules · World Modes & DNA Lock
-- ============================================================================

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. QUOTATION DIRECTOR & PROJECT BLUEPRINTS
-- ============================================================================
create table if not exists public.quote_templates (
  id uuid primary key default gen_random_uuid(),
  service_type varchar(100) not null,
  template_name varchar(255) not null,
  configuration jsonb not null default '{}'::jsonb,
  active boolean not null default true
);

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid,
  session_id uuid,
  service_type varchar(100) not null,
  quote_status varchar(50) not null default 'draft',
  estimated_value numeric(12,2) not null default 0,
  lead_score int not null default 0,
  urgency varchar(50) default 'normal',
  created_at timestamptz not null default now()
);

create table if not exists public.quote_answers (
  id uuid primary key default gen_random_uuid(),
  quote_request_id uuid not null references public.quote_requests(id) on delete cascade,
  question_key varchar(255) not null,
  answer text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quote_line_items (
  id uuid primary key default gen_random_uuid(),
  quote_request_id uuid not null references public.quote_requests(id) on delete cascade,
  description text not null,
  quantity int not null default 1,
  unit_price numeric(12,2) not null default 0,
  subtotal numeric(12,2) not null default 0
);

create table if not exists public.project_blueprints (
  id uuid primary key default gen_random_uuid(),
  name varchar(255) not null,
  business_type varchar(100) not null,
  recommended_services jsonb not null default '[]'::jsonb,
  active boolean not null default true
);

create table if not exists public.assistant_sessions (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid,
  context jsonb not null default '{}'::jsonb,
  state varchar(100) not null default 'active',
  started_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 2. BOS DIRECTOR — PIPELINE, ORDERS & PRINT STUDIO PRODUCTION BOARD
-- ============================================================================
create table if not exists public.customer_pipeline (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null,
  stage varchar(100) not null default 'VISITOR'
    check (stage in (
      'VISITOR', 'LEAD', 'QUALIFIED', 'QUOTED',
      'APPROVED', 'IN_PRODUCTION', 'DELIVERED', 'LOYAL_CUSTOMER'
    )),
  probability numeric(10,4) not null default 0.1000,
  assigned_user uuid,
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name varchar(255) not null,
  customer_phone varchar(100),
  total_amount numeric(12,2) not null default 0,
  status varchar(100) not null default 'pending',
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  service_type varchar(100) not null,
  quantity int not null default 1,
  unit_price numeric(12,2) not null default 0,
  subtotal numeric(12,2) not null default 0
);

create table if not exists public.production_jobs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete set null,
  customer_name varchar(255),
  service_type varchar(100) not null,
  priority varchar(50) not null default 'normal'
    check (priority in ('low', 'normal', 'high', 'urgent')),
  status varchar(100) not null default 'PENDING'
    check (status in ('PENDING', 'DESIGN', 'APPROVED', 'PRINTING', 'FINISHING', 'DELIVERED')),
  assigned_to uuid,
  due_date timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_production_jobs_status
  on public.production_jobs (status, due_date asc);

-- ============================================================================
-- 3. KNOWLEDGE GRAPH, RAG DOCUMENTS, PLAYBOOKS & MARKET INTELLIGENCE
-- ============================================================================
create table if not exists public.knowledge_entities (
  id uuid primary key default gen_random_uuid(),
  entity_type varchar(100) not null,
  entity_name varchar(255) not null,
  content text not null,
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.knowledge_relationships (
  id uuid primary key default gen_random_uuid(),
  source_entity uuid not null references public.knowledge_entities(id) on delete cascade,
  target_entity uuid not null references public.knowledge_entities(id) on delete cascade,
  relationship_type varchar(100) not null
);

create table if not exists public.rag_documents (
  id uuid primary key default gen_random_uuid(),
  source_type varchar(100) not null,
  title varchar(255) not null,
  content text not null,
  embedding_status varchar(100) not null default 'pending',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.trending_topics (
  id uuid primary key default gen_random_uuid(),
  topic_name varchar(255) not null,
  relevance_score numeric(10,4) not null default 0,
  source varchar(100) not null,
  detected_at timestamptz not null default now()
);

create table if not exists public.playbooks (
  id uuid primary key default gen_random_uuid(),
  name varchar(255) not null,
  category varchar(100) not null,
  configuration jsonb not null default '{}'::jsonb,
  active boolean not null default true
);

create table if not exists public.platform_versions (
  id uuid primary key default gen_random_uuid(),
  version_name varchar(100) not null,
  world_snapshot_id bigint,
  deployed_at timestamptz not null default now()
);

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  company_name varchar(255) not null,
  contact_name varchar(255),
  service_type varchar(100) not null,
  active boolean not null default true
);

-- ============================================================================
-- 4. GOVERNANCE, EXPERIENCE SAFETY, DNA LOCK, SLOTS & INTELLIGENCE
-- ============================================================================
create table if not exists public.inventory_registry (
  id uuid primary key default gen_random_uuid(),
  entity_type varchar(100) not null,
  entity_id varchar(255) not null,
  active boolean not null default true,
  priority int not null default 100,
  metadata jsonb not null default '{}'::jsonb
);

create table if not exists public.brand_genome_rules (
  id uuid primary key default gen_random_uuid(),
  rule_name varchar(255) not null,
  rule_definition jsonb not null default '{}'::jsonb,
  active boolean not null default true
);

create table if not exists public.hero_rotation_history (
  id bigserial primary key,
  hero_id varchar(100) not null,
  displayed_at timestamptz not null default now(),
  impressions int not null default 0,
  engagements int not null default 0,
  conversions int not null default 0
);

create table if not exists public.hero_scores (
  hero_id varchar(100) primary key,
  conversion_score numeric(10,4) not null default 0,
  engagement_score numeric(10,4) not null default 0,
  seo_score numeric(10,4) not null default 0,
  final_score numeric(10,4) not null default 0
);

create table if not exists public.service_intelligence (
  service_id varchar(100) primary key,
  views bigint not null default 0,
  engagements bigint not null default 0,
  quotes bigint not null default 0,
  whatsapp_clicks bigint not null default 0,
  conversions bigint not null default 0
);

create table if not exists public.promotion_slots (
  id uuid primary key default gen_random_uuid(),
  slot_name varchar(100) unique not null,
  active_offer uuid references public.monthly_offers(id) on delete set null,
  priority int not null default 100
);

create table if not exists public.experience_dna (
  id int primary key default 1 check (id = 1),
  color_rules jsonb not null default '{}'::jsonb,
  motion_rules jsonb not null default '{}'::jsonb,
  typography_rules jsonb not null default '{}'::jsonb,
  layout_rules jsonb not null default '{}'::jsonb,
  interaction_rules jsonb not null default '{}'::jsonb
);

create table if not exists public.governance_rules (
  id uuid primary key default gen_random_uuid(),
  rule_name varchar(255) not null,
  category varchar(100) not null,
  validation_json jsonb not null default '{}'::jsonb,
  active boolean not null default true
);

alter table public.experience_world_state
  add column if not exists world_mode varchar(50) not null default 'NORMAL';
