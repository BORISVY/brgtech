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
// Exclusão permanente é só para orçamento ainda não aprovado ou já cancelado
// (ex.: teste). Ordem em andamento precisa ser cancelada antes; entregue é
// histórico e nunca pode ser apagada.
export const podeExcluirOrdem = (status: string) =>
  ["orcamento_enviado", "cancelado"].includes(status);
// Cliente com ordens não some junto: primeiro exclua os orçamentos de teste
// ou mantenha o cadastro para preservar o histórico.
export const podeExcluirCliente = (quantidadeOrdens: number) => quantidadeOrdens === 0;
export const SERVICOS_PADRAO = ["Limpeza completa","Troca de pasta térmica","Montagem",
  "Formatação e reinstalação de sistema","Instalação de novos componentes","Diagnóstico","Outro serviço"];
// Checklist enxuto (8 itens essenciais). Ordens antigas com os 15 itens
// anteriores continuam funcionando; o padrão novo vale para orçamentos novos
// (seed no banco atualizado pela migration 20261214140000) e para o botão
// "gerar checklist padrão".
export const CHECKLIST_PADRAO = [
  "Backup confirmado (precisa / feito / não precisa)",
  "Prazo e urgência definidos com o cliente",
  "Senha e acessórios recebidos",
  "Fotos de entrada tiradas",
  "Diagnóstico feito e orçamento aprovado",
  "Serviço executado e testes finais feitos",
  "Fotos de saída tiradas",
  "Cliente avisado e pagamento combinado/recebido",
];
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
// No computador, o wa.me cai na tela intermediária do api.whatsapp.com e pode
// tentar abrir o app de desktop. Direto no WhatsApp Web evita essa tela de
// erro; no celular, o wa.me abre o aplicativo normalmente.
export function linkWhatsAppAdaptativo(telefone: string, texto: string, userAgent = "") {
  const celular = /Android|iPhone|iPad|iPod|Mobile/i.test(userAgent);
  if (celular || !userAgent) return linkWhatsApp(telefone, texto);
  return `https://web.whatsapp.com/send?phone=${normalizarTelefone(telefone)}&text=${encodeURIComponent(texto)}`;
}
const brl = (v: number) => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
export function mensagensWhatsApp(o: {
  cliente: string; numero: number; equipamento?: string; total: number;
  prazoDias?: number | null; validade?: string | null;
}) {
  const eq = o.equipamento ? ` (${o.equipamento})` : "";
  const prazo = o.prazoDias ? `\n⏱ Prazo estimado: ${o.prazoDias} dia(s) após a aprovação.` : "";
  const validade = o.validade
    ? `\n📅 Orçamento válido até ${new Date(o.validade + "T00:00:00").toLocaleDateString("pt-BR")}.` : "";
  return {
    orcamento: `Olá, ${o.cliente}! Aqui é o João, da *BRG Tech* 🔧\n\nSegue o orçamento nº ${o.numero}${eq} em PDF, com todos os detalhes.\n💰 *Total: ${brl(o.total)}*${prazo}${validade}\n\nSe estiver tudo certo, é só responder *aprovado* por aqui que eu já começo o serviço. Qualquer dúvida, me chama!`,
    recebido: `Olá, ${o.cliente}! Aqui é o João, da *BRG Tech* 🔧\n\nRecebi seu equipamento${eq} e registrei na ordem nº ${o.numero}. Vou fazer o diagnóstico e te mando o orçamento por aqui antes de qualquer serviço.`,
    aguardandoPeca: `Olá, ${o.cliente}! Passando para atualizar sua ordem nº ${o.numero}${eq}: estamos aguardando a chegada de uma peça. Assim que ela chegar, sigo com o serviço e te aviso por aqui. Obrigado pela paciência! 🙏`,
    pronto: `Olá, ${o.cliente}! Boa notícia ✅ Seu equipamento${eq} está *pronto para retirada*.\n💰 Total: *${brl(o.total)}*\nPode passar quando quiser — só me avisar antes para eu deixar tudo separado. Obrigado pela confiança!`,
    pagamento: `Olá, ${o.cliente}! Aqui é o João, da BRG Tech. Passando só para lembrar do pagamento da ordem nº ${o.numero}, no valor de *${brl(o.total)}*. Se já tiver pago, desconsidera esta mensagem. Qualquer dúvida, me chama por aqui. 🙏`,
  };
}

// Compartilhamento nativo com arquivo (celular): permite escolher o WhatsApp
// do cliente já com o PDF anexado. Sem isso, o fluxo é baixar o PDF e abrir
// a conversa no wa.me para anexar manualmente — envio 100% automático
// exigiria a API oficial do WhatsApp (conta Meta) ou um servidor com GOWA.
export function podeCompartilharArquivo(
  nav: { share?: unknown; canShare?: (d: any) => boolean } | null | undefined,
  arquivo: unknown,
): boolean {
  try {
    return !!nav && typeof nav.share === "function" && typeof nav.canShare === "function" &&
      nav.canShare({ files: [arquivo] });
  } catch { return false; }
}

// ---- Componentes do equipamento ----
export interface CampoComponente { key: string; label: string; placeholder?: string }
export interface TipoComponente { value: string; label: string; campos: CampoComponente[] }
export const TIPOS_COMPONENTE: TipoComponente[] = [
  { value: "processador", label: "Processador", campos: [
    { key: "geracao", label: "Geração", placeholder: "Ex.: 12ª geração / Ryzen 5000" },
    { key: "frequencia", label: "Frequência", placeholder: "Ex.: 3,6 GHz (turbo 4,9 GHz)" },
    { key: "nucleos_threads", label: "Núcleos / threads", placeholder: "Ex.: 6 núcleos / 12 threads" },
  ]},
  { value: "placa_mae", label: "Placa-mãe", campos: [
    { key: "socket", label: "Socket", placeholder: "Ex.: LGA1700 / AM4 / AM5" },
    { key: "chipset", label: "Chipset", placeholder: "Ex.: B660 / B550" },
    { key: "slots_ram", label: "Slots de memória RAM", placeholder: "Ex.: 4 slots DDR4" },
    { key: "formato", label: "Formato", placeholder: "Ex.: ATX / Micro-ATX / Mini-ITX" },
  ]},
  { value: "memoria_ram", label: "Memória RAM", campos: [
    { key: "capacidade", label: "Capacidade por pente", placeholder: "Ex.: 8 GB / 16 GB" },
    { key: "tipo_ddr", label: "Tipo", placeholder: "Ex.: DDR4 / DDR5 / DDR3" },
    { key: "frequencia", label: "Frequência", placeholder: "Ex.: 3200 MHz" },
  ]},
  { value: "armazenamento", label: "Armazenamento (SSD/HD)", campos: [
    { key: "capacidade", label: "Capacidade", placeholder: "Ex.: 512 GB / 1 TB" },
    { key: "tipo_interface", label: "Tipo / interface", placeholder: "Ex.: SSD NVMe PCIe 4.0 / SSD SATA / HD" },
  ]},
  { value: "placa_video", label: "Placa de vídeo", campos: [
    { key: "memoria_vram", label: "Memória (VRAM)", placeholder: "Ex.: 8 GB GDDR6" },
    { key: "interface", label: "Interface", placeholder: "Ex.: PCIe x16" },
  ]},
  { value: "fonte", label: "Fonte", campos: [
    { key: "potencia", label: "Potência", placeholder: "Ex.: 650 W" },
    { key: "selo", label: "Selo / certificação", placeholder: "Ex.: 80 Plus Bronze" },
    { key: "modular", label: "Modular?", placeholder: "Ex.: modular / semi-modular / fixa" },
  ]},
  { value: "gabinete", label: "Gabinete", campos: [
    { key: "formato", label: "Formato", placeholder: "Ex.: Mid Tower ATX" },
    { key: "cor", label: "Cor", placeholder: "Ex.: preto" },
  ]},
  { value: "ventoinhas", label: "Ventoinhas / fans", campos: [
    { key: "tamanho", label: "Tamanho", placeholder: "Ex.: 120 mm / 140 mm" },
    { key: "iluminacao", label: "Iluminação", placeholder: "Ex.: RGB / sem LED" },
  ]},
  { value: "cooler", label: "Cooler / water cooler", campos: [
    { key: "tipo_cooler", label: "Tipo", placeholder: "Ex.: air cooler / water cooler" },
    { key: "tamanho", label: "Tamanho / radiador", placeholder: "Ex.: torre 120 mm / radiador 240 mm" },
  ]},
  { value: "bateria", label: "Bateria (notebook)", campos: [
    { key: "capacidade", label: "Capacidade", placeholder: "Ex.: 45 Wh / 3 células" },
    { key: "saude", label: "Saúde da bateria", placeholder: "Ex.: 85%" },
  ]},
  { value: "tela", label: "Tela (notebook)", campos: [
    { key: "tamanho", label: "Tamanho", placeholder: "Ex.: 15,6 polegadas" },
    { key: "resolucao", label: "Resolução / painel", placeholder: "Ex.: Full HD IPS 60 Hz" },
  ]},
  { value: "outro", label: "Outro componente", campos: [
    { key: "detalhe", label: "Detalhe", placeholder: "Ex.: placa de rede, leitor de cartão…" },
  ]},
];
export const tipoComponente = (v: string) =>
  TIPOS_COMPONENTE.find(t => t.value === v) ?? TIPOS_COMPONENTE[TIPOS_COMPONENTE.length - 1];
export const tipoComponenteLabel = (v: string) => tipoComponente(v).label;
export const camposComponente = (v: string) => tipoComponente(v).campos;

export interface Componente {
  tipo: string; marca?: string; modelo?: string;
  specs?: Record<string, string> | null; especificacoes?: string;
  quantidade?: number; numero_serie?: string; observacoes?: string;
  condicao: string; data_instalacao?: string | null;
}
export function resumoComponente(c: Componente): string {
  const specs = c.specs ?? {};
  const partes = camposComponente(c.tipo)
    .map(campo => specs[campo.key]?.trim() ? `${campo.label}: ${specs[campo.key].trim()}` : "")
    .filter(Boolean);
  // Specs de outro tipo (troca de tipo antiga) também aparecem, sem sumir.
  for (const [k, v] of Object.entries(specs))
    if (v?.trim() && !camposComponente(c.tipo).some(campo => campo.key === k))
      partes.push(`${k}: ${v.trim()}`);
  if (c.especificacoes?.trim()) partes.push(c.especificacoes.trim());
  return partes.join(" · ");
}

// Peça nova vira usada automaticamente a partir de 30 dias da instalação/cadastro.
export const DIAS_NOVO_PARA_USADO = 30;
const diaUTC = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
export function condicaoComponente(
  c: { condicao: string; data_instalacao?: string | null },
  hoje: Date = new Date(),
): { efetiva: "novo" | "usado"; diasRestantes: number; viraUsadoEm: string | null } {
  if (c.condicao !== "novo" || !c.data_instalacao)
    return { efetiva: "usado", diasRestantes: 0, viraUsadoEm: null };
  const [a, m, d] = c.data_instalacao.slice(0, 10).split("-").map(Number);
  if (!a || !m || !d) return { efetiva: "usado", diasRestantes: 0, viraUsadoEm: null };
  const instalacao = Date.UTC(a, m - 1, d);
  const dias = Math.floor((diaUTC(hoje) - instalacao) / 86_400_000);
  const vira = new Date(instalacao + DIAS_NOVO_PARA_USADO * 86_400_000);
  const viraUsadoEm = vira.toISOString().slice(0, 10);
  if (dias >= DIAS_NOVO_PARA_USADO)
    return { efetiva: "usado", diasRestantes: 0, viraUsadoEm };
  return { efetiva: "novo", diasRestantes: DIAS_NOVO_PARA_USADO - Math.max(0, dias), viraUsadoEm };
}
export function labelCondicao(c: { condicao: string; data_instalacao?: string | null }, hoje?: Date): string {
  const { efetiva, diasRestantes } = condicaoComponente(c, hoje);
  if (efetiva === "usado") return "Usado";
  return diasRestantes === 1 ? "Novo · vira usado amanhã" : `Novo · vira usado em ${diasRestantes} dias`;
}
