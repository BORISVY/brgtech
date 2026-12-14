// Orçamento em PDF da BRG Tech: layout profissional azul, branco e preto,
// gerado 100% no navegador (jsPDF + autotable), sem depender de internet.
// A ilustração do computador/notebook é desenhada vetorialmente no próprio PDF.
import { WHATSAPP_JOAO, tipoComponenteLabel, resumoComponente, condicaoComponente,
  type Componente } from "./brgtech.ts";
import { fmtBRL, fmtDate } from "./format.ts";

export interface ItemPdf { tipo: string; descricao: string; quantidade: number; valor_venda: number }
export interface DadosOrcamentoPdf {
  numero: number;
  criadoEm?: string | null;
  validade?: string | null;
  cliente: { nome: string; whatsapp?: string; endereco?: string };
  equipamento?: { tipo: string; marca_modelo?: string; numero_serie?: string } | null;
  problema?: string; diagnostico?: string; observacoes?: string;
  prazoDias?: number | null; urgente?: boolean;
  componentes: Componente[];
  itens: ItemPdf[];
  maoObra: number; desconto: number; total: number;
}

export const nomeArquivoOrcamento = (numero: number) => `orcamento-brgtech-${numero}.pdf`;
export const subtotalItensPdf = (itens: ItemPdf[]) =>
  itens.reduce((s, i) => s + Number(i.quantidade) * Number(i.valor_venda), 0);
export const linhasComponentesPdf = (componentes: Componente[]) =>
  componentes.map(c => [
    tipoComponenteLabel(c.tipo),
    [c.marca, c.modelo].filter(Boolean).join(" ") || "—",
    String(Number(c.quantidade) || 1),
    condicaoComponente(c).efetiva === "novo" ? "Novo" : "Usado",
    resumoComponente(c) || "—",
  ]);
export const linhasItensPdf = (itens: ItemPdf[]) =>
  itens.map(i => [
    i.tipo === "peca" ? "Peça" : "Serviço",
    i.descricao,
    String(Number(i.quantidade) || 1),
    fmtBRL(Number(i.valor_venda)),
    fmtBRL(Number(i.quantidade) * Number(i.valor_venda)),
  ]);

// Paleta da identidade BRG Tech: azul elétrico, branco e preto.
const NAVY: [number, number, number] = [2, 6, 23];
const AZUL: [number, number, number] = [29, 78, 216];
const AZUL_CLARO: [number, number, number] = [56, 189, 248];
const DESTAQUE: [number, number, number] = [37, 99, 235];
const DESTAQUE_CLARO: [number, number, number] = [186, 230, 253];
const CINZA: [number, number, number] = [71, 85, 105];
const FUNDO: [number, number, number] = [241, 245, 249];
const BRANCO: [number, number, number] = [255, 255, 255];

type Doc = any;

function ilustracaoComputador(doc: Doc, x: number, y: number, w: number) {
  const h = w * 0.72;
  // Monitor
  doc.setFillColor(...NAVY); doc.setDrawColor(...DESTAQUE); doc.setLineWidth(0.5);
  doc.roundedRect(x, y, w * 0.62, h * 0.72, 1.6, 1.6, "FD");
  doc.setFillColor(...AZUL);
  doc.roundedRect(x + 1.6, y + 1.6, w * 0.62 - 3.2, h * 0.72 - 3.2, 1.2, 1.2, "F");
  doc.setFillColor(...AZUL_CLARO);
  doc.triangle(x + 3, y + h * 0.68, x + w * 0.34, y + 3, x + w * 0.58, y + h * 0.68, "F");
  doc.setFillColor(...DESTAQUE_CLARO);
  doc.circle(x + w * 0.31, y + h * 0.36, w * 0.055, "F");
  // Suporte e base do monitor
  doc.setFillColor(...NAVY);
  doc.rect(x + w * 0.27, y + h * 0.72, w * 0.08, h * 0.16, "F");
  doc.roundedRect(x + w * 0.16, y + h * 0.88, w * 0.3, h * 0.06, 1, 1, "F");
  // Gabinete com fans
  const gx = x + w * 0.68, gw = w * 0.32;
  doc.setFillColor(10, 12, 18); doc.setDrawColor(...DESTAQUE);
  doc.roundedRect(gx, y - h * 0.04, gw, h * 0.98, 1.8, 1.8, "FD");
  doc.setFillColor(...AZUL);
  doc.roundedRect(gx + 1.4, y + 1.4 - h * 0.04, gw - 2.8, h * 0.9, 1.4, 1.4, "F");
  for (let i = 0; i < 3; i++) {
    const cy = y + h * (0.14 + i * 0.3);
    doc.setDrawColor(...AZUL_CLARO); doc.setLineWidth(0.9);
    doc.circle(gx + gw / 2, cy, gw * 0.3, "S");
    doc.setFillColor(...DESTAQUE);
    doc.circle(gx + gw / 2, cy, gw * 0.09, "F");
  }
}

function ilustracaoNotebook(doc: Doc, x: number, y: number, w: number) {
  const h = w * 0.72, sw = w * 0.9, sx = x + w * 0.05;
  // Tela
  doc.setFillColor(...NAVY); doc.setDrawColor(...DESTAQUE); doc.setLineWidth(0.5);
  doc.roundedRect(sx, y, sw, h * 0.78, 1.8, 1.8, "FD");
  doc.setFillColor(...AZUL);
  doc.roundedRect(sx + 1.8, y + 1.8, sw - 3.6, h * 0.78 - 3.6, 1.2, 1.2, "F");
  doc.setFillColor(...AZUL_CLARO);
  doc.triangle(sx + 4, y + h * 0.72, sx + sw * 0.48, y + 4, sx + sw - 4, y + h * 0.72, "F");
  doc.setFillColor(...DESTAQUE_CLARO);
  doc.circle(sx + sw * 0.5, y + h * 0.38, w * 0.06, "F");
  doc.setFillColor(...BRANCO);
  doc.circle(sx + sw * 0.5, y + 3.4, 0.7, "F"); // webcam
  // Base / teclado em perspectiva
  doc.setFillColor(15, 23, 42); doc.setDrawColor(...DESTAQUE);
  doc.lines([[w * 0.1, h * 0.16], [-w, 0], [w * 0.1, -h * 0.16]], x + w * 0.95, y + h * 0.78, [1, 1], "FD", true);
  doc.setDrawColor(...AZUL_CLARO); doc.setLineWidth(0.35);
  for (let i = 0; i < 4; i++)
    doc.line(x + w * (0.14 + i * 0.02), y + h * (0.83 + i * 0.035),
             x + w * (0.86 - i * 0.02), y + h * (0.83 + i * 0.035));
}

export async function criarPdfOrcamento(d: DadosOrcamentoPdf) {
  const { jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const doc: Doc = new jsPDF({ unit: "mm", format: "a4" });
  const M = 14, W = 210, L = W - M * 2;
  let y = 0;
  const garantir = (altura: number) => { if (y + altura > 282) { doc.addPage(); y = 16; } };
  const tituloSecao = (texto: string) => {
    garantir(8);
    doc.setFillColor(...DESTAQUE); doc.rect(M, y, 1.6, 5.4, "F");
    doc.setTextColor(...NAVY); doc.setFont("helvetica", "bold"); doc.setFontSize(11.5);
    doc.text(texto.toUpperCase(), M + 4, y + 4.4);
    y += 10;
  };
  const caixaTexto = (x: number, largura: number, rotulo: string, valor: string) => {
    doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(...DESTAQUE);
    doc.text(rotulo.toUpperCase(), x, y);
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(30, 41, 59);
    const linhas = doc.splitTextToSize(valor || "—", largura);
    doc.text(linhas, x, y + 4.6);
    return 5.2 + linhas.length * 4.4;
  };

  // ---- Cabeçalho ----
  doc.setFillColor(...NAVY); doc.rect(0, 0, W, 34, "F");
  doc.setFillColor(...DESTAQUE); doc.rect(0, 34, W, 1.4, "F");
  doc.setFillColor(...AZUL); doc.triangle(W * 0.58, 0, W, 0, W, 34, "F");
  doc.setFillColor(...DESTAQUE); doc.roundedRect(M, 6, 11, 11, 2.4, 2.4, "F");
  doc.setTextColor(...BRANCO); doc.setFont("helvetica", "bold"); doc.setFontSize(15);
  doc.text("B", M + 5.5, 13.8, { align: "center" });
  doc.setFontSize(23);
  doc.text("BRG", M + 14, 15);
  doc.setTextColor(...DESTAQUE_CLARO);
  doc.text("TECH", M + 34, 15);
  doc.setTextColor(...BRANCO); doc.setFont("helvetica", "normal"); doc.setFontSize(10.5);
  doc.text("Manutenção de computadores e notebooks", M + 14, 22);
  doc.setFontSize(10); doc.setTextColor(...DESTAQUE_CLARO);
  doc.text(`João  ·  WhatsApp ${WHATSAPP_JOAO}`, M + 14, 28.5);
  doc.setTextColor(...BRANCO); doc.setFont("helvetica", "bold"); doc.setFontSize(15);
  doc.text(`ORÇAMENTO Nº ${d.numero}`, W - M, 14, { align: "right" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5);
  doc.text(`Emitido em ${fmtDate(d.criadoEm ?? new Date())}`, W - M, 20.5, { align: "right" });
  if (d.validade) doc.text(`Válido até ${fmtDate(d.validade)}`, W - M, 26, { align: "right" });
  if (d.urgente) {
    doc.setFillColor(185, 28, 28);
    doc.roundedRect(W - M - 24, 28, 24, 5.6, 1.4, 1.4, "F");
    doc.setTextColor(...BRANCO); doc.setFont("helvetica", "bold"); doc.setFontSize(8.5);
    doc.text("URGENTE", W - M - 12, 32, { align: "center" });
  }
  y = 42;

  // ---- Cliente x Equipamento (com ilustração) ----
  const colW = (L - 6) / 2;
  doc.setFillColor(...FUNDO); doc.setDrawColor(203, 213, 225); doc.setLineWidth(0.3);
  doc.roundedRect(M, y, colW, 33, 2, 2, "FD");
  doc.roundedRect(M + colW + 6, y, colW, 33, 2, 2, "FD");
  const yCaixas = y + 6;
  y = yCaixas;
  let alt = caixaTexto(M + 4, colW - 8, "Cliente", d.cliente.nome);
  y += alt + 2;
  if (d.cliente.whatsapp) { alt = caixaTexto(M + 4, colW - 8, "WhatsApp", d.cliente.whatsapp); y += alt + 2; }
  if (d.cliente.endereco) caixaTexto(M + 4, colW - 8, "Endereço", d.cliente.endereco);

  const ex = M + colW + 6;
  y = yCaixas;
  const tipoEq = d.equipamento?.tipo === "notebook" ? "Notebook" : "Computador";
  alt = caixaTexto(ex + 4, colW - 52, "Equipamento",
    d.equipamento ? `${tipoEq} ${d.equipamento.marca_modelo ?? ""}`.trim() : "—");
  y += alt + 2;
  if (d.equipamento?.numero_serie)
    caixaTexto(ex + 4, colW - 52, "Número de série", d.equipamento.numero_serie);
  if (d.equipamento?.tipo === "notebook") ilustracaoNotebook(doc, ex + colW - 46, yCaixas - 1, 42);
  else ilustracaoComputador(doc, ex + colW - 46, yCaixas - 1, 42);
  y = yCaixas + 33 + 6;

  // ---- Problema / diagnóstico ----
  tituloSecao("Problema e diagnóstico");
  const yProb = y;
  const h1 = caixaTexto(M, colW, "Problema relatado", d.problema || "—");
  y = yProb;
  const h2 = caixaTexto(M + colW + 6, colW, "Diagnóstico", d.diagnostico || "A confirmar após análise");
  y = yProb + Math.max(h1, h2) + 6;

  const tabela = (cabecalho: string[], linhas: string[][], larguras: number[],
                  alinhamentos: Record<number, "left" | "center" | "right"> = {}) => {
    autoTable(doc, {
      startY: y, margin: { left: M, right: M },
      head: [cabecalho], body: linhas,
      styles: { font: "helvetica", fontSize: 9, cellPadding: 1.8, textColor: [30, 41, 59],
        lineColor: [203, 213, 225], lineWidth: 0.25, valign: "middle" },
      headStyles: { fillColor: NAVY, textColor: DESTAQUE_CLARO, fontStyle: "bold", fontSize: 8.5 },
      alternateRowStyles: { fillColor: FUNDO },
      columnStyles: Object.fromEntries(larguras.map((w, i) =>
        [i, { cellWidth: w, ...(alinhamentos[i] ? { halign: alinhamentos[i] } : {}) }])),
    });
    y = (doc.lastAutoTable?.finalY ?? y) + 5;
  };

  // ---- Peças do equipamento ----
  if (d.componentes.length) {
    tituloSecao("Peças do equipamento");
    tabela(["Peça", "Marca / modelo", "Qtd", "Condição", "Detalhes"],
      linhasComponentesPdf(d.componentes), [32, 42, 12, 20, L - 106], { 2: "center", 3: "center" });
  }

  // ---- Serviços e peças do orçamento ----
  tituloSecao("Serviços e peças do orçamento");
  if (d.itens.length)
    tabela(["Tipo", "Descrição", "Qtd", "Valor unit.", "Subtotal"],
      linhasItensPdf(d.itens), [22, L - 22 - 14 - 30 - 32, 14, 30, 32],
      { 2: "center", 3: "right", 4: "right" });
  else {
    doc.setFont("helvetica", "italic"); doc.setFontSize(9.5); doc.setTextColor(...CINZA);
    doc.text("Nenhum serviço/peça detalhado — valor fechado na mão de obra abaixo.", M, y);
    y += 8;
  }

  // ---- Totais ----
  garantir(38);
  const tx = M + L - 78;
  const linhaTotal = (rotulo: string, valor: string, negrito = false) => {
    doc.setFont("helvetica", negrito ? "bold" : "normal"); doc.setFontSize(10);
    doc.setTextColor(...CINZA); doc.text(rotulo, tx, y);
    doc.setTextColor(30, 41, 59); doc.text(valor, M + L, y, { align: "right" });
    y += 6;
  };
  if (d.itens.length) linhaTotal("Serviços e peças", fmtBRL(subtotalItensPdf(d.itens)));
  linhaTotal("Mão de obra", fmtBRL(Number(d.maoObra) || 0));
  if (Number(d.desconto)) linhaTotal("Desconto", `- ${fmtBRL(Number(d.desconto))}`);
  doc.setFillColor(...NAVY); doc.roundedRect(tx - 4, y - 4.6, 82, 11, 2, 2, "F");
  doc.setFillColor(...DESTAQUE); doc.rect(tx - 4, y - 4.6, 82, 1.1, "F");
  doc.setTextColor(...BRANCO); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
  doc.text("TOTAL", tx, y + 2.6);
  doc.setTextColor(...DESTAQUE_CLARO); doc.setFontSize(14);
  doc.text(fmtBRL(d.total), M + L, y + 2.8, { align: "right" });
  y += 12;

  // ---- Prazo / validade / observações ----
  const infos: [string, string][] = [];
  if (d.prazoDias) infos.push(["Prazo estimado", `${d.prazoDias} dia(s) após a aprovação`]);
  if (d.validade) infos.push(["Validade deste orçamento", fmtDate(d.validade)]);
  if (d.observacoes?.trim()) infos.push(["Observações", d.observacoes.trim()]);
  if (infos.length) {
    garantir(10 + infos.length * 8);
    tituloSecao("Condições");
    for (const [rotulo, valor] of infos) { y += caixaTexto(M, L, rotulo, valor) + 1.5; }
  }
  garantir(8);
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(...CINZA);
  doc.text(doc.splitTextToSize(
    "Para aprovar, é só responder esta mensagem no WhatsApp. " +
    "O serviço começa após a sua confirmação.", L), M, y + 2);

  // ---- Rodapé em todas as páginas ----
  const paginas = doc.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p);
    doc.setDrawColor(...DESTAQUE); doc.setLineWidth(0.5);
    doc.line(M, 285, W - M, 285);
    doc.setFont("helvetica", "normal"); doc.setFontSize(8.5); doc.setTextColor(...CINZA);
    doc.text(`BRG Tech · João · WhatsApp ${WHATSAPP_JOAO}`, M, 290);
    doc.text(`Orçamento nº ${d.numero} · página ${p}/${paginas}`, W - M, 290, { align: "right" });
  }
  return { doc, blob: doc.output("blob") as Blob, nomeArquivo: nomeArquivoOrcamento(d.numero) };
}
