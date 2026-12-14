import assert from "node:assert/strict";
import { test } from "node:test";
import { totalOrdem, podeAvancar, podeExcluirOrdem, podeExcluirCliente,
  progressoChecklist, CHECKLIST_PADRAO,
  normalizarTelefone, linkWhatsAppAdaptativo, mensagensWhatsApp, podeCompartilharArquivo, statusLabel,
  TIPOS_COMPONENTE, camposComponente,
  resumoComponente, condicaoComponente, labelCondicao } from "../src/lib/brgtech.ts";
import { nomeArquivoOrcamento, subtotalItensPdf, linhasComponentesPdf, linhasItensPdf }
  from "../src/lib/orcamento-pdf.ts";
test("total soma itens, mão de obra e desconto", () => {
  assert.equal(totalOrdem([{quantidade:1,custo:100,valor_venda:180},{quantidade:2,custo:10,valor_venda:25}],120,20),330);
});
test("formatação trava sem backup resolvido", () => {
  assert.ok(podeAvancar({tem_formatacao:true,backup_status:"pendente"},"em_manutencao"));
  assert.equal(podeAvancar({tem_formatacao:true,backup_status:"backup_feito"},"pronto"),null);
  assert.equal(podeAvancar({tem_formatacao:false,backup_status:"pendente"},"pronto"),null);
});
test("exclusão permanente só de orçamento de teste/cancelado e cliente sem ordens", () => {
  assert.equal(podeExcluirOrdem("orcamento_enviado"), true);
  assert.equal(podeExcluirOrdem("cancelado"), true);
  for (const status of ["aprovado", "aguardando_peca", "em_manutencao", "pronto", "entregue"])
    assert.equal(podeExcluirOrdem(status), false, status);
  assert.equal(podeExcluirCliente(0), true);
  assert.equal(podeExcluirCliente(1), false);
});
test("checklist padrão enxuto e progresso", () => {
  assert.equal(CHECKLIST_PADRAO.length, 8);
  assert.ok(CHECKLIST_PADRAO.some(t=>t.toLowerCase().includes("backup")));
  assert.ok(CHECKLIST_PADRAO.some(t=>t.includes("urgência")));
  assert.ok(CHECKLIST_PADRAO.some(t=>t.includes("Fotos de entrada")));
  assert.ok(CHECKLIST_PADRAO.some(t=>t.includes("Fotos de saída")));
  assert.equal(progressoChecklist([{feito:true},{feito:false}]),50);
});
test("telefone e mensagens de WhatsApp", () => {
  assert.equal(normalizarTelefone("(17) 99673-6064"),"5517996736064");
  const m = mensagensWhatsApp({cliente:"Maria",numero:7,total:250,prazoDias:3,validade:"2026-12-20"});
  assert.ok(m.orcamento.includes("BRG Tech") && m.orcamento.includes("PDF"));
  assert.ok(m.orcamento.includes("R$") && m.orcamento.includes("nº 7"));
  assert.ok(m.orcamento.includes("20/12/2026") && m.orcamento.includes("aprovado"));
  assert.ok(m.pronto.includes("pronto para retirada"));
  assert.ok(linkWhatsAppAdaptativo("17 99673-6064", "Olá", "Mozilla/5.0 (Windows NT 10.0)")
    .startsWith("https://web.whatsapp.com/send?phone=5517996736064&text="));
  assert.ok(linkWhatsAppAdaptativo("17 99673-6064", "Olá", "Mozilla/5.0 (iPhone; CPU iPhone OS)")
    .startsWith("https://wa.me/5517996736064?text="));
});
test("compartilhamento nativo com arquivo só quando suportado", () => {
  const arquivo = { name: "orcamento.pdf" };
  assert.equal(podeCompartilharArquivo(
    { share: () => {}, canShare: d => d.files[0] === arquivo }, arquivo), true);
  assert.equal(podeCompartilharArquivo({ share: () => {} }, arquivo), false);
  assert.equal(podeCompartilharArquivo(
    { share: () => {}, canShare: () => { throw new Error("x"); } }, arquivo), false);
  assert.equal(podeCompartilharArquivo(null, arquivo), false);
});
test("linhas do PDF: componentes, itens e subtotal", () => {
  assert.equal(nomeArquivoOrcamento(3), "orcamento-brgtech-3.pdf");
  const itens = [
    { tipo: "servico", descricao: "Limpeza completa", quantidade: 1, valor_venda: 80 },
    { tipo: "peca", descricao: "SSD 512 GB", quantidade: 2, valor_venda: 250 },
  ];
  assert.equal(subtotalItensPdf(itens), 580);
  const li = linhasItensPdf(itens);
  assert.equal(li[0][0], "Serviço"); assert.equal(li[1][0], "Peça");
  assert.ok(li[1][4].includes("500"));
  const lc = linhasComponentesPdf([
    { tipo: "memoria_ram", marca: "Kingston", modelo: "Fury", quantidade: 2,
      condicao: "usado", specs: { capacidade: "8 GB", tipo_ddr: "DDR4" } },
    { tipo: "processador", marca: "AMD", modelo: "Ryzen 5 5600", quantidade: 1,
      condicao: "novo", data_instalacao: "2020-01-01", specs: { frequencia: "3,5 GHz" } },
  ]);
  assert.deepEqual(lc[0].slice(0, 4), ["Memória RAM", "Kingston Fury", "2", "Usado"]);
  assert.ok(lc[0][4].includes("8 GB"));
  assert.equal(lc[1][3], "Usado"); // novo antigo já virou usado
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
