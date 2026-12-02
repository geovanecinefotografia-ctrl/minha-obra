-- ObraFácil — Fase 1: Tabelas + RLS por user_id
-- Execute este script no SQL Editor do seu projeto Supabase externo.

-- 1. Tabela: contatos
create table if not exists public.contatos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  tipo text not null check (tipo in ('pedreiro', 'ajudante', 'fornecedor', 'outro')),
  nome text not null,
  segmento text,
  telefone text,
  observacoes text,
  created_at timestamptz not null default now()
);

create index if not exists contatos_user_id_idx on public.contatos (user_id);

grant select, insert, update, delete on public.contatos to authenticated;
grant all on public.contatos to service_role;

alter table public.contatos enable row level security;

create policy "contatos_select_own" on public.contatos
  for select to authenticated using (auth.uid() = user_id);
create policy "contatos_insert_own" on public.contatos
  for insert to authenticated with check (auth.uid() = user_id);
create policy "contatos_update_own" on public.contatos
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "contatos_delete_own" on public.contatos
  for delete to authenticated using (auth.uid() = user_id);

-- 2. Tabela: etapas
create table if not exists public.etapas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  orcado numeric not null default 0 check (orcado >= 0),
  ordem integer not null default 0
);

create index if not exists etapas_user_id_idx on public.etapas (user_id);

grant select, insert, update, delete on public.etapas to authenticated;
grant all on public.etapas to service_role;

alter table public.etapas enable row level security;

create policy "etapas_select_own" on public.etapas
  for select to authenticated using (auth.uid() = user_id);
create policy "etapas_insert_own" on public.etapas
  for insert to authenticated with check (auth.uid() = user_id);
create policy "etapas_update_own" on public.etapas
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "etapas_delete_own" on public.etapas
  for delete to authenticated using (auth.uid() = user_id);

-- 3. Tabela: despesas
create table if not exists public.despesas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data date not null default current_date,
  categoria text not null check (categoria in ('mao_de_obra', 'material', 'equipamento', 'outros')),
  descricao text not null,
  valor numeric not null check (valor >= 0),
  quantidade numeric,
  unidade text,
  valor_unitario numeric,
  contato_id uuid references public.contatos(id) on delete set null,
  etapa_id uuid references public.etapas(id) on delete set null,
  comprovante_url text,
  created_at timestamptz not null default now()
);

create index if not exists despesas_user_id_idx on public.despesas (user_id);
create index if not exists despesas_contato_id_idx on public.despesas (contato_id);
create index if not exists despesas_etapa_id_idx on public.despesas (etapa_id);

grant select, insert, update, delete on public.despesas to authenticated;
grant all on public.despesas to service_role;

alter table public.despesas enable row level security;

create policy "despesas_select_own" on public.despesas
  for select to authenticated using (auth.uid() = user_id);
create policy "despesas_insert_own" on public.despesas
  for insert to authenticated with check (auth.uid() = user_id);
create policy "despesas_update_own" on public.despesas
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "despesas_delete_own" on public.despesas
  for delete to authenticated using (auth.uid() = user_id);