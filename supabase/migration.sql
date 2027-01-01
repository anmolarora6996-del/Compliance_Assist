-- =====================================================================
-- Audit Assistant — database schema
-- Team-shared workspace: every authenticated user can view and work on
-- all companies, checklists and documents (multi-user, simultaneous use).
-- =====================================================================

-- ---------------------------------------------------------------
-- User profiles
-- ---------------------------------------------------------------
create table if not exists public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'member',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Companies (audit targets, keyed by CIN)
-- ---------------------------------------------------------------
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  cin text not null unique,
  company_name text not null,
  company_type text,
  status text,
  roc text,
  roc_code text,
  incorporation_date text,
  registered_office text,
  authorized_capital text,
  paidup_capital text,
  networth text,
  turnover text,
  email text,
  activity text,
  listing_status text,
  agm_date text,
  fy_end text,
  data_sources jsonb,
  company_data jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Compliance checklist items (one row per rule per company)
-- status: compliant | non_compliant | pending | na
-- ---------------------------------------------------------------
create table if not exists public.audit_checklists (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  item_id text not null,
  category text not null,
  title text not null,
  legal_ref text not null,
  severity text not null,
  status text not null default 'pending',
  due_date date,
  evidence text,
  notes text,
  marked_by uuid references auth.users(id) on delete set null,
  marked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, item_id)
);

-- ---------------------------------------------------------------
-- Documents uploaded by the audit team (stored in Supabase Storage)
-- ---------------------------------------------------------------
create table if not exists public.audit_documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  item_id text,
  file_name text not null,
  file_path text not null,
  file_size bigint,
  file_type text,
  note text,
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- Row Level Security — team-shared workspace
-- ---------------------------------------------------------------
alter table public.user_profiles enable row level security;
alter table public.companies enable row level security;
alter table public.audit_checklists enable row level security;
alter table public.audit_documents enable row level security;

-- Any authenticated user can read/write the shared workspace.
create policy "workspace_select" on public.user_profiles for select using auth.role() = 'authenticated';
create policy "workspace_insert" on public.user_profiles for insert with check auth.role() = 'authenticated';
create policy "workspace_update" on public.user_profiles for update using auth.role() = 'authenticated' with check auth.role() = 'authenticated';

create policy "workspace_select_companies" on public.companies for select using auth.role() = 'authenticated';
create policy "workspace_insert_companies" on public.companies for insert with check auth.role() = 'authenticated';
create policy "workspace_update_companies" on public.companies for update using auth.role() = 'authenticated' with check auth.role() = 'authenticated';
create policy "workspace_delete_companies" on public.companies for delete using auth.role() = 'authenticated';

create policy "workspace_select_checklists" on public.audit_checklists for select using auth.role() = 'authenticated';
create policy "workspace_insert_checklists" on public.audit_checklists for insert with check auth.role() = 'authenticated';
create policy "workspace_update_checklists" on public.audit_checklists for update using auth.role() = 'authenticated' with check auth.role() = 'authenticated';
create policy "workspace_delete_checklists" on public.audit_checklists for delete using auth.role() = 'authenticated';

create policy "workspace_select_documents" on public.audit_documents for select using auth.role() = 'authenticated';
create policy "workspace_insert_documents" on public.audit_documents for insert with check auth.role() = 'authenticated';
create policy "workspace_update_documents" on public.audit_documents for update using auth.role() = 'authenticated' with check auth.role() = 'authenticated';
create policy "workspace_delete_documents" on public.audit_documents for delete using auth.role() = 'authenticated';

-- ---------------------------------------------------------------
-- Storage bucket for audit documents
-- ---------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('audit-documents', 'audit-documents', false)
on conflict (id) do nothing;

-- Authenticated team members can read/write documents in the bucket.
create policy "documents_bucket_read" on storage.objects for select
using (bucket_id = 'audit-documents' and auth.role() = 'authenticated');

create policy "documents_bucket_insert" on storage.objects for insert
with check (bucket_id = 'audit-documents' and auth.role() = 'authenticated');

create policy "documents_bucket_update" on storage.objects for update
using (bucket_id = 'audit-documents' and auth.role() = 'authenticated')
with check (bucket_id = 'audit-documents' and auth.role() = 'authenticated');

create policy "documents_bucket_delete" on storage.objects for delete
using (bucket_id = 'audit-documents' and auth.role() = 'authenticated');

-- ---------------------------------------------------------------
-- Update timestamps helper
-- ---------------------------------------------------------------
create or replace function public.update_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger companies_updated_at before update on public.companies
for each row execute function public.update_updated_at();

create trigger checklists_updated_at before update on public.audit_checklists
for each row execute function public.update_updated_at();
