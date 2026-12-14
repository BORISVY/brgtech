-- BRG Tech — sistema de manutenção de computadores/notebooks (João)
-- SQL único e idempotente. Rode no SQL Editor do Supabase/Lovable Cloud.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '', email text not null default '',
  status text not null default 'pendente' check (status in ('pendente','aprovado','rejeitado')),
  created_at timestamptz not null default now()
);
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare primeiro boolean;
begin
  select count(*) = 0 into primeiro from public.profiles;
  insert into public.profiles (id, nome, email, status)
  values (new.id, coalesce(new.raw_user_meta_data->>'nome','João'), coalesce(new.email,''),
          case when primeiro then 'aprovado' else 'pendente' end)
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_aprovado(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = uid and status = 'aprovado')
$$;
revoke execute on function public.is_aprovado(uuid) from public, anon;
grant execute on function public.is_aprovado(uuid) to authenticated;

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null, whatsapp text not null default '',
  endereco text not null default '', observacoes text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.equipamentos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes(id) on delete cascade,
  tipo text not null default 'notebook' check (tipo in ('computador','notebook')),
  marca_modelo text not null default '', numero_serie text not null default '',
  observacoes text not null default '',
  created_at timestamptz not null default now()
);
create sequence if not exists public.ordens_numero_seq;
create table if not exists public.ordens (
  id uuid primary key default gen_random_uuid(),
  numero bigint not null default nextval('public.ordens_numero_seq') unique,
  cliente_id uuid not null references public.clientes(id),
  equipamento_id uuid references public.equipamentos(id) on delete set null,
  status text not null default 'orcamento_enviado' check (status in
    ('orcamento_enviado','aprovado','aguardando_peca','em_manutencao','pronto','entregue','cancelado')),
  problema text not null default '', diagnostico text not null default '',
  mao_obra numeric(12,2) not null default 0, desconto numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  prazo_dias int, validade_orcamento date, data_prevista date,
  urgente boolean not null default false,
  tem_formatacao boolean not null default false,
  backup_status text not null default 'pendente' check (backup_status in
    ('pendente','precisa_backup','backup_feito','nao_precisa','autorizou_apagar')),
  senha_equipamento text not null default '', acessorios text not null default '',
  observacoes text not null default '',
  entregue_em timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.ordem_itens (
  id uuid primary key default gen_random_uuid(),
  ordem_id uuid not null references public.ordens(id) on delete cascade,
  tipo text not null default 'servico' check (tipo in ('servico','peca')),
  descricao text not null, quantidade numeric(10,2) not null default 1,
  custo numeric(12,2) not null default 0, valor_venda numeric(12,2) not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.checklist_itens (
  id uuid primary key default gen_random_uuid(),
  ordem_id uuid not null references public.ordens(id) on delete cascade,
  titulo text not null, feito boolean not null default false,
  posicao int not null default 0, created_at timestamptz not null default now()
);
create or replace function public.seed_checklist() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.checklist_itens (ordem_id, titulo, posicao) values
    (new.id,'Confirmar se precisa de backup',1),
    (new.id,'Definir prazo com o cliente',2),
    (new.id,'Verificar se é urgente',3),
    (new.id,'Anotar senha do equipamento',4),
    (new.id,'Conferir carregador e acessórios recebidos',5),
    (new.id,'Conferir estado físico e tirar fotos de entrada',6),
    (new.id,'Fazer diagnóstico',7),
    (new.id,'Orçamento aprovado pelo cliente',8),
    (new.id,'Peça pedida (se precisar)',9),
    (new.id,'Peça chegou (se precisar)',10),
    (new.id,'Executar o serviço',11),
    (new.id,'Testes finais feitos',12),
    (new.id,'Tirar fotos de saída',13),
    (new.id,'Cliente avisado que está pronto',14),
    (new.id,'Pagamento recebido ou combinado',15);
  return new;
end $$;
drop trigger if exists trg_seed_checklist on public.ordens;
create trigger trg_seed_checklist after insert on public.ordens
  for each row execute function public.seed_checklist();

-- Trava: formatação só avança com backup resolvido; entregue nunca é apagada (sem policy de delete).
create or replace function public.valida_ordem() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.tem_formatacao and new.backup_status in ('pendente','precisa_backup')
     and new.status in ('em_manutencao','pronto','entregue') then
    raise exception 'Confirme o backup antes de formatar (backup feito, não precisa ou cliente autorizou apagar).';
  end if;
  if new.status = 'entregue' and new.entregue_em is null then new.entregue_em := now(); end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists trg_valida_ordem on public.ordens;
create trigger trg_valida_ordem before update on public.ordens
  for each row execute function public.valida_ordem();

create table if not exists public.pedidos_pecas (
  id uuid primary key default gen_random_uuid(),
  ordem_id uuid references public.ordens(id) on delete set null,
  peca text not null, fornecedor text not null default '',
  custo numeric(12,2) not null default 0, link_observacao text not null default '',
  status text not null default 'a_pedir' check (status in ('a_pedir','pedido','chegou')),
  data_prevista date, created_at timestamptz not null default now()
);
create table if not exists public.financeiro (
  id uuid primary key default gen_random_uuid(),
  ordem_id uuid references public.ordens(id) on delete set null,
  tipo text not null check (tipo in ('entrada','saida')),
  descricao text not null, valor numeric(12,2) not null default 0,
  forma_pagamento text not null default 'pix' check (forma_pagamento in ('pix','dinheiro','cartao')),
  status text not null default 'pendente' check (status in ('pago','pendente')),
  vencimento date, pago_em date, created_at timestamptz not null default now()
);
create table if not exists public.ordem_fotos (
  id uuid primary key default gen_random_uuid(),
  ordem_id uuid not null references public.ordens(id) on delete cascade,
  tipo text not null check (tipo in ('entrada','saida')),
  path text not null, created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.clientes enable row level security;
alter table public.equipamentos enable row level security;
alter table public.ordens enable row level security;
alter table public.ordem_itens enable row level security;
alter table public.checklist_itens enable row level security;
alter table public.pedidos_pecas enable row level security;
alter table public.financeiro enable row level security;
alter table public.ordem_fotos enable row level security;

drop policy if exists "proprio perfil" on public.profiles;
create policy "proprio perfil" on public.profiles for select to authenticated using (id = auth.uid());
do $$
declare t text;
begin
  foreach t in array array['clientes','equipamentos','ordem_itens','checklist_itens','pedidos_pecas','financeiro','ordem_fotos']
  loop
    execute format('drop policy if exists "aprovado gerencia" on public.%I', t);
    execute format('create policy "aprovado gerencia" on public.%I for all to authenticated using (public.is_aprovado(auth.uid())) with check (public.is_aprovado(auth.uid()))', t);
  end loop;
end $$;
-- Ordens: sem DELETE (histórico preservado; cancelar em vez de apagar).
drop policy if exists "aprovado le ordens" on public.ordens;
drop policy if exists "aprovado cria ordens" on public.ordens;
drop policy if exists "aprovado edita ordens" on public.ordens;
create policy "aprovado le ordens" on public.ordens for select to authenticated using (public.is_aprovado(auth.uid()));
create policy "aprovado cria ordens" on public.ordens for insert to authenticated with check (public.is_aprovado(auth.uid()));
create policy "aprovado edita ordens" on public.ordens for update to authenticated using (public.is_aprovado(auth.uid())) with check (public.is_aprovado(auth.uid()));

insert into storage.buckets (id, name, public) values ('ordem-fotos','ordem-fotos',false)
on conflict (id) do nothing;
drop policy if exists "aprovado fotos" on storage.objects;
create policy "aprovado fotos" on storage.objects for all to authenticated
  using (bucket_id = 'ordem-fotos' and public.is_aprovado(auth.uid()))
  with check (bucket_id = 'ordem-fotos' and public.is_aprovado(auth.uid()));
