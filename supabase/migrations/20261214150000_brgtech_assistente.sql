-- BRG Tech — assistente por áudio/texto (Muse executando ações no sistema).
-- Incremental e idempotente. Rode DEPOIS dos SQLs anteriores (base,
-- componentes e checklist enxuto), que já foram aplicados.
--
-- Cria só a tabela de auditoria/idempotência das ações do assistente.
-- A Edge Function "assistente" (supabase/functions/assistente) grava aqui
-- cada ação executada, com a chave de idempotência quando enviada, para
-- não duplicar cadastro/orçamento se a mesma requisição for repetida.
-- O segredo BRGTECH_ASSISTENTE_TOKEN NÃO fica neste SQL: ele vai nos
-- secrets do Supabase/Lovable Cloud (veja docs/assistente-audio.md).

create table if not exists public.assistente_acoes (
  id uuid primary key default gen_random_uuid(),
  acao text not null,
  idempotency_key text,
  payload jsonb not null default '{}'::jsonb,
  resultado jsonb,
  status text not null default 'processando'
    check (status in ('processando', 'concluida', 'erro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Se a tabela já existia de uma rodada parcial, garante as colunas.
alter table public.assistente_acoes
  add column if not exists idempotency_key text,
  add column if not exists payload jsonb not null default '{}'::jsonb,
  add column if not exists resultado jsonb,
  add column if not exists status text not null default 'processando',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create unique index if not exists idx_assistente_idempotency
  on public.assistente_acoes (idempotency_key)
  where idempotency_key is not null;
create index if not exists idx_assistente_acoes_created
  on public.assistente_acoes (created_at desc);

create or replace function public.brgtech_touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists trg_assistente_updated_at on public.assistente_acoes;
create trigger trg_assistente_updated_at before update on public.assistente_acoes
  for each row execute function public.brgtech_touch_updated_at();

-- RLS: o João (aprovado) pode LER o histórico do que o assistente fez.
-- Escrever é só a Edge Function, com a service role no servidor.
alter table public.assistente_acoes enable row level security;
drop policy if exists "aprovado le auditoria assistente" on public.assistente_acoes;
create policy "aprovado le auditoria assistente" on public.assistente_acoes
  for select to authenticated using (public.is_aprovado(auth.uid()));
