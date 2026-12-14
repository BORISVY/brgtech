-- BRG Tech — checklist enxuto (8 itens essenciais) para orçamentos novos.
-- Idempotente: só substitui a função de seed. Ordens já criadas mantêm
-- o checklist que já têm (inclusive as antigas com 15 itens).
create or replace function public.seed_checklist() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.checklist_itens (ordem_id, titulo, posicao) values
    (new.id,'Backup confirmado (precisa / feito / não precisa)',1),
    (new.id,'Prazo e urgência definidos com o cliente',2),
    (new.id,'Senha e acessórios recebidos',3),
    (new.id,'Fotos de entrada tiradas',4),
    (new.id,'Diagnóstico feito e orçamento aprovado',5),
    (new.id,'Serviço executado e testes finais feitos',6),
    (new.id,'Fotos de saída tiradas',7),
    (new.id,'Cliente avisado e pagamento combinado/recebido',8);
  return new;
end $$;
drop trigger if exists trg_seed_checklist on public.ordens;
create trigger trg_seed_checklist after insert on public.ordens
  for each row execute function public.seed_checklist();
