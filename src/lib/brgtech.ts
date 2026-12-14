export const WHATSAPP_JOAO = "17 99673-6064";
export const STATUS_ORDEM = [
  ["orcamento_enviado","Orçamento enviado"],["aprovado","Aprovado"],
  ["aguardando_peca","Aguardando peça"],["em_manutencao","Em manutenção"],
  ["pronto","Pronto para retirada"],["entregue","Entregue"],["cancelado","Cancelado"],
] as const;
export type StatusOrdem = (typeof STATUS_ORDEM)[number][0];
export const statusLabel = (s: string) => STATUS_ORDEM.find(([v]) => v === s)?.[1] ?? s;
export const BACKUP_OPCOES = [
  ["pendente","Ainda não confirmado"],["precisa_backup","Precisa de backup"],
  ["backup_feito","Backup feito"],["nao_precisa","Não precisa de backup"],
  ["autorizou_apagar","Cliente autorizou apagar"],
] as const;
export const backupResolvido = (b: string) =>
  ["backup_feito","nao_precisa","autorizou_apagar"].includes(b);
export function podeAvancar(o: { tem_formatacao: boolean; backup_status: string }, novo: string) {
  if (o.tem_formatacao && !backupResolvido(o.backup_status) &&
      ["em_manutencao","pronto","entregue"].includes(novo))
    return "Confirme o backup antes de formatar: backup feito, não precisa ou cliente autorizou apagar.";
  return null;
}
export const SERVICOS_PADRAO = ["Limpeza completa","Troca de pasta térmica","Montagem",
  "Formatação e reinstalação de sistema","Instalação de novos componentes","Diagnóstico","Outro serviço"];
export const CHECKLIST_PADRAO = ["Confirmar se precisa de backup","Definir prazo com o cliente",
  "Verificar se é urgente","Anotar senha do equipamento","Conferir carregador e acessórios recebidos",
  "Conferir estado físico e tirar fotos de entrada","Fazer diagnóstico","Orçamento aprovado pelo cliente",
  "Peça pedida (se precisar)","Peça chegou (se precisar)","Executar o serviço","Testes finais feitos",
  "Tirar fotos de saída","Cliente avisado que está pronto","Pagamento recebido ou combinado"];
export const progressoChecklist = (itens: { feito: boolean }[]) =>
  itens.length ? Math.round((itens.filter(i => i.feito).length / itens.length) * 100) : 0;
export interface ItemOrdem { quantidade: number; custo: number; valor_venda: number }
export const totalOrdem = (itens: ItemOrdem[], maoObra: number, desconto: number) =>
  Math.max(0, itens.reduce((s,i) => s + i.quantidade * i.valor_venda, 0) + maoObra - desconto);
export const custoOrdem = (itens: ItemOrdem[]) =>
  itens.reduce((s,i) => s + i.quantidade * i.custo, 0);
export function normalizarTelefone(t: string) {
  const d = (t || "").replace(/\D/g, "");
  if (!d) return "";
  return d.startsWith("55") && d.length >= 12 ? d : "55" + d;
}
export const linkWhatsApp = (telefone: string, texto: string) =>
  `https://wa.me/${normalizarTelefone(telefone)}?text=${encodeURIComponent(texto)}`;
const brl = (v: number) => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
export function mensagensWhatsApp(o: {
  cliente: string; numero: number; equipamento?: string; total: number; prazoDias?: number | null;
}) {
  const eq = o.equipamento ? ` (${o.equipamento})` : "";
  const prazo = o.prazoDias ? ` Prazo estimado: ${o.prazoDias} dia(s).` : "";
  return {
    orcamento: `Olá, ${o.cliente}! Aqui é o João. O orçamento da ordem nº ${o.numero}${eq} ficou em ${brl(o.total)}.${prazo} Posso seguir com o serviço?`,
    recebido: `Olá, ${o.cliente}! Recebi seu equipamento${eq} e já registrei na ordem nº ${o.numero}. Te aviso por aqui de qualquer novidade.`,
    aguardandoPeca: `Olá, ${o.cliente}! Sua ordem nº ${o.numero}${eq} está aguardando a chegada de uma peça. Assim que chegar, sigo com o serviço e te aviso.`,
    pronto: `Olá, ${o.cliente}! Seu equipamento${eq} está pronto para retirada. Total: ${brl(o.total)}. Pode passar quando quiser, só me avisar.`,
    pagamento: `Olá, ${o.cliente}! Passando para lembrar do pagamento da ordem nº ${o.numero}, no valor de ${brl(o.total)}. Qualquer dúvida, me chama por aqui.`,
  };
}
