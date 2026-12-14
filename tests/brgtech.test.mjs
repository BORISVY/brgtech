import assert from "node:assert/strict";
import { test } from "node:test";
import { totalOrdem, podeAvancar, progressoChecklist, CHECKLIST_PADRAO,
  normalizarTelefone, mensagensWhatsApp, statusLabel } from "../src/lib/brgtech.ts";
test("total soma itens, mão de obra e desconto", () => {
  assert.equal(totalOrdem([{quantidade:1,custo:100,valor_venda:180},{quantidade:2,custo:10,valor_venda:25}],120,20),330);
});
test("formatação trava sem backup resolvido", () => {
  assert.ok(podeAvancar({tem_formatacao:true,backup_status:"pendente"},"em_manutencao"));
  assert.equal(podeAvancar({tem_formatacao:true,backup_status:"backup_feito"},"pronto"),null);
  assert.equal(podeAvancar({tem_formatacao:false,backup_status:"pendente"},"pronto"),null);
});
test("checklist padrão e progresso", () => {
  assert.ok(CHECKLIST_PADRAO.some(t=>t.includes("backup")));
  assert.ok(CHECKLIST_PADRAO.some(t=>t.includes("urgente")));
  assert.equal(progressoChecklist([{feito:true},{feito:false}]),50);
});
test("telefone e mensagens de WhatsApp", () => {
  assert.equal(normalizarTelefone("(17) 99673-6064"),"5517996736064");
  const m = mensagensWhatsApp({cliente:"Maria",numero:7,total:250,prazoDias:3});
  assert.ok(m.orcamento.includes("R$") && m.orcamento.includes("7"));
  assert.ok(m.pronto.includes("pronto"));
});
test("rótulos de status", () => assert.equal(statusLabel("aguardando_peca"),"Aguardando peça"));
