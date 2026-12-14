import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useDraftState, lerRascunho, gravarRascunho, limparRascunho } from "@/lib/draft";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { fmtBRL, fmtDate } from "@/lib/format";
import { STATUS_ORDEM, BACKUP_OPCOES, SERVICOS_PADRAO, CHECKLIST_PADRAO, statusLabel, totalOrdem,
  progressoChecklist, podeAvancar, podeExcluirOrdem, mensagensWhatsApp, linkWhatsApp, podeCompartilharArquivo,
  tipoComponenteLabel, resumoComponente, labelCondicao, condicaoComponente } from "@/lib/brgtech";
import { criarPdfOrcamento } from "@/lib/orcamento-pdf";
export const Route = createFileRoute("/app/ordens/$id")({
  head: () => ({ meta: [
    { title: "Detalhe da ordem — BRG Tech" },
    { name: "description", content: "Checklist, itens, fotos e andamento da ordem de serviço na BRG Tech." },
    { property: "og:title", content: "Detalhe da ordem — BRG Tech" },
    { property: "og:description", content: "Checklist, itens, fotos e andamento da ordem de serviço na BRG Tech." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Detalhe,
});
const db = supabase as never as { from: (t: string) => any; storage: any };
type SecaoOrdem = "resumo" | "checklist" | "editar" | "servicos" | "componentes" | "fotos" | "acoes";
function Detalhe() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const [secao, setSecao] = useDraftState<SecaoOrdem>(`ordem:${id}:secao`, "resumo");
  const [o, setO] = useState<any>(null);
  const [itens, setItens] = useState<any[]>([]);
  const [check, setCheck] = useState<any[]>([]);
  const [fotos, setFotos] = useState<any[]>([]);
  const [componentes, setComponentes] = useState<any[]>([]);
  const [novoItem, setNovoItem] = useDraftState<any>(`ordem:${id}:item`, { id: "", tipo: "servico", descricao: SERVICOS_PADRAO[0], quantidade: 1, custo: "", valor_venda: "" });
  const [novoCheck, setNovoCheck] = useDraftState(`ordem:${id}:check`, "");
  const carregar = async () => {
    const [{ data: ordem }, { data: it }, { data: ck }, { data: ft }] = await Promise.all([
      db.from("ordens").select("*, clientes(nome,whatsapp,endereco), equipamentos(marca_modelo,tipo,numero_serie)").eq("id", id).single(),
      db.from("ordem_itens").select("*").eq("ordem_id", id).order("created_at"),
      db.from("checklist_itens").select("*").eq("ordem_id", id).order("posicao"),
      db.from("ordem_fotos").select("*").eq("ordem_id", id).order("created_at"),
    ]);
    const rasc = lerRascunho<any>(`ordem:${id}:campos`);
    setO(ordem && rasc ? { ...ordem, ...rasc } : ordem); setItens(it ?? []); setCheck(ck ?? []);
    if (ordem?.equipamento_id) {
      const { data: comps } = await db.from("equipamento_componentes")
        .select("*").eq("equipamento_id", ordem.equipamento_id).order("created_at");
      setComponentes(comps ?? []);
    } else setComponentes([]);
    const comUrl = await Promise.all((ft ?? []).map(async (f: any) => {
      const { data } = await db.storage.from("ordem-fotos").createSignedUrl(f.path, 3600);
      return { ...f, url: data?.signedUrl };
    }));
    setFotos(comUrl);
  };
  useEffect(() => { void carregar(); }, [id]);
  // Preserva campos editáveis não salvos ao trocar de aba e voltar
  useEffect(() => {
    if (!o) return;
    gravarRascunho(`ordem:${id}:campos`, {
      problema: o.problema, diagnostico: o.diagnostico, mao_obra: o.mao_obra,
      desconto: o.desconto, prazo_dias: o.prazo_dias, urgente: o.urgente,
      precisa_backup: o.precisa_backup, backup_status: o.backup_status,
      tem_formatacao: o.tem_formatacao, validade_orcamento: o.validade_orcamento,
      observacoes: o.observacoes, senha_equipamento: o.senha_equipamento, acessorios: o.acessorios,
    });
  }, [o, id]);
  if (!o) return <p className="text-muted-foreground">Carregando ordem…</p>;
  const total = totalOrdem(itens.map(i => ({ quantidade: Number(i.quantidade), custo: Number(i.custo), valor_venda: Number(i.valor_venda) })),
    Number(o.mao_obra), Number(o.desconto));
  const salvar = async (patch: any) => {
    const { error } = await db.from("ordens").update({ ...patch, total }).eq("id", id);
    if (error) return toast.error(error.message);
    limparRascunho(`ordem:${id}:campos`); setO({ ...o, ...patch, total }); toast.success("Ordem salva.");
  };
  const mudarStatus = async (status: string) => {
    const erro = podeAvancar(o, status);
    if (erro) return toast.error(erro);
    await salvar({ status });
  };
  const itemVazio = () => ({ id: "", tipo: "servico", descricao: SERVICOS_PADRAO[0],
    quantidade: 1, custo: "", valor_venda: "" });
  const sincronizarTotal = async (ordemBase: any = o) => {
    const { data: itensAtualizados, error } = await db.from("ordem_itens")
      .select("quantidade,custo,valor_venda").eq("ordem_id", id);
    if (error) return toast.error(error.message);
    const novoTotal = totalOrdem((itensAtualizados ?? []).map((i: any) => ({
      quantidade: Number(i.quantidade), custo: Number(i.custo), valor_venda: Number(i.valor_venda),
    })), Number(ordemBase.mao_obra), Number(ordemBase.desconto));
    const { error: erroTotal } = await db.from("ordens").update({ total: novoTotal }).eq("id", id);
    if (erroTotal) return toast.error(erroTotal.message);
    gravarRascunho(`ordem:${id}:campos`, {
      problema: ordemBase.problema, diagnostico: ordemBase.diagnostico,
      mao_obra: ordemBase.mao_obra, desconto: ordemBase.desconto,
      prazo_dias: ordemBase.prazo_dias, urgente: ordemBase.urgente,
      precisa_backup: ordemBase.precisa_backup, backup_status: ordemBase.backup_status,
      tem_formatacao: ordemBase.tem_formatacao,
      validade_orcamento: ordemBase.validade_orcamento,
      observacoes: ordemBase.observacoes,
      senha_equipamento: ordemBase.senha_equipamento, acessorios: ordemBase.acessorios,
    });
    setO({ ...ordemBase, total: novoTotal });
  };
  const salvarItem = async () => {
    if (!novoItem.descricao.trim()) return toast.error("Descreva o item.");
    const payload = { ordem_id: id, tipo: novoItem.tipo,
      descricao: novoItem.descricao.trim(), quantidade: Number(novoItem.quantidade) || 1,
      custo: Number(novoItem.custo) || 0, valor_venda: Number(novoItem.valor_venda) || 0 };
    const { error } = novoItem.id
      ? await db.from("ordem_itens").update(payload).eq("id", novoItem.id)
      : await db.from("ordem_itens").insert(payload);
    if (error) return toast.error(error.message);
    let ordemBase = o;
    if (/format/i.test(novoItem.descricao) && !o.tem_formatacao) {
      const { error: erroFormatacao } = await db.from("ordens")
        .update({ tem_formatacao: true }).eq("id", id);
      if (erroFormatacao) return toast.error(erroFormatacao.message);
      ordemBase = { ...o, tem_formatacao: true };
    }
    await sincronizarTotal(ordemBase);
    toast.success(novoItem.id ? "Item atualizado." : "Item adicionado.");
    setNovoItem(itemVazio()); void carregar();
  };
  const editarItem = (item: any) => {
    setNovoItem({ id: item.id, tipo: item.tipo, descricao: item.descricao,
      quantidade: item.quantidade, custo: item.custo, valor_venda: item.valor_venda });
    setSecao("servicos");
  };
  const delItem = async (item: any) => {
    if (!window.confirm(`Excluir o item “${item.descricao}” deste orçamento?`)) return;
    const { error } = await db.from("ordem_itens").delete().eq("id", item.id);
    if (error) return toast.error(error.message);
    if (novoItem.id === item.id) setNovoItem(itemVazio());
    await sincronizarTotal();
    toast.success("Item excluído."); void carregar();
  };
  const toggleCheck = async (item: any) => {
    await db.from("checklist_itens").update({ feito: !item.feito }).eq("id", item.id);
    setCheck(check.map(c => c.id === item.id ? { ...c, feito: !c.feito } : c));
  };
  const addCheck = async () => {
    if (!novoCheck.trim()) return;
    const { error } = await db.from("checklist_itens").insert({ ordem_id: id, titulo: novoCheck, posicao: check.length + 1 });
    if (error) return toast.error(error.message);
    setNovoCheck(""); void carregar();
  };
  const delCheck = async (cid: string) => { await db.from("checklist_itens").delete().eq("id", cid); void carregar(); };
  const faltamPadrao = CHECKLIST_PADRAO.filter(t => !check.some(c => c.titulo === t));
  const gerarChecklist = async () => {
    const base = check.length;
    const { error } = await db.from("checklist_itens").insert(
      faltamPadrao.map((titulo, i) => ({ ordem_id: id, titulo, posicao: base + i + 1 })));
    if (error) return toast.error(error.message);
    toast.success("Checklist gerado para este orçamento."); void carregar();
  };
  const excluirOrdem = async () => {
    if (!podeExcluirOrdem(o.status))
      return toast.error(o.status === "entregue"
        ? "Ordem entregue é histórico e não pode ser excluída."
        : "Cancele a ordem antes de excluir. Assim um serviço em andamento não some por engano.");
    const [{ data: financeiros, error: erroFinanceiro }, { data: pedidos, error: erroPedidos }] =
      await Promise.all([
        db.from("financeiro").select("id").eq("ordem_id", id),
        db.from("pedidos_pecas").select("id").eq("ordem_id", id),
      ]);
    if (erroFinanceiro || erroPedidos)
      return toast.error((erroFinanceiro ?? erroPedidos).message);
    const extras = [
      financeiros?.length ? `${financeiros.length} lançamento(s) financeiro(s)` : "",
      pedidos?.length ? `${pedidos.length} pedido(s) de peça` : "",
      fotos.length ? `${fotos.length} foto(s)` : "",
    ].filter(Boolean).join(", ");
    if (!window.confirm(
      `Excluir de vez o orçamento nº ${o.numero} de ${o.clientes?.nome ?? "cliente"}?\n\n` +
      "Isso apaga também itens e checklist" + (extras ? `, além de ${extras}` : "") +
      ". Não dá para desfazer.")) return;

    // Apaga a ordem primeiro: se o SQL novo ainda não tiver sido rodado,
    // nada mais é mexido. Depois limpa os vínculos pelos IDs já capturados;
    // itens, checklist e registros de fotos somem em cascata.
    const financeiroIds = (financeiros ?? []).map((f: any) => f.id);
    const pedidoIds = (pedidos ?? []).map((p: any) => p.id);
    const fotoPaths = fotos.map(f => f.path);
    const { data: excluidas, error } = await db.from("ordens").delete().eq("id", id).select("id");
    if (error) return toast.error(error.message);
    if (!excluidas?.length)
      return toast.error("O banco não permitiu excluir. Rode o SQL novo de exclusões e tente de novo.");
    const limpezas = await Promise.all([
      financeiroIds.length
        ? db.from("financeiro").delete().in("id", financeiroIds)
        : Promise.resolve({ error: null }),
      pedidoIds.length
        ? db.from("pedidos_pecas").delete().in("id", pedidoIds)
        : Promise.resolve({ error: null }),
      fotoPaths.length
        ? db.storage.from("ordem-fotos").remove(fotoPaths)
        : Promise.resolve({ error: null }),
    ]);
    const erroLimpeza = limpezas.find(r => r.error)?.error;
    if (erroLimpeza)
      toast.error(`A ordem foi excluída, mas sobrou uma limpeza pendente: ${erroLimpeza.message}`);
    limparRascunho(`ordem:${id}:campos`);
    limparRascunho(`ordem:${id}:item`);
    limparRascunho(`ordem:${id}:check`);
    limparRascunho(`ordem:${id}:secao`);
    if (!erroLimpeza) toast.success(`Orçamento nº ${o.numero} excluído.`);
    void navigate({ to: "/app/ordens" });
  };
  const enviarFoto = async (tipo: string, file: File | undefined) => {
    if (!file) return;
    const path = `${id}/${tipo}-${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    const { error } = await db.storage.from("ordem-fotos").upload(path, file);
    if (error) return toast.error(error.message);
    await db.from("ordem_fotos").insert({ ordem_id: id, tipo, path });
    toast.success("Foto anexada."); void carregar();
  };
  const lancarFinanceiro = async () => {
    const { error } = await db.from("financeiro").insert({ ordem_id: id, tipo: "entrada",
      descricao: `Ordem nº ${o.numero} — ${o.clientes?.nome ?? "cliente"}`, valor: total,
      forma_pagamento: "pix", status: "pendente" });
    if (error) return toast.error(error.message);
    toast.success("Entrada pendente lançada no financeiro.");
  };
  const montarPdf = () => criarPdfOrcamento({
    numero: o.numero, criadoEm: o.created_at, validade: o.validade_orcamento,
    cliente: { nome: o.clientes?.nome ?? "", whatsapp: o.clientes?.whatsapp, endereco: o.clientes?.endereco },
    equipamento: o.equipamentos ?? null,
    problema: o.problema, diagnostico: o.diagnostico, observacoes: o.observacoes,
    prazoDias: o.prazo_dias, urgente: o.urgente,
    componentes, itens, maoObra: Number(o.mao_obra), desconto: Number(o.desconto), total,
  });
  const gerarPdf = async () => {
    const { doc, nomeArquivo } = await montarPdf();
    doc.save(nomeArquivo);
    toast.success("PDF do orçamento gerado.");
  };
  const msgs = mensagensWhatsApp({ cliente: o.clientes?.nome ?? "", numero: o.numero,
    equipamento: o.equipamentos?.marca_modelo, total, prazoDias: o.prazo_dias,
    validade: o.validade_orcamento });
  // Envia o orçamento pelo WhatsApp: no celular, o compartilhamento nativo
  // anexa o PDF e o João só escolhe a conversa do cliente; no computador,
  // baixa o PDF e abre a conversa com o texto pronto para anexar o arquivo.
  // (Envio 100% automático exigiria API oficial do WhatsApp ou servidor GOWA.)
  const enviarOrcamentoWhatsApp = async () => {
    const { doc, blob, nomeArquivo } = await montarPdf();
    const arquivo = new File([blob], nomeArquivo, { type: "application/pdf" });
    if (podeCompartilharArquivo(navigator, arquivo)) {
      try {
        await navigator.share({ files: [arquivo], title: `Orçamento nº ${o.numero} — BRG Tech`,
          text: msgs.orcamento });
        return;
      } catch (e: any) {
        if (e?.name === "AbortError") return; // João cancelou o compartilhamento
      }
    }
    doc.save(nomeArquivo);
    if (o.clientes?.whatsapp)
      window.open(linkWhatsApp(o.clientes.whatsapp, msgs.orcamento), "_blank", "noopener");
    toast.success("PDF baixado e conversa aberta: anexe o arquivo baixado no WhatsApp e envie.");
  };
  const botoesWhats: [string, string][] = [["Enviar orçamento", msgs.orcamento], ["Equipamento recebido", msgs.recebido],
    ["Aguardando peça", msgs.aguardandoPeca], ["Pronto para retirada", msgs.pronto], ["Lembrete de pagamento", msgs.pagamento]];
  const sel = "min-h-11 w-full rounded-2xl border border-input bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition hover:border-blue-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/15";
  const progresso = progressoChecklist(check);
  const secoes: [SecaoOrdem, string][] = [
    ["resumo", "Resumo"],
    ["checklist", `Checklist ${check.filter(c => c.feito).length}/${check.length}`],
    ["editar", "Editar orçamento"],
    ["servicos", "Serviços e peças"],
    ["componentes", "Componentes"],
    ["fotos", "Fotos"],
    ["acoes", "Ações"],
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/app/ordens" className="text-sm text-muted-foreground hover:text-primary">← Ordens</Link>
        <h1 className="font-display text-4xl font-bold tracking-[-0.05em] text-slate-950">Ordem nº {o.numero}</h1>
        <Badge variant="outline">{statusLabel(o.status)}</Badge>
        {o.urgente && <Badge variant="destructive">Urgente</Badge>}
        <span className="text-muted-foreground">{o.clientes?.nome}{o.equipamentos ? ` · ${o.equipamentos.marca_modelo}` : ""}</span>
        <span className="ml-auto text-lg font-bold">{fmtBRL(total)}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" aria-label="Seções do orçamento">
        {secoes.map(([valor, label]) => (
          <Button key={valor} size="sm" variant={secao === valor ? "default" : "outline"}
            aria-pressed={secao === valor} onClick={() => setSecao(valor)}>{label}</Button>
        ))}
      </div>

      {secao === "resumo" && (
        <Card className="border-primary/20"><CardHeader><CardTitle>Resumo</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><p className="text-xs text-muted-foreground">Cliente</p>
                <p className="font-semibold">{o.clientes?.nome ?? "—"}</p>
                {o.clientes?.whatsapp && <p className="text-sm text-muted-foreground">{o.clientes.whatsapp}</p>}</div>
              <div><p className="text-xs text-muted-foreground">Equipamento</p>
                <p className="font-semibold">{o.equipamentos?.marca_modelo ?? "Não ligado"}</p>
                {o.equipamentos?.tipo && <p className="text-sm capitalize text-muted-foreground">{o.equipamentos.tipo}</p>}</div>
              <div className="sm:col-span-2"><p className="text-xs text-muted-foreground">Problema relatado</p>
                <p>{o.problema || "Não informado."}</p></div>
              <div><p className="text-xs text-muted-foreground">Prazo e validade</p>
                <p>{o.prazo_dias ? `${o.prazo_dias} dia(s)` : "Prazo não definido"}
                  {o.validade_orcamento ? ` · válido até ${fmtDate(o.validade_orcamento)}` : ""}</p></div>
              <div><p className="text-xs text-muted-foreground">Checklist</p>
                <p>{check.filter(c => c.feito).length} de {check.length} itens · {progresso}%</p>
                <Progress value={progresso} className="mt-1 h-1.5" /></div>
            </div>
            <div className="max-w-sm"><Label>Status</Label>
              <select className={sel} value={o.status} onChange={e => mudarStatus(e.target.value)}>
                {STATUS_ORDEM.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select>
              <p className="mt-1 text-xs text-muted-foreground">
                Ao aprovar, o orçamento vira ordem de serviço.</p></div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => setSecao("checklist")}>Abrir checklist</Button>
              <Button variant="outline" onClick={() => setSecao("editar")}>Editar orçamento</Button>
              <Button variant="outline" onClick={() => setSecao("servicos")}>Ver serviços e peças</Button>
              <Button variant="outline" onClick={enviarOrcamentoWhatsApp}>Enviar no WhatsApp (PDF)</Button>
            </div>
          </CardContent></Card>
      )}

      {secao === "checklist" && (
      <Card className="border-2 border-primary/50">
        <CardHeader className="pb-2"><CardTitle className="text-base">
          ✓ Checklist da manutenção — {progresso}%</CardTitle></CardHeader>
        <CardContent className="space-y-2 pt-0">
          <Progress value={progresso} className="h-1.5" />
          {!check.length && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/40 p-2 text-sm">
              <span>Este orçamento ainda não tem checklist.</span>
              <Button size="sm" onClick={gerarChecklist}>
                Gerar checklist padrão ({CHECKLIST_PADRAO.length} itens)</Button>
            </div>
          )}
          {check.length > 0 && check.length < CHECKLIST_PADRAO.length && !!faltamPadrao.length && (
            <Button size="sm" variant="outline" onClick={gerarChecklist}>
              Adicionar itens padrão que faltam ({faltamPadrao.length})</Button>
          )}
          <div className="grid gap-2 sm:grid-cols-3">
            <div><Label>Precisa de backup?</Label>
              <select className={sel} value={o.backup_status} onChange={e => setO({ ...o, backup_status: e.target.value })}>
                {BACKUP_OPCOES.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div><Label>Prazo (dias)</Label>
              <Input type="number" min="0" value={o.prazo_dias ?? ""} onChange={e => setO({ ...o, prazo_dias: e.target.value ? Number(e.target.value) : null })} /></div>
            <label className="flex items-center gap-3 pt-6 text-sm">
              <Switch checked={o.urgente} onCheckedChange={v => setO({ ...o, urgente: v })} /> É urgente</label>
          </div>
          <div className="grid gap-x-4 sm:grid-cols-2">
            {check.map(c => (
              <div key={c.id} className="flex items-center gap-2 rounded px-1 py-1 text-sm hover:bg-primary/5">
                <Checkbox checked={c.feito} onCheckedChange={() => toggleCheck(c)} />
                <span className={c.feito ? "text-muted-foreground line-through" : ""}>{c.titulo}</span>
                <Button size="sm" variant="ghost" className="ml-auto h-6 px-1.5 text-xs"
                  onClick={() => delCheck(c.id)}>Remover</Button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input placeholder="Novo item do checklist…" value={novoCheck} onChange={e => setNovoCheck(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addCheck()} />
            <Button variant="outline" onClick={addCheck}>Adicionar</Button>
          </div>
          <Button onClick={() => salvar({ backup_status: o.backup_status,
            prazo_dias: o.prazo_dias, urgente: o.urgente })}>
            Salvar backup, prazo e urgência</Button>
        </CardContent></Card>
      )}

      {secao === "editar" && (
      <Card className="border-primary/20"><CardHeader><CardTitle>Editar orçamento</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div><Label>Validade do orçamento</Label>
            <Input type="date" value={o.validade_orcamento ?? ""} onChange={e => setO({ ...o, validade_orcamento: e.target.value || null })} /></div>
          <div><Label>Problema relatado</Label><Textarea value={o.problema} onChange={e => setO({ ...o, problema: e.target.value })} /></div>
          <div><Label>Diagnóstico</Label><Textarea value={o.diagnostico} onChange={e => setO({ ...o, diagnostico: e.target.value })} /></div>
          <div><Label>Senha do equipamento</Label><Input value={o.senha_equipamento} onChange={e => setO({ ...o, senha_equipamento: e.target.value })} /></div>
          <div><Label>Carregador / acessórios recebidos</Label><Input value={o.acessorios} onChange={e => setO({ ...o, acessorios: e.target.value })} placeholder="Ex.: carregador original, mouse" /></div>
          <div><Label>Mão de obra (R$)</Label><Input type="number" step="0.01" value={o.mao_obra} onChange={e => setO({ ...o, mao_obra: Number(e.target.value) })} /></div>
          <div><Label>Desconto (R$)</Label><Input type="number" step="0.01" value={o.desconto} onChange={e => setO({ ...o, desconto: Number(e.target.value) })} /></div>
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={o.tem_formatacao} onCheckedChange={v => setO({ ...o, tem_formatacao: v })} />
            Inclui formatação (exige confirmação de backup)</label>
          <div><Label>Observações</Label><Textarea value={o.observacoes} onChange={e => setO({ ...o, observacoes: e.target.value })} /></div>
          <Button className="sm:col-span-2" onClick={() => salvar({ problema: o.problema, diagnostico: o.diagnostico,
            prazo_dias: o.prazo_dias, validade_orcamento: o.validade_orcamento, urgente: o.urgente,
            backup_status: o.backup_status, senha_equipamento: o.senha_equipamento, acessorios: o.acessorios,
            mao_obra: o.mao_obra, desconto: o.desconto, tem_formatacao: o.tem_formatacao, observacoes: o.observacoes })}>
            Salvar alterações · Total {fmtBRL(total)}</Button>
        </CardContent></Card>
      )}

      {secao === "servicos" && (
      <Card className="border-primary/20"><CardHeader><CardTitle>Serviços e peças</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {itens.map(i => (
            <div key={i.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-2 text-sm">
              <Badge variant="outline">{i.tipo === "peca" ? "Peça" : "Serviço"}</Badge>
              <span>{i.descricao} ×{i.quantidade}</span>
              <span className="text-muted-foreground">custo {fmtBRL(Number(i.custo))}</span>
              <span className="ml-auto font-semibold">{fmtBRL(Number(i.quantidade) * Number(i.valor_venda))}</span>
              <Button size="sm" variant="ghost" onClick={() => editarItem(i)}>Editar</Button>
              <Button size="sm" variant="ghost" onClick={() => delItem(i)}>Excluir</Button>
            </div>
          ))}
          {!itens.length && <p className="text-sm text-muted-foreground">Nenhum serviço ou peça neste orçamento.</p>}
          <div className="rounded-lg border border-primary/30 p-3">
            <p className="mb-2 text-sm font-semibold">{novoItem.id ? "Editar item" : "Adicionar item"}</p>
            <div className="grid gap-2 sm:grid-cols-6">
              <select className={sel} value={novoItem.tipo} onChange={e => setNovoItem({ ...novoItem, tipo: e.target.value })}>
                <option value="servico">Serviço</option><option value="peca">Peça</option></select>
              <Input className="sm:col-span-2" list="servicos-padrao" value={novoItem.descricao}
                onChange={e => setNovoItem({ ...novoItem, descricao: e.target.value })} placeholder="Descrição" />
              <datalist id="servicos-padrao">{SERVICOS_PADRAO.map(s => <option key={s} value={s} />)}</datalist>
              <Input type="number" min="0.01" step="0.01" placeholder="Qtd." aria-label="Quantidade"
                value={novoItem.quantidade} onChange={e => setNovoItem({ ...novoItem, quantidade: e.target.value })} />
              <Input type="number" step="0.01" placeholder="Custo" value={novoItem.custo} onChange={e => setNovoItem({ ...novoItem, custo: e.target.value })} />
              <Input type="number" step="0.01" placeholder="Valor" value={novoItem.valor_venda} onChange={e => setNovoItem({ ...novoItem, valor_venda: e.target.value })} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" onClick={salvarItem}>{novoItem.id ? "Salvar item" : "Adicionar item"}</Button>
              {novoItem.id && <Button variant="ghost" onClick={() => setNovoItem(itemVazio())}>Cancelar edição</Button>}
            </div>
          </div>
          <p className="text-right text-lg font-bold">Total: {fmtBRL(total)}</p>
        </CardContent></Card>
      )}

      {secao === "componentes" && (
      <Card className="border-primary/20">
        <CardHeader><CardTitle>Componentes do equipamento</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {!o.equipamento_id && <p className="text-sm text-muted-foreground">
            Nenhum equipamento ligado a esta ordem. Ligue um equipamento ao criar o orçamento
            para ver as peças dele aqui.</p>}
          {!!o.equipamento_id && !componentes.length && <p className="text-sm text-muted-foreground">
            Nenhum componente cadastrado neste equipamento ainda. Cadastre em
            {" "}<Link to="/app/clientes" className="text-primary underline">Clientes → Ver / adicionar componentes</Link>.</p>}
          {componentes.map(comp => (
            <div key={comp.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-2.5 text-sm">
              <Badge variant="secondary">{tipoComponenteLabel(comp.tipo)}</Badge>
              <span className="font-semibold">{[comp.marca, comp.modelo].filter(Boolean).join(" ")}</span>
              {Number(comp.quantidade) > 1 && <Badge variant="outline">×{comp.quantidade}</Badge>}
              <Badge variant={condicaoComponente(comp).efetiva === "novo" ? "default" : "outline"}>
                {labelCondicao(comp)}</Badge>
              {resumoComponente(comp) &&
                <span className="w-full text-muted-foreground">{resumoComponente(comp)}</span>}
            </div>
          ))}
          {!!componentes.length && <p className="text-xs text-muted-foreground">
            Para adicionar ou editar peças: <Link to="/app/clientes" className="text-primary underline">
            Clientes → equipamento → Ver / adicionar componentes</Link>.
            Peça nova vira “usado” sozinha 30 dias após a instalação/cadastro.</p>}
        </CardContent></Card>
      )}

      {secao === "fotos" && (
      <Card className="border-primary/20"><CardHeader><CardTitle>Fotos de entrada e saída</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-3">
            <label className="text-sm">Foto de entrada
              <Input type="file" accept="image/*" onChange={e => enviarFoto("entrada", e.target.files?.[0])} /></label>
            <label className="text-sm">Foto de saída
              <Input type="file" accept="image/*" onChange={e => enviarFoto("saida", e.target.files?.[0])} /></label>
          </div>
          <div className="flex flex-wrap gap-3">
            {fotos.map(f => f.url && (
              <figure key={f.id} className="space-y-1">
                <img src={f.url} alt={`Foto de ${f.tipo}`} className="h-28 w-28 rounded-lg object-cover" />
                <figcaption className="text-center text-xs capitalize text-muted-foreground">{f.tipo}</figcaption>
              </figure>
            ))}
          </div>
        </CardContent></Card>
      )}

      {secao === "acoes" && (
      <Card className="border-primary/20"><CardHeader><CardTitle>Ações</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button onClick={enviarOrcamentoWhatsApp}>Enviar orçamento no WhatsApp (PDF)</Button>
            <Button variant="outline" onClick={gerarPdf}>Baixar PDF do orçamento</Button>
            <Button variant="outline" onClick={lancarFinanceiro}>Lançar total no financeiro (pendente)</Button>
          </div>
          <p className="text-xs text-muted-foreground">
            No celular, o botão principal abre o compartilhamento já com o PDF anexado — é só escolher
            a conversa do cliente no WhatsApp. No computador, ele baixa o PDF e abre a conversa com
            a mensagem pronta; aí é só anexar o arquivo baixado. Envio 100% automático, sem você
            tocar em nada, exigiria a API oficial do WhatsApp (conta Meta) ou um servidor com GOWA,
            como nos seus outros projetos.</p>
          <div className="flex flex-wrap gap-2">
            {o.clientes?.whatsapp ? botoesWhats.slice(1).map(([label, texto]) => (
              <Button key={label} asChild variant="outline" size="sm">
                <a href={linkWhatsApp(o.clientes.whatsapp, texto)} target="_blank" rel="noreferrer">WhatsApp: {label}</a></Button>
            )) : <p className="text-sm text-muted-foreground">Cadastre o WhatsApp do cliente para liberar as mensagens prontas.</p>}
          </div>
          <div className="rounded-lg border border-destructive/40 p-3">
            <p className="font-semibold">Cancelar ou excluir</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Excluir de vez é para orçamento de teste ou cancelado. Ordem em andamento
              precisa ser cancelada antes; ordem entregue fica no histórico e não pode ser apagada.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {!["cancelado", "entregue"].includes(o.status) && (
                <Button variant="outline" onClick={() => mudarStatus("cancelado")}>Cancelar ordem</Button>)}
              <Button variant="destructive" disabled={!podeExcluirOrdem(o.status)} onClick={excluirOrdem}>
                Excluir orçamento de vez</Button>
            </div>
          </div>
        </CardContent></Card>
      )}
    </div>
  );
}
