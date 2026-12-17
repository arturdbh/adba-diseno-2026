-- ============================================================================
-- ADBA EXPERIENCE OS — Migration 006 (ADR-016 Security & Audit Architecture)
-- Identity Sessions · RBAC (6 Roles + Permissions) · Immutable Audit Logs
-- Asset Reviews · Prompt Audit · WhatsApp Access Logs · API Keys · Incidents
-- Physical DB Immutability Lock on event_store (INSERT-ONLY)
-- ============================================================================

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. AUTH SESSIONS (JWT 15m + Refresh Token 30d)
-- ============================================================================
create table if not exists public.auth_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  refresh_token_hash text not null,
  user_agent text,
  ip_address text,
  expires_at timestamptz not null,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_auth_sessions_user
  on public.auth_sessions (user_id, revoked, expires_at);

-- ============================================================================
-- 2. RBAC TABLES (SUPER_ADMIN, ADMIN, MARKETING, PRODUCTION, SALES, VIEWER)
-- ============================================================================
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  role_name varchar(100) unique not null
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  permission_key varchar(255) unique not null,
  description text
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

-- Seed canonical 6 roles from ADR-016
insert into public.roles (role_name) values
  ('SUPER_ADMIN'),
  ('ADMIN'),
  ('MARKETING'),
  ('PRODUCTION'),
  ('SALES'),
  ('VIEWER')
on conflict (role_name) do nothing;

-- ============================================================================
-- 3. IMMUTABLE AUDIT LOGS, ASSET REVIEWS & PROMPT AUDIT
-- ============================================================================
create table if not exists public.audit_logs (
  id bigserial primary key,
  user_id uuid,
  actor_role varchar(100),
  entity_type varchar(100) not null,
  entity_id varchar(255) not null,
  action varchar(100) not null,
  before_state jsonb,
  after_state jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_entity
  on public.audit_logs (entity_type, entity_id, created_at desc);

create table if not exists public.asset_reviews (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null,
  reviewer_id uuid,
  decision varchar(50) not null
    check (decision in ('draft', 'review', 'approved', 'published', 'archived', 'rejected')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.prompt_audit (
  id uuid primary key default gen_random_uuid(),
  prompt text not null,
  generated_asset_id uuid,
  generated_by varchar(100) not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 4. WHATSAPP ACCESS LOGS, INTERNAL API KEYS & INCIDENT TRACKING
-- ============================================================================
create table if not exists public.conversation_access_logs (
  id bigserial primary key,
  user_id uuid not null,
  conversation_id uuid not null,
  action varchar(100) not null,
  accessed_at timestamptz not null default now()
);

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  key_hash text unique not null,
  service_name varchar(255) not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.incidents (
  id uuid primary key default gen_random_uuid(),
  severity varchar(50) not null check (severity in ('low', 'medium', 'high', 'critical')),
  title varchar(255) not null,
  description text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- ============================================================================
-- 4.5 DEPLOYMENT & CONTENT REVISION RECOVERY (ADR-017)
-- ============================================================================
create table if not exists public.deployments (
  id uuid primary key default gen_random_uuid(),
  version varchar(100) not null,
  commit_hash varchar(255) not null,
  deployed_by uuid,
  deployed_at timestamptz not null default now()
);

create table if not exists public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  content_block_id uuid not null,
  revision_number int not null,
  content text not null,
  changed_by uuid,
  created_at timestamptz not null default now(),
  unique (content_block_id, revision_number)
);

-- ============================================================================
-- 5. PHYSICAL IMMUTABILITY LOCK ON event_store & audit_logs (INSERT-ONLY)
-- Enforces ADR-016: UPDATE and DELETE are forbidden on event_store.
-- ============================================================================
create or replace function public.prevent_immutable_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'ADR-016 Violation: Table % is append-only (UPDATE/DELETE forbidden)', tg_table_name;
end;
$$;

drop trigger if exists trg_event_store_immutable on public.event_store;
create trigger trg_event_store_immutable
  before update or delete on public.event_store
  for each row execute function public.prevent_immutable_mutation();

drop trigger if exists trg_audit_logs_immutable on public.audit_logs;
create trigger trg_audit_logs_immutable
  before update or delete on public.audit_logs
  for each row execute function public.prevent_immutable_mutation();
