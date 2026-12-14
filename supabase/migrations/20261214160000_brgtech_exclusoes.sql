-- BRG Tech — exclusão permanente apenas de orçamento de teste/cancelado.
-- SQL incremental e idempotente. Rode no SQL Editor do Supabase/Lovable Cloud.
--
-- A interface já pede confirmação e limpa financeiro, pedidos de peças e
-- arquivos de fotos ligados à ordem. Itens, checklist e registros de fotos
-- são apagados em cascata pelas chaves estrangeiras existentes.
-- Ordem aprovada/em andamento precisa ser cancelada antes. Ordem entregue
-- continua sendo histórico e nunca pode ser apagada por esta policy.

drop policy if exists "aprovado exclui orcamento teste ou cancelado" on public.ordens;
create policy "aprovado exclui orcamento teste ou cancelado"
  on public.ordens
  for delete
  to authenticated
  using (
    public.is_aprovado(auth.uid())
    and status in ('orcamento_enviado', 'cancelado')
  );
