-- limpeza
drop table if exists public.despesas, public.etapas, public.contatos cascade;

-- membros
create table if not exists public.membros (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nome text not null
);
alter table public.membros enable row level security;
create or replace function public.is_membro() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from public.membros where user_id = auth.uid()) $$;
drop policy if exists membros_select on public.membros;
create policy membros_select on public.membros for select to authenticated using (public.is_membro());
grant select on public.membros to authenticated;

-- perfis
create table if not exists public.perfis (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tema text check (tema in ('claro','escuro')),
  paleta text check (paleta in ('azul','verde','laranja','grafite')),
  onboarding_concluido boolean not null default false
);
alter table public.perfis enable row level security;
drop policy if exists perfis_select on public.perfis;
drop policy if exists perfis_insert on public.perfis;
drop policy if exists perfis_update on public.perfis;
create policy perfis_select on public.perfis for select to authenticated using (auth.uid() = user_id);
create policy perfis_insert on public.perfis for insert to authenticated with check (auth.uid() = user_id);
create policy perfis_update on public.perfis for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.perfis to authenticated;
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$ begin insert into public.perfis (user_id) values (new.id) on conflict do nothing; return new; end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- dados compartilhados
create table if not exists public.contatos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('pedreiro','ajudante','fornecedor','outro')),
  nome text not null, segmento text, telefone text, observacoes text,
  created_at timestamptz not null default now()
);
create table if not exists public.etapas (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  orcado numeric not null default 0 check (orcado >= 0),
  ordem integer not null default 0
);
create table if not exists public.despesas (
  id uuid primary key default gen_random_uuid(),
  data date not null default current_date,
  categoria text not null check (categoria in ('mao_de_obra','material','equipamento','outros')),
  descricao text not null,
  valor numeric not null check (valor >= 0),
  quantidade numeric, unidade text, valor_unitario numeric,
  contato_id uuid references public.contatos(id) on delete set null,
  etapa_id uuid references public.etapas(id) on delete set null,
  comprovante_url text,
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists despesas_contato_idx on public.despesas (contato_id);
create index if not exists despesas_etapa_idx on public.despesas (etapa_id);
do $$ declare t text; begin
  foreach t in array array['contatos','etapas','despesas'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_membro()) with check (public.is_membro())', t||'_membros', t);
  end loop;
end $$;

-- bucket privado
insert into storage.buckets (id, name, public) values ('comprovantes','comprovantes', false) on conflict do nothing;
drop policy if exists comprovantes_membros on storage.objects;
create policy comprovantes_membros on storage.objects for all to authenticated
  using (bucket_id = 'comprovantes' and public.is_membro())
  with check (bucket_id = 'comprovantes' and public.is_membro());