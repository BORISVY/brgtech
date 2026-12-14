// Lógica pura de validação da função "assistente" (sem imports de Deno,
// para poder ser testada com node --test em tests/assistente.test.mjs).
// A função index.ts só autentica, chama estas validações e grava no banco
// com a service role. Nenhum segredo mora aqui.

export class ErroValidacao extends Error {
  status = 400;
}

export const ACOES = [
  "ping",
  "buscar_clientes",
  "cadastrar_cliente",
  "cadastrar_equipamento",
  "cadastrar_componentes",
  "criar_orcamento",
  "listar_ordens",
  "atualizar_status",
  "marcar_checklist",
  "lancar_financeiro",
  "resumo",
] as const;
export type Acao = (typeof ACOES)[number];

export const STATUS_ORDEM = [
  "orcamento_enviado", "aprovado", "aguardando_peca", "em_manutencao",
  "pronto", "entregue", "cancelado",
] as const;
export const BACKUP_STATUS = [
  "pendente", "precisa_backup", "backup_feito", "nao_precisa", "autorizou_apagar",
] as const;
export const TIPOS_COMPONENTE = [
  "processador", "placa_mae", "memoria_ram", "armazenamento", "placa_video",
  "fonte", "gabinete", "ventoinhas", "cooler", "bateria", "tela", "outro",
] as const;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

function obj(v: unknown, campo: string): Record<string, unknown> {
  if (!v || typeof v !== "object" || Array.isArray(v))
    throw new ErroValidacao(`"${campo}" precisa ser um objeto JSON.`);
  return v as Record<string, unknown>;
}
function texto(v: unknown, campo: string, max: number, obrigatorio = false): string {
  if (v === undefined || v === null) {
    if (obrigatorio) throw new ErroValidacao(`"${campo}" é obrigatório.`);
    return "";
  }
  if (typeof v !== "string") throw new ErroValidacao(`"${campo}" precisa ser texto.`);
  const t = v.trim();
  if (obrigatorio && !t) throw new ErroValidacao(`"${campo}" é obrigatório.`);
  if (t.length > max) throw new ErroValidacao(`"${campo}" passou de ${max} caracteres.`);
  return t;
}
function numero(v: unknown, campo: string, min: number, max: number, padrao?: number): number {
  if (v === undefined || v === null) {
    if (padrao !== undefined) return padrao;
    throw new ErroValidacao(`"${campo}" é obrigatório.`);
  }
  const n = typeof v === "string" ? Number(v.replace(",", ".")) : v;
  if (typeof n !== "number" || !Number.isFinite(n) || n < min || n > max)
    throw new ErroValidacao(`"${campo}" precisa ser um número entre ${min} e ${max}.`);
  return Math.round(n * 100) / 100;
}
function inteiro(v: unknown, campo: string, min: number, max: number, padrao?: number): number {
  const n = numero(v, campo, min, max, padrao);
  if (!Number.isInteger(n)) throw new ErroValidacao(`"${campo}" precisa ser inteiro.`);
  return n;
}
function booleano(v: unknown, campo: string, padrao = false): boolean {
  if (v === undefined || v === null) return padrao;
  if (typeof v !== "boolean") throw new ErroValidacao(`"${campo}" precisa ser true/false.`);
  return v;
}
function umDe<T extends readonly string[]>(v: unknown, campo: string, opcoes: T, padrao?: T[number]): T[number] {
  if ((v === undefined || v === null) && padrao !== undefined) return padrao;
  if (typeof v !== "string" || !(opcoes as readonly string[]).includes(v))
    throw new ErroValidacao(`"${campo}" precisa ser um de: ${opcoes.join(", ")}.`);
  return v as T[number];
}
function uuid(v: unknown, campo: string, obrigatorio = true): string | null {
  if (v === undefined || v === null || v === "") {
    if (obrigatorio) throw new ErroValidacao(`"${campo}" é obrigatório.`);
    return null;
  }
  if (typeof v !== "string" || !UUID_RE.test(v))
    throw new ErroValidacao(`"${campo}" precisa ser um UUID válido.`);
  return v;
}
function data(v: unknown, campo: string): string | null {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v !== "string" || !DATA_RE.test(v) || Number.isNaN(Date.parse(v + "T00:00:00Z")))
    throw new ErroValidacao(`"${campo}" precisa ser uma data AAAA-MM-DD.`);
  return v;
}

/** Telefone só com dígitos, sem o 55 do Brasil — para comparar duplicados. */
export function telefoneComparavel(t: string): string {
  const d = (t || "").replace(/\D/g, "");
  return d.startsWith("55") && d.length >= 12 ? d.slice(2) : d;
}

export interface Pedido { acao: Acao; dados: Record<string, unknown>; idempotencyKey: string | null }

export function validarPedido(corpo: unknown): Pedido {
  const c = obj(corpo, "corpo");
  const acao = umDe(c.acao, "acao", ACOES);
  const dados = c.dados === undefined ? {} : obj(c.dados, "dados");
  let idempotencyKey: string | null = null;
  if (c.idempotency_key !== undefined && c.idempotency_key !== null) {
    idempotencyKey = texto(c.idempotency_key, "idempotency_key", 120, true);
    if (!/^[A-Za-z0-9._:-]+$/.test(idempotencyKey))
      throw new ErroValidacao(`"idempotency_key" só aceita letras, números e . _ : -`);
  }
  return { acao, dados, idempotencyKey };
}

export const validarBuscarClientes = (d: Record<string, unknown>) => ({
  termo: texto(d.termo, "termo", 120),
  limite: inteiro(d.limite, "limite", 1, 50, 20),
});

export const validarCliente = (d: Record<string, unknown>) => ({
  nome: texto(d.nome, "nome", 160, true),
  whatsapp: texto(d.whatsapp, "whatsapp", 30),
  endereco: texto(d.endereco, "endereco", 300),
  observacoes: texto(d.observacoes, "observacoes", 1000),
  permitir_duplicado: booleano(d.permitir_duplicado, "permitir_duplicado"),
});

export const validarEquipamento = (d: Record<string, unknown>) => ({
  cliente_id: uuid(d.cliente_id, "cliente_id") as string,
  tipo: umDe(d.tipo, "tipo", ["computador", "notebook"] as const, "notebook"),
  marca_modelo: texto(d.marca_modelo, "marca_modelo", 160),
  numero_serie: texto(d.numero_serie, "numero_serie", 80),
  observacoes: texto(d.observacoes, "observacoes", 1000),
});

function validarSpecs(v: unknown): Record<string, string> {
  if (v === undefined || v === null) return {};
  const o = obj(v, "specs");
  const saida: Record<string, string> = {};
  for (const [k, valor] of Object.entries(o)) {
    if (!/^[a-z0-9_]{1,40}$/.test(k))
      throw new ErroValidacao(`Chave de specs inválida: "${k}".`);
    saida[k] = texto(valor, `specs.${k}`, 200);
  }
  if (Object.keys(saida).length > 20) throw new ErroValidacao("specs com itens demais (máx. 20).");
  return saida;
}

export function validarComponentes(d: Record<string, unknown>) {
  const equipamento_id = uuid(d.equipamento_id, "equipamento_id") as string;
  if (!Array.isArray(d.componentes) || d.componentes.length === 0 || d.componentes.length > 50)
    throw new ErroValidacao(`"componentes" precisa ser uma lista de 1 a 50 itens.`);
  const componentes = d.componentes.map((bruto, i) => {
    const c = obj(bruto, `componentes[${i}]`);
    return {
      equipamento_id,
      tipo: umDe(c.tipo, `componentes[${i}].tipo`, TIPOS_COMPONENTE, "outro"),
      marca: texto(c.marca, "marca", 120),
      modelo: texto(c.modelo, "modelo", 160),
      specs: validarSpecs(c.specs),
      especificacoes: texto(c.especificacoes, "especificacoes", 1000),
      quantidade: inteiro(c.quantidade, "quantidade", 1, 999, 1),
      numero_serie: texto(c.numero_serie, "numero_serie", 80),
      observacoes: texto(c.observacoes, "observacoes", 1000),
      condicao: umDe(c.condicao, "condicao", ["novo", "usado"] as const, "usado"),
      data_instalacao: data(c.data_instalacao, "data_instalacao") ?? undefined,
    };
  });
  return { equipamento_id, componentes };
}

export function validarOrcamento(d: Record<string, unknown>) {
  const itensBrutos = d.itens === undefined ? [] : d.itens;
  if (!Array.isArray(itensBrutos) || itensBrutos.length > 50)
    throw new ErroValidacao(`"itens" precisa ser uma lista de até 50 itens.`);
  const itens = itensBrutos.map((bruto, i) => {
    const it = obj(bruto, `itens[${i}]`);
    return {
      tipo: umDe(it.tipo, `itens[${i}].tipo`, ["servico", "peca"] as const, "servico"),
      descricao: texto(it.descricao, `itens[${i}].descricao`, 300, true),
      quantidade: numero(it.quantidade, "quantidade", 0.01, 999, 1),
      custo: numero(it.custo, "custo", 0, 1_000_000, 0),
      valor_venda: numero(it.valor_venda, "valor_venda", 0, 1_000_000, 0),
    };
  });
  const mao_obra = numero(d.mao_obra, "mao_obra", 0, 1_000_000, 0);
  const desconto = numero(d.desconto, "desconto", 0, 1_000_000, 0);
  const total = Math.max(0,
    Math.round((itens.reduce((s, i) => s + i.quantidade * i.valor_venda, 0) + mao_obra - desconto) * 100) / 100);
  return {
    ordem: {
      cliente_id: uuid(d.cliente_id, "cliente_id") as string,
      equipamento_id: uuid(d.equipamento_id, "equipamento_id", false),
      status: umDe(d.status, "status", STATUS_ORDEM, "orcamento_enviado"),
      problema: texto(d.problema, "problema", 2000),
      diagnostico: texto(d.diagnostico, "diagnostico", 2000),
      mao_obra, desconto, total,
      prazo_dias: d.prazo_dias === undefined || d.prazo_dias === null
        ? null : inteiro(d.prazo_dias, "prazo_dias", 0, 365),
      validade_orcamento: data(d.validade_orcamento, "validade_orcamento"),
      data_prevista: data(d.data_prevista, "data_prevista"),
      urgente: booleano(d.urgente, "urgente"),
      tem_formatacao: booleano(d.tem_formatacao, "tem_formatacao"),
      backup_status: umDe(d.backup_status, "backup_status", BACKUP_STATUS, "pendente"),
      senha_equipamento: texto(d.senha_equipamento, "senha_equipamento", 200),
      acessorios: texto(d.acessorios, "acessorios", 500),
      observacoes: texto(d.observacoes, "observacoes", 2000),
    },
    itens,
  };
}

/** Referência a uma ordem: por id (UUID) ou por número (o que o João fala). */
export function validarRefOrdem(d: Record<string, unknown>) {
  const ordem_id = uuid(d.ordem_id, "ordem_id", false);
  const numero = d.numero === undefined || d.numero === null
    ? null : inteiro(d.numero, "numero", 1, 10_000_000);
  if (!ordem_id && numero === null)
    throw new ErroValidacao(`Informe "ordem_id" ou "numero" da ordem.`);
  return { ordem_id, numero };
}

export const validarAtualizarStatus = (d: Record<string, unknown>) => ({
  ...validarRefOrdem(d),
  status: umDe(d.status, "status", STATUS_ORDEM),
});

export const validarMarcarChecklist = (d: Record<string, unknown>) => {
  const item_id = uuid(d.item_id, "item_id", false);
  const titulo_contem = texto(d.titulo_contem, "titulo_contem", 200);
  if (!item_id && !titulo_contem)
    throw new ErroValidacao(`Informe "item_id" ou "titulo_contem" do item do checklist.`);
  return { ...validarRefOrdem(d), item_id, titulo_contem, feito: booleano(d.feito, "feito", true) };
};

export const validarFinanceiro = (d: Record<string, unknown>) => {
  const temRef = d.ordem_id !== undefined || d.numero !== undefined;
  return {
    ordem_ref: temRef ? validarRefOrdem(d) : null,
    tipo: umDe(d.tipo, "tipo", ["entrada", "saida"] as const),
    descricao: texto(d.descricao, "descricao", 300, true),
    valor: numero(d.valor, "valor", 0.01, 1_000_000),
    forma_pagamento: umDe(d.forma_pagamento, "forma_pagamento",
      ["pix", "dinheiro", "cartao"] as const, "pix"),
    status: umDe(d.status, "status", ["pago", "pendente"] as const, "pendente"),
    vencimento: data(d.vencimento, "vencimento"),
    pago_em: data(d.pago_em, "pago_em"),
  };
};

export const validarListarOrdens = (d: Record<string, unknown>) => ({
  status: d.status === undefined || d.status === null
    ? null : umDe(d.status, "status", STATUS_ORDEM),
  limite: inteiro(d.limite, "limite", 1, 50, 20),
});
