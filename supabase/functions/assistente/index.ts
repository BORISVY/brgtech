// BRG Tech — assistente por áudio/texto (Muse executando ações no sistema).
//
// Segurança:
// - Exige o segredo BRGTECH_ASSISTENTE_TOKEN (secrets do Supabase/Lovable
//   Cloud) no header "x-brgtech-token". Sem ele, ou errado: 401.
// - A service role só é usada aqui dentro, no servidor. Nunca vai para o
//   front, para o GitHub nem para o chat.
// - verify_jwt = false no config.toml porque a autenticação é o token acima
//   (quem chama é o Muse, não um usuário logado no navegador).
// - Toda ação é registrada em public.assistente_acoes (auditoria) e aceita
//   idempotency_key para não duplicar gravação em caso de repetição.
// - Esta função NUNCA envia WhatsApp nem mensagem a cliente. Só grava/lê dados.

import { createClient } from "jsr:@supabase/supabase-js@2";
import {
  ErroValidacao, telefoneComparavel, validarAtualizarStatus, validarBuscarClientes,
  validarCliente, validarComponentes, validarEquipamento, validarFinanceiro,
  validarListarOrdens, validarMarcarChecklist, validarOrcamento, validarPedido,
} from "./logica.ts";

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), {
    status, headers: { "Content-Type": "application/json; charset=utf-8" },
  });

// Comparação em tempo constante via SHA-256 dos dois lados.
async function tokenConfere(recebido: string, esperado: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(recebido)),
    crypto.subtle.digest("SHA-256", enc.encode(esperado)),
  ]);
  const va = new Uint8Array(a), vb = new Uint8Array(b);
  let dif = 0;
  for (let i = 0; i < va.length; i++) dif |= va[i] ^ vb[i];
  return dif === 0;
}

type Db = ReturnType<typeof createClient>;

async function resolverOrdem(db: Db, ref: { ordem_id: string | null; numero: number | null }) {
  const q = db.from("ordens")
    .select("id, numero, cliente_id, equipamento_id, status, total, tem_formatacao, backup_status, urgente, prazo_dias");
  const { data, error } = ref.ordem_id
    ? await q.eq("id", ref.ordem_id).maybeSingle()
    : await q.eq("numero", ref.numero).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new ErroValidacao("Ordem não encontrada.");
  return data;
}

async function executar(db: Db, acao: string, dados: Record<string, unknown>) {
  switch (acao) {
    case "ping":
      return { mensagem: "Assistente BRG Tech no ar." };

    case "buscar_clientes": {
      const { termo, limite } = validarBuscarClientes(dados);
      let q = db.from("clientes")
        .select("id, nome, whatsapp, endereco, observacoes, equipamentos(id, tipo, marca_modelo, numero_serie)")
        .order("nome").limit(limite);
      if (termo) {
        const seguro = termo.replace(/[%_,()]/g, " ").trim();
        const digitos = termo.replace(/\D/g, "");
        q = digitos.length >= 4
          ? q.or(`nome.ilike.%${seguro}%,whatsapp.ilike.%${digitos}%`)
          : q.ilike("nome", `%${seguro}%`);
      }
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return { clientes: data ?? [] };
    }

    case "cadastrar_cliente": {
      const c = validarCliente(dados);
      const fone = telefoneComparavel(c.whatsapp);
      if (fone && !c.permitir_duplicado) {
        const { data: existentes, error } = await db.from("clientes")
          .select("id, nome, whatsapp, endereco, observacoes").neq("whatsapp", "");
        if (error) throw new Error(error.message);
        const mesmo = (existentes ?? []).find(
          (e: { whatsapp: string }) => telefoneComparavel(e.whatsapp) === fone);
        if (mesmo)
          return { cliente: mesmo, ja_existia: true,
            aviso: "Já havia um cliente com esse WhatsApp; nada foi duplicado." };
      }
      const { permitir_duplicado: _ignora, ...linha } = c;
      const { data, error } = await db.from("clientes").insert(linha)
        .select("id, nome, whatsapp, endereco, observacoes").single();
      if (error) throw new Error(error.message);
      return { cliente: data, ja_existia: false };
    }

    case "cadastrar_equipamento": {
      const eq = validarEquipamento(dados);
      const { data: cliente, error: e1 } = await db.from("clientes")
        .select("id, nome").eq("id", eq.cliente_id).maybeSingle();
      if (e1) throw new Error(e1.message);
      if (!cliente) throw new ErroValidacao("Cliente não encontrado.");
      const { data, error } = await db.from("equipamentos").insert(eq)
        .select("id, cliente_id, tipo, marca_modelo, numero_serie, observacoes").single();
      if (error) throw new Error(error.message);
      return { equipamento: data, cliente };
    }

    case "cadastrar_componentes": {
      const { equipamento_id, componentes } = validarComponentes(dados);
      const { data: eq, error: e1 } = await db.from("equipamentos")
        .select("id, tipo, marca_modelo").eq("id", equipamento_id).maybeSingle();
      if (e1) throw new Error(e1.message);
      if (!eq) throw new ErroValidacao("Equipamento não encontrado.");
      const linhas = componentes.map((c) => {
        const { data_instalacao, ...resto } = c;
        return data_instalacao ? { ...resto, data_instalacao } : resto;
      });
      const { data, error } = await db.from("equipamento_componentes").insert(linhas)
        .select("id, tipo, marca, modelo, quantidade, condicao, data_instalacao");
      if (error) throw new Error(error.message);
      return { equipamento: eq, componentes: data ?? [] };
    }

    case "criar_orcamento": {
      const { ordem, itens } = validarOrcamento(dados);
      const { data: cliente, error: e1 } = await db.from("clientes")
        .select("id, nome, whatsapp").eq("id", ordem.cliente_id).maybeSingle();
      if (e1) throw new Error(e1.message);
      if (!cliente) throw new ErroValidacao("Cliente não encontrado.");
      if (ordem.equipamento_id) {
        const { data: eq, error: e2 } = await db.from("equipamentos")
          .select("id, cliente_id, tipo, marca_modelo").eq("id", ordem.equipamento_id).maybeSingle();
        if (e2) throw new Error(e2.message);
        if (!eq) throw new ErroValidacao("Equipamento não encontrado.");
        if (eq.cliente_id !== ordem.cliente_id)
          throw new ErroValidacao("Esse equipamento é de outro cliente.");
      }
      const { data: criada, error } = await db.from("ordens").insert(ordem)
        .select("id, numero, status, total, prazo_dias, urgente, backup_status, tem_formatacao, validade_orcamento")
        .single();
      if (error) throw new Error(error.message);
      if (itens.length) {
        const { error: eItens } = await db.from("ordem_itens")
          .insert(itens.map((i) => ({ ...i, ordem_id: criada.id })));
        if (eItens) { // desfaz a ordem para não deixar orçamento pela metade
          await db.from("ordens").delete().eq("id", criada.id);
          throw new Error(`Itens não gravados, orçamento desfeito: ${eItens.message}`);
        }
      }
      const { data: checklist } = await db.from("checklist_itens")
        .select("id, titulo, feito, posicao").eq("ordem_id", criada.id).order("posicao");
      return { ordem: criada, cliente, itens_gravados: itens.length, checklist: checklist ?? [] };
    }

    case "listar_ordens": {
      const { status, limite } = validarListarOrdens(dados);
      let q = db.from("ordens")
        .select("id, numero, status, total, urgente, prazo_dias, created_at, clientes(nome, whatsapp), equipamentos(tipo, marca_modelo)")
        .order("created_at", { ascending: false }).limit(limite);
      if (status) q = q.eq("status", status);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return { ordens: data ?? [] };
    }

    case "atualizar_status": {
      const v = validarAtualizarStatus(dados);
      const ordem = await resolverOrdem(db, v);
      const { data, error } = await db.from("ordens")
        .update({ status: v.status }).eq("id", ordem.id)
        .select("id, numero, status, total, entregue_em").single();
      if (error) throw new ErroValidacao(error.message); // ex.: trava de backup
      return { ordem: data, status_anterior: ordem.status };
    }

    case "marcar_checklist": {
      const v = validarMarcarChecklist(dados);
      const ordem = await resolverOrdem(db, v);
      const { data: itens, error: e1 } = await db.from("checklist_itens")
        .select("id, titulo, feito, posicao").eq("ordem_id", ordem.id).order("posicao");
      if (e1) throw new Error(e1.message);
      const alvo = v.item_id
        ? (itens ?? []).find((i: { id: string }) => i.id === v.item_id)
        : (itens ?? []).find((i: { titulo: string }) =>
            i.titulo.toLowerCase().includes(v.titulo_contem.toLowerCase()));
      if (!alvo)
        throw new ErroValidacao(
          `Item do checklist não encontrado na ordem nº ${ordem.numero}. Itens: ` +
          (itens ?? []).map((i: { titulo: string }) => i.titulo).join(" | "));
      const { data, error } = await db.from("checklist_itens")
        .update({ feito: v.feito }).eq("id", alvo.id)
        .select("id, titulo, feito").single();
      if (error) throw new Error(error.message);
      const feitos = (itens ?? []).filter((i: { id: string; feito: boolean }) =>
        i.id === alvo.id ? v.feito : i.feito).length;
      return { ordem_numero: ordem.numero, item: data,
        progresso: `${feitos}/${(itens ?? []).length}` };
    }

    case "lancar_financeiro": {
      const f = validarFinanceiro(dados);
      let ordem_id: string | null = null, ordem_numero: number | null = null;
      if (f.ordem_ref) {
        const ordem = await resolverOrdem(db, f.ordem_ref);
        ordem_id = ordem.id; ordem_numero = ordem.numero;
      }
      const { ordem_ref: _ignora, ...linha } = f;
      const { data, error } = await db.from("financeiro")
        .insert({ ...linha, ordem_id })
        .select("id, tipo, descricao, valor, forma_pagamento, status, vencimento, pago_em").single();
      if (error) throw new Error(error.message);
      return { lancamento: data, ordem_numero };
    }

    case "resumo": {
      const [ordens, financeiro] = await Promise.all([
        db.from("ordens").select("numero, status, total, urgente, clientes(nome)")
          .order("created_at", { ascending: false }).limit(200),
        db.from("financeiro").select("tipo, valor, status, pago_em, vencimento, created_at")
          .limit(1000),
      ]);
      if (ordens.error) throw new Error(ordens.error.message);
      if (financeiro.error) throw new Error(financeiro.error.message);
      const os = ordens.data ?? [], fs = financeiro.data ?? [];
      const abertas = os.filter((o: { status: string }) =>
        !["entregue", "cancelado"].includes(o.status));
      const mesAtual = new Date().toISOString().slice(0, 7);
      const soma = (lista: { valor: number }[]) =>
        Math.round(lista.reduce((s, x) => s + Number(x.valor), 0) * 100) / 100;
      return {
        ordens_abertas: abertas.length,
        orcamentos_aguardando_aprovacao: os.filter((o: { status: string }) => o.status === "orcamento_enviado").length,
        aguardando_peca: os.filter((o: { status: string }) => o.status === "aguardando_peca").length,
        em_manutencao: os.filter((o: { status: string }) => o.status === "em_manutencao").length,
        prontos_para_retirada: os.filter((o: { status: string }) => o.status === "pronto")
          .map((o: { numero: number; total: number; clientes?: { nome: string } }) =>
            ({ numero: o.numero, cliente: o.clientes?.nome ?? "", total: o.total })),
        urgentes_abertas: abertas.filter((o: { urgente: boolean }) => o.urgente).length,
        a_receber: soma(fs.filter((f: { tipo: string; status: string }) =>
          f.tipo === "entrada" && f.status === "pendente")),
        a_pagar: soma(fs.filter((f: { tipo: string; status: string }) =>
          f.tipo === "saida" && f.status === "pendente")),
        recebido_no_mes: soma(fs.filter((f: { tipo: string; status: string; pago_em?: string; created_at: string }) =>
          f.tipo === "entrada" && f.status === "pago" &&
          (f.pago_em ?? f.created_at).slice(0, 7) === mesAtual)),
        ultimas_ordens: os.slice(0, 10).map((o: { numero: number; status: string; total: number; clientes?: { nome: string } }) =>
          ({ numero: o.numero, status: o.status, cliente: o.clientes?.nome ?? "", total: o.total })),
      };
    }

    default:
      throw new ErroValidacao(`Ação desconhecida: ${acao}`);
  }
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST")
    return json({ ok: false, erro: "Use POST com JSON { acao, dados }." }, 405);

  const esperado = Deno.env.get("BRGTECH_ASSISTENTE_TOKEN") ?? "";
  if (esperado.length < 32)
    return json({ ok: false, erro: "Assistente não configurado: falta o segredo BRGTECH_ASSISTENTE_TOKEN (mínimo 32 caracteres) nos secrets do Supabase." }, 503);
  const recebido = req.headers.get("x-brgtech-token") ??
    (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!recebido || !(await tokenConfere(recebido, esperado)))
    return json({ ok: false, erro: "Token inválido ou ausente." }, 401);

  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRole = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !serviceRole)
    return json({ ok: false, erro: "SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY ausentes no ambiente da função." }, 503);
  const db = createClient(url, serviceRole, { auth: { persistSession: false } });

  let pedido;
  try {
    pedido = validarPedido(await req.json());
  } catch (e) {
    return json({ ok: false, erro: e instanceof Error ? e.message : "JSON inválido." }, 400);
  }
  const { acao, dados, idempotencyKey } = pedido;

  // Idempotência + auditoria: a chave reserva a ação antes de executar.
  let auditoriaId: string | null = null;
  if (idempotencyKey) {
    const { data: anterior } = await db.from("assistente_acoes")
      .select("id, status, resultado").eq("idempotency_key", idempotencyKey).maybeSingle();
    if (anterior?.status === "concluida")
      return json({ ok: true, acao, repetida: true, resultado: anterior.resultado });
    if (anterior?.status === "processando")
      return json({ ok: false, erro: "Essa mesma requisição ainda está processando; aguarde e consulte antes de repetir." }, 409);
  }
  const { data: registro, error: eAuditoria } = await db.from("assistente_acoes")
    .insert({ acao, idempotency_key: idempotencyKey, payload: dados, status: "processando" })
    .select("id").single();
  if (eAuditoria)
    return json({ ok: false, erro: `Auditoria indisponível (rode o SQL do assistente): ${eAuditoria.message}` }, 503);
  auditoriaId = registro.id;

  try {
    const resultado = await executar(db, acao, dados);
    await db.from("assistente_acoes")
      .update({ status: "concluida", resultado }).eq("id", auditoriaId);
    return json({ ok: true, acao, resultado });
  } catch (e) {
    const mensagem = e instanceof Error ? e.message : "Erro inesperado.";
    await db.from("assistente_acoes")
      .update({ status: "erro", resultado: { erro: mensagem } }).eq("id", auditoriaId);
    return json({ ok: false, acao, erro: mensagem },
      e instanceof ErroValidacao ? e.status : 500);
  }
});

