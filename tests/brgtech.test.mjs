import assert from "node:assert/strict";
import { test } from "node:test";
import { totalOrdem, podeAvancar, progressoChecklist, CHECKLIST_PADRAO,
  normalizarTelefone, mensagensWhatsApp, statusLabel, TIPOS_COMPONENTE, camposComponente,
  resumoComponente, condicaoComponente, labelCondicao } from "../src/lib/brgtech.ts";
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

test("tipos de componente têm campos específicos", () => {
  const valores = TIPOS_COMPONENTE.map(t => t.value);
  for (const v of ["processador","placa_mae","memoria_ram","armazenamento","placa_video",
                   "fonte","gabinete","ventoinhas","cooler","outro"])
    assert.ok(valores.includes(v), v);
  assert.ok(camposComponente("processador").some(c => c.key === "geracao"));
  assert.ok(camposComponente("processador").some(c => c.key === "frequencia"));
  assert.ok(camposComponente("placa_mae").some(c => c.key === "socket"));
  assert.ok(camposComponente("placa_mae").some(c => c.key === "slots_ram"));
  assert.ok(camposComponente("memoria_ram").some(c => c.key === "capacidade"));
  assert.ok(camposComponente("fonte").some(c => c.key === "potencia"));
});
test("resumo do componente junta specs e especificações livres", () => {
  const r = resumoComponente({ tipo: "processador", condicao: "novo",
    specs: { geracao: "12ª geração", frequencia: "3,6 GHz", nucleos_threads: "6/12" },
    especificacoes: "com cooler box" });
  assert.ok(r.includes("Geração: 12ª geração") && r.includes("3,6 GHz") && r.includes("cooler box"));
  assert.equal(resumoComponente({ tipo: "outro", condicao: "usado", specs: {} }), "");
});
test("novo vira usado automaticamente a partir de 30 dias", () => {
  const c = { condicao: "novo", data_instalacao: "2026-12-14" };
  assert.equal(condicaoComponente(c, new Date(2026, 11, 14)).efetiva, "novo");
  assert.equal(condicaoComponente(c, new Date(2026, 11, 14)).diasRestantes, 30);
  assert.equal(condicaoComponente(c, new Date(2027, 0, 12)).efetiva, "novo"); // 29 dias
  assert.equal(condicaoComponente(c, new Date(2027, 0, 12)).diasRestantes, 1);
  assert.equal(condicaoComponente(c, new Date(2027, 0, 13)).efetiva, "usado"); // 30 dias
  assert.equal(condicaoComponente(c, new Date(2027, 5, 1)).efetiva, "usado");
  assert.equal(condicaoComponente(c, new Date(2026, 11, 14)).viraUsadoEm, "2027-01-13");
  assert.ok(labelCondicao(c, new Date(2026, 11, 20)).includes("vira usado em 24 dias"));
  assert.equal(labelCondicao(c, new Date(2027, 0, 13)), "Usado");
});
test("usado continua usado e novo sem data não quebra", () => {
  assert.equal(condicaoComponente({ condicao: "usado", data_instalacao: "2026-12-14" },
    new Date(2026, 11, 14)).efetiva, "usado");
  assert.equal(condicaoComponente({ condicao: "novo", data_instalacao: null }).efetiva, "usado");
});
