import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ErroValidacao, telefoneComparavel, validarAtualizarStatus, validarCliente,
  validarComponentes, validarFinanceiro, validarMarcarChecklist,
  validarOrcamento, validarPedido,
} from "../supabase/functions/assistente/logica.ts";

const UUID = "123e4567-e89b-12d3-a456-426614174000";

test("pedido exige ação conhecida e chave de idempotência segura", () => {
  assert.equal(validarPedido({ acao: "resumo" }).acao, "resumo");
  assert.equal(validarPedido({ acao: "ping", idempotency_key: "audio-1:x" }).idempotencyKey, "audio-1:x");
  assert.throws(() => validarPedido({ acao: "apagar_tudo" }), ErroValidacao);
  assert.throws(() => validarPedido({ acao: "ping", idempotency_key: "a b" }), ErroValidacao);
  assert.throws(() => validarPedido("resumo"), ErroValidacao);
});

test("telefone comparável ignora formatação e o 55", () => {
  assert.equal(telefoneComparavel("(17) 99673-6064"), "17996736064");
  assert.equal(telefoneComparavel("+55 17 99673-6064"), "17996736064");
  assert.equal(telefoneComparavel(""), "");
});

test("cliente exige nome e limita tamanhos", () => {
  const c = validarCliente({ nome: " Maria ", whatsapp: "17 99999-0000" });
  assert.equal(c.nome, "Maria");
  assert.equal(c.permitir_duplicado, false);
  assert.throws(() => validarCliente({ whatsapp: "123" }), ErroValidacao);
  assert.throws(() => validarCliente({ nome: "x".repeat(161) }), ErroValidacao);
});

test("componentes validam tipo, quantidade, condição e specs", () => {
  const { componentes } = validarComponentes({
    equipamento_id: UUID,
    componentes: [
      { tipo: "memoria_ram", marca: "Kingston", quantidade: 2, condicao: "novo",
        data_instalacao: "2026-12-14", specs: { capacidade: "8 GB", tipo_ddr: "DDR4" } },
      { tipo: "ventoinhas", quantidade: 3 },
    ],
  });
  assert.equal(componentes[0].quantidade, 2);
  assert.equal(componentes[1].condicao, "usado");
  assert.throws(() => validarComponentes({ equipamento_id: UUID, componentes: [] }), ErroValidacao);
  assert.throws(() => validarComponentes({ equipamento_id: "x", componentes: [{}] }), ErroValidacao);
  assert.throws(() => validarComponentes({ equipamento_id: UUID,
    componentes: [{ tipo: "turbina" }] }), ErroValidacao);
  assert.throws(() => validarComponentes({ equipamento_id: UUID,
    componentes: [{ quantidade: 0 }] }), ErroValidacao);
  assert.throws(() => validarComponentes({ equipamento_id: UUID,
    componentes: [{ specs: { "chave ruim": "x" } }] }), ErroValidacao);
});

test("orçamento calcula o total no servidor e valida enums", () => {
  const { ordem, itens } = validarOrcamento({
    cliente_id: UUID, problema: "Esquentando", mao_obra: 50, desconto: 10,
    prazo_dias: 3, urgente: true, tem_formatacao: true, backup_status: "precisa_backup",
    itens: [
      { tipo: "servico", descricao: "Limpeza completa", valor_venda: 120 },
      { tipo: "peca", descricao: "SSD 512 GB", quantidade: 2, custo: 200, valor_venda: 320 },
    ],
  });
  assert.equal(ordem.total, 120 + 640 + 50 - 10);
  assert.equal(ordem.status, "orcamento_enviado");
  assert.equal(itens.length, 2);
  assert.throws(() => validarOrcamento({ cliente_id: UUID, backup_status: "talvez" }), ErroValidacao);
  assert.throws(() => validarOrcamento({ cliente_id: UUID, mao_obra: -1 }), ErroValidacao);
  assert.throws(() => validarOrcamento({ problema: "sem cliente" }), ErroValidacao);
});

test("status, checklist e financeiro aceitam número da ordem falado", () => {
  assert.deepEqual(validarAtualizarStatus({ numero: 7, status: "pronto" }),
    { ordem_id: null, numero: 7, status: "pronto" });
  assert.throws(() => validarAtualizarStatus({ numero: 7, status: "voando" }), ErroValidacao);
  assert.throws(() => validarAtualizarStatus({ status: "pronto" }), ErroValidacao);
  const m = validarMarcarChecklist({ numero: 7, titulo_contem: "backup" });
  assert.equal(m.feito, true);
  assert.throws(() => validarMarcarChecklist({ numero: 7 }), ErroValidacao);
  const f = validarFinanceiro({ numero: 7, tipo: "entrada", descricao: "Limpeza", valor: "150,50" });
  assert.equal(f.valor, 150.5);
  assert.equal(f.forma_pagamento, "pix");
  assert.throws(() => validarFinanceiro({ tipo: "entrada", descricao: "x", valor: 0 }), ErroValidacao);
});
