-- BRG Tech — componentes detalhados por equipamento (incremental, idempotente)
-- Rode DEPOIS do SQL base (20261214120000_brgtech_base.sql), que já foi aplicado.
-- Não altera nem apaga nada do base: só cria a tabela de componentes.
--
-- Novo -> usado automático: a condição gravada é a de quando a peça foi
-- instalada/cadastrada. A condição EFETIVA é calculada na exibição (app) e
-- também pode ser consultada no banco pela função/view abaixo: peça "novo"
-- vira "usado" a partir de 30 dias da data_instalacao, sem ação manual.

create table if not exists public.equipamento_componentes (
  id uuid primary key default gen_random_uuid(),
  equipamento_id uuid not null references public.equipamentos(id) on delete cascade,
  tipo text not null default 'outro' check (tipo in
    ('processador','placa_mae','memoria_ram','armazenamento','placa_video',
     'fonte','gabinete','ventoinhas','cooler','bateria','tela','outro')),
  marca text not null default '',
  modelo text not null default '',
  -- Campos específicos por tipo (ex.: processador: geracao/frequencia/nucleos_threads;
  -- placa_mae: socket/chipset/slots_ram/formato; memoria_ram: capacidade/tipo_ddr/frequencia).
  specs jsonb not null default '{}'::jsonb,
  especificacoes text not null default '',
  quantidade int not null default 1 check (quantidade > 0),
  numero_serie text not null default '',
  observacoes text not null default '',
  condicao text not null default 'usado' check (condicao in ('novo','usado')),
  data_instalacao date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Se a tabela já existia de uma rodada parcial, garante as colunas.
alter table public.equipamento_componentes
  add column if not exists marca text not null default '',
  add column if not exists modelo text not null default '',
  add column if not exists specs jsonb not null default '{}'::jsonb,
  add column if not exists especificacoes text not null default '',
  add column if not exists quantidade int not null default 1,
  add column if not exists numero_serie text not null default '',
  add column if not exists observacoes text not null default '',
  add column if not exists condicao text not null default 'usado',
  add column if not exists data_instalacao date not null default current_date,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_componentes_equipamento
  on public.equipamento_componentes (equipamento_id, tipo);

-- Condição efetiva: novo vira usado a partir de 30 dias da instalação/cadastro.
create or replace function public.condicao_efetiva_componente(p_condicao text, p_data date)
returns text
language sql stable set search_path = public as $$
  select case
    when p_condicao = 'novo' and p_data is not null
         and current_date - p_data < 30 then 'novo'
    else 'usado'
  end
$$;
revoke execute on function public.condicao_efetiva_componente(text, date) from public, anon;
grant execute on function public.condicao_efetiva_componente(text, date) to authenticated;

create or replace view public.equipamento_componentes_detalhe
with (security_invoker = true) as
select c.*,
       public.condicao_efetiva_componente(c.condicao, c.data_instalacao) as condicao_efetiva,
       case when c.condicao = 'novo'
            then greatest(0, 30 - (current_date - c.data_instalacao))
            else 0 end as dias_para_usado
from public.equipamento_componentes c;

create or replace function public.brgtech_touch_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists trg_componentes_updated_at on public.equipamento_componentes;
create trigger trg_componentes_updated_at before update on public.equipamento_componentes
  for each row execute function public.brgtech_touch_updated_at();

alter table public.equipamento_componentes enable row level security;
drop policy if exists "aprovado gerencia" on public.equipamento_componentes;
create policy "aprovado gerencia" on public.equipamento_componentes
  for all to authenticated
  using (public.is_aprovado(auth.uid()))
  with check (public.is_aprovado(auth.uid()));
