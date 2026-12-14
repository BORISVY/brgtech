import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useDraftState } from "@/lib/draft";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { fmtDate } from "@/lib/format";
import { statusLabel, linkWhatsApp, podeExcluirCliente, TIPOS_COMPONENTE, camposComponente,
  tipoComponenteLabel, resumoComponente, condicaoComponente, labelCondicao } from "@/lib/brgtech";
export const Route = createFileRoute("/app/clientes")({
  head: () => ({ meta: [
    { title: "Clientes — BRG Tech" },
    { name: "description", content: "Cadastro e histórico dos clientes e equipamentos da BRG Tech." },
    { property: "og:title", content: "Clientes — BRG Tech" },
    { property: "og:description", content: "Cadastro e histórico dos clientes e equipamentos da BRG Tech." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Clientes,
});
const db = supabase as never as { from: (t: string) => any };
const sel = "min-h-11 w-full rounded-2xl border border-input bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition hover:border-blue-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/15";
const hojeISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const compVazio = () => ({ id: "", tipo: "processador", marca: "", modelo: "", specs: {} as Record<string, string>,
  especificacoes: "", quantidade: 1, numero_serie: "", observacoes: "",
  condicao: "usado", data_instalacao: hojeISO() });

function Clientes() {
  const [clientes, setClientes] = useState<any[]>([]);
  const [equip, setEquip] = useState<any[]>([]);
  const [componentes, setComponentes] = useState<any[]>([]);
  const [compErro, setCompErro] = useState("");
  const [ordens, setOrdens] = useState<any[]>([]);
  const [busca, setBusca] = useState("");
  const [form, setForm] = useDraftState("clientes:novo", { nome: "", whatsapp: "", endereco: "", observacoes: "" });
  const [eqForm, setEqForm] = useDraftState<Record<string, any>>("clientes:equipamentos", {});
  const [abertos, setAbertos] = useDraftState<Record<string, boolean>>("clientes:abertos", {});
  const [compForm, setCompForm] = useDraftState<Record<string, any>>("clientes:componentes", {});
  const [mostrarNovoCliente, setMostrarNovoCliente] = useDraftState("clientes:mostrar-novo", false);
  const [paineis, setPaineis] = useDraftState<Record<string, string>>("clientes:paineis", {});
  const [clienteForm, setClienteForm] = useDraftState<Record<string, any>>("clientes:editar", {});
  const carregar = async () => {
    const [{ data: c }, { data: e }, { data: o }, comp] = await Promise.all([
      db.from("clientes").select("*").order("nome"),
      db.from("equipamentos").select("*").order("created_at"),
      db.from("ordens").select("id,numero,status,cliente_id").order("created_at", { ascending: false }),
      db.from("equipamento_componentes").select("*").order("created_at"),
    ]);
    setClientes(c ?? []); setEquip(e ?? []); setOrdens(o ?? []);
    if (comp.error) { setComponentes([]); setCompErro(comp.error.message); }
    else { setComponentes(comp.data ?? []); setCompErro(""); }
  };
  useEffect(() => { void carregar(); }, []);
  const salvar = async () => {
    if (!form.nome.trim()) return toast.error("Informe o nome do cliente.");
    const { error } = await db.from("clientes").insert(form);
    if (error) return toast.error(error.message);
    setForm({ nome: "", whatsapp: "", endereco: "", observacoes: "" });
    setMostrarNovoCliente(false); toast.success("Cliente cadastrado."); void carregar();
  };
  const ordensDoCliente = (clienteId: string) => ordens.filter(o => o.cliente_id === clienteId);
  const equipDoCliente = (clienteId: string) => equip.filter(e => e.cliente_id === clienteId);
  const alternarPainel = (c: any, painel: string) => {
    const abrir = paineis[c.id] !== painel;
    if (abrir && painel === "editar" && !clienteForm[c.id])
      setClienteForm({ ...clienteForm, [c.id]: { nome: c.nome ?? "", whatsapp: c.whatsapp ?? "",
        endereco: c.endereco ?? "", observacoes: c.observacoes ?? "" } });
    setPaineis({ ...paineis, [c.id]: abrir ? painel : "" });
  };
  const salvarCliente = async (c: any) => {
    const f = clienteForm[c.id] ?? {};
    if (!f.nome?.trim()) return toast.error("Informe o nome do cliente.");
    const { error } = await db.from("clientes").update({
      nome: f.nome.trim(), whatsapp: (f.whatsapp ?? "").trim(),
      endereco: (f.endereco ?? "").trim(), observacoes: (f.observacoes ?? "").trim(),
      updated_at: new Date().toISOString(),
    }).eq("id", c.id);
    if (error) return toast.error(error.message);
    const proximos = { ...clienteForm }; delete proximos[c.id]; setClienteForm(proximos);
    setPaineis({ ...paineis, [c.id]: "" });
    toast.success("Cadastro do cliente atualizado."); void carregar();
  };
  const excluirCliente = async (c: any) => {
    const ordensCliente = ordensDoCliente(c.id);
    if (!podeExcluirCliente(ordensCliente.length))
      return toast.error(
        `${c.nome} tem ${ordensCliente.length} ordem(ns)/orçamento(s). ` +
        "Exclua primeiro os orçamentos de teste ou mantenha o cadastro para preservar o histórico.");
    const equipamentosCliente = equipDoCliente(c.id);
    const totalComponentes = componentes.filter(comp =>
      equipamentosCliente.some(e => e.id === comp.equipamento_id)).length;
    if (!window.confirm(
      `Excluir de vez o cliente ${c.nome}?\n\n` +
      (equipamentosCliente.length
        ? `Isso apaga também ${equipamentosCliente.length} equipamento(s) e ${totalComponentes} componente(s). `
        : "") + "Não dá para desfazer.")) return;
    const { data: excluidos, error } = await db.from("clientes").delete().eq("id", c.id).select("id");
    if (error) return toast.error(error.message);
    if (!excluidos?.length) return toast.error("O banco não permitiu excluir este cliente.");
    toast.success("Cliente excluído."); void carregar();
  };
  const salvarEquip = async (clienteId: string) => {
    const f = eqForm[clienteId] ?? {};
    if (!f.marca_modelo?.trim()) return toast.error("Informe marca/modelo do equipamento.");
    const { data, error } = await db.from("equipamentos").insert({ cliente_id: clienteId, tipo: f.tipo ?? "notebook",
      marca_modelo: f.marca_modelo, numero_serie: f.numero_serie ?? "", observacoes: f.observacoes ?? "" })
      .select("id").single();
    if (error) return toast.error(error.message);
    setEqForm({ ...eqForm, [clienteId]: {} });
    setPaineis({ ...paineis, [clienteId]: "equipamentos" });
    if (data?.id) setAbertos({ ...abertos, [data.id]: true });
    toast.success("Equipamento cadastrado. Agora adicione os componentes dele abaixo."); void carregar();
  };
  const formComp = (equipId: string) => compForm[equipId] ?? compVazio();
  const setFormComp = (equipId: string, patch: any) =>
    setCompForm({ ...compForm, [equipId]: { ...formComp(equipId), ...patch } });
  const salvarComp = async (equipId: string) => {
    const f = formComp(equipId);
    if (!f.marca.trim() && !f.modelo.trim())
      return toast.error("Informe pelo menos a marca ou o modelo do componente.");
    const specs = Object.fromEntries(Object.entries(f.specs ?? {})
      .filter(([, v]) => String(v).trim()).map(([k, v]) => [k, String(v).trim()]));
    const payload = { equipamento_id: equipId, tipo: f.tipo, marca: f.marca.trim(), modelo: f.modelo.trim(),
      specs, especificacoes: f.especificacoes.trim(), quantidade: Math.max(1, Number(f.quantidade) || 1),
      numero_serie: f.numero_serie.trim(), observacoes: f.observacoes.trim(),
      condicao: f.condicao, data_instalacao: f.data_instalacao || hojeISO() };
    const { error } = f.id
      ? await db.from("equipamento_componentes").update(payload).eq("id", f.id)
      : await db.from("equipamento_componentes").insert(payload);
    if (error) return toast.error(error.message);
    setCompForm({ ...compForm, [equipId]: compVazio() });
    toast.success(f.id ? "Componente atualizado." : "Componente adicionado ao equipamento.");
    void carregar();
  };
  const editarComp = (equipId: string, comp: any) => {
    setAbertos({ ...abertos, [equipId]: true });
    setCompForm({ ...compForm, [equipId]: { id: comp.id, tipo: comp.tipo, marca: comp.marca ?? "",
      modelo: comp.modelo ?? "", specs: comp.specs ?? {}, especificacoes: comp.especificacoes ?? "",
      quantidade: comp.quantidade ?? 1, numero_serie: comp.numero_serie ?? "",
      observacoes: comp.observacoes ?? "", condicao: comp.condicao ?? "usado",
      data_instalacao: (comp.data_instalacao ?? hojeISO()).slice(0, 10) } });
  };
  const excluirComp = async (comp: any) => {
    if (!window.confirm(`Excluir ${tipoComponenteLabel(comp.tipo)} ${comp.marca} ${comp.modelo} deste equipamento?`)) return;
    const { error } = await db.from("equipamento_componentes").delete().eq("id", comp.id);
    if (error) return toast.error(error.message);
    toast.success("Componente excluído."); void carregar();
  };
  const filtrados = clientes.filter(c => (c.nome + c.whatsapp).toLowerCase().includes(busca.toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">BRG Tech</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-[-0.05em] text-slate-950">Clientes</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base">Cadastre clientes, equipamentos e cada componente com histórico organizado.</p>
      </div>
        <Button className="ml-auto" variant={mostrarNovoCliente ? "secondary" : "default"}
          onClick={() => setMostrarNovoCliente(!mostrarNovoCliente)}>
          {mostrarNovoCliente ? "Fechar cadastro" : "Novo cliente"}</Button>
      </div>
      {compErro && (
        <Card className="border-destructive/40"><CardContent className="pt-4 text-sm">
          Os componentes ainda não estão ativos no banco. Rode o SQL novo
          {" "}<code>supabase/migrations/20261214130000_brgtech_componentes.sql</code>{" "}
          no SQL Editor do Supabase e recarregue esta página. ({compErro})
        </CardContent></Card>
      )}
      {mostrarNovoCliente && (
      <Card className="border-primary/20"><CardHeader><CardTitle>Novo cliente</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div><Label>Nome</Label><Input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} /></div>
          <div><Label>WhatsApp</Label><Input value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} placeholder="(17) 99999-9999" /></div>
          <div><Label>Endereço (opcional)</Label><Input value={form.endereco} onChange={e => setForm({ ...form, endereco: e.target.value })} /></div>
          <div><Label>Observações</Label><Textarea value={form.observacoes} onChange={e => setForm({ ...form, observacoes: e.target.value })} /></div>
          <Button className="sm:col-span-2" onClick={salvar}>Cadastrar cliente</Button>
        </CardContent></Card>
      )}
      <Input placeholder="Buscar por nome ou telefone…" value={busca} onChange={e => setBusca(e.target.value)} />
      <div className="space-y-3">
        {filtrados.map(c => (
          <Card key={c.id} className="border-primary/20"><CardContent className="space-y-3 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-semibold">{c.nome}</span>
              {c.whatsapp && <Button asChild size="sm" variant="outline">
                <a href={linkWhatsApp(c.whatsapp, `Olá, ${c.nome}! Aqui é o João, da BRG Tech.`)} target="_blank" rel="noreferrer">{c.whatsapp}</a></Button>}
              {c.endereco && <span className="text-sm text-muted-foreground">{c.endereco}</span>}
            </div>
            {c.observacoes && <p className="text-sm text-muted-foreground">{c.observacoes}</p>}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <Button size="sm" variant={paineis[c.id] === "equipamentos" ? "default" : "outline"}
                onClick={() => alternarPainel(c, "equipamentos")}>
                Equipamentos ({equipDoCliente(c.id).length})</Button>
              <Button size="sm" variant={paineis[c.id] === "ordens" ? "default" : "outline"}
                onClick={() => alternarPainel(c, "ordens")}>
                Ordens ({ordensDoCliente(c.id).length})</Button>
              <Button size="sm" variant={paineis[c.id] === "editar" ? "default" : "outline"}
                onClick={() => alternarPainel(c, "editar")}>Editar cliente</Button>
              <Button size="sm" variant="destructive" onClick={() => excluirCliente(c)}>
                Excluir cliente</Button>
            </div>

            {paineis[c.id] === "editar" && (
              <div className="rounded-lg border border-primary/30 p-3">
                <p className="mb-3 text-sm font-semibold">Editar cadastro do cliente</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div><Label>Nome</Label><Input value={clienteForm[c.id]?.nome ?? ""}
                    onChange={e => setClienteForm({ ...clienteForm,
                      [c.id]: { ...clienteForm[c.id], nome: e.target.value } })} /></div>
                  <div><Label>WhatsApp</Label><Input value={clienteForm[c.id]?.whatsapp ?? ""}
                    onChange={e => setClienteForm({ ...clienteForm,
                      [c.id]: { ...clienteForm[c.id], whatsapp: e.target.value } })} /></div>
                  <div><Label>Endereço (opcional)</Label><Input value={clienteForm[c.id]?.endereco ?? ""}
                    onChange={e => setClienteForm({ ...clienteForm,
                      [c.id]: { ...clienteForm[c.id], endereco: e.target.value } })} /></div>
                  <div><Label>Observações</Label><Textarea value={clienteForm[c.id]?.observacoes ?? ""}
                    onChange={e => setClienteForm({ ...clienteForm,
                      [c.id]: { ...clienteForm[c.id], observacoes: e.target.value } })} /></div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button onClick={() => salvarCliente(c)}>Salvar cliente</Button>
                  <Button variant="outline" onClick={() => alternarPainel(c, "editar")}>Cancelar</Button>
                </div>
              </div>
            )}

            {paineis[c.id] === "equipamentos" && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">Equipamentos e componentes
                <span className="ml-2 font-normal text-muted-foreground">
                  (o cliente pode ter vários computadores/notebooks, cada um com todas as peças)</span></p>
              {equip.filter(e => e.cliente_id === c.id).map(e => {
                const comps = componentes.filter(x => x.equipamento_id === e.id);
                const totalPecas = comps.reduce((s, x) => s + (Number(x.quantidade) || 1), 0);
                const aberto = !!abertos[e.id];
                const f = formComp(e.id);
                return (
                  <div key={e.id} className="rounded-lg border border-border p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">{e.tipo === "notebook" ? "Notebook" : "Computador"}</Badge>
                      <span className="font-semibold">{e.marca_modelo}</span>
                      {e.numero_serie && <span className="text-sm text-muted-foreground">SN {e.numero_serie}</span>}
                      <span className="text-sm text-muted-foreground">
                        {comps.length ? `${comps.length} componente(s) · ${totalPecas} peça(s)` : "nenhum componente cadastrado"}</span>
                      <Button size="sm" className="ml-auto" variant={aberto ? "secondary" : "default"}
                        onClick={() => setAbertos({ ...abertos, [e.id]: !aberto })}>
                        {aberto ? "Fechar componentes" : "Ver / adicionar componentes"}</Button>
                    </div>
                    {e.observacoes && <p className="mt-1 text-sm text-muted-foreground">{e.observacoes}</p>}
                    {aberto && (
                      <div className="mt-3 space-y-3">
                        <div className="space-y-2">
                          {comps.map(comp => {
                            const cond = condicaoComponente(comp);
                            const resumo = resumoComponente(comp);
                            return (
                              <div key={comp.id} className="rounded-lg border border-border bg-background/40 p-2.5 text-sm">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge variant="secondary">{tipoComponenteLabel(comp.tipo)}</Badge>
                                  <span className="font-semibold">{[comp.marca, comp.modelo].filter(Boolean).join(" ")}</span>
                                  {Number(comp.quantidade) > 1 && <Badge variant="outline">×{comp.quantidade}</Badge>}
                                  <Badge variant={cond.efetiva === "novo" ? "default" : "outline"}>
                                    {labelCondicao(comp)}</Badge>
                                  <span className="text-xs text-muted-foreground">
                                    instalado/cadastrado em {fmtDate(comp.data_instalacao)}</span>
                                  <span className="ml-auto flex gap-1">
                                    <Button size="sm" variant="ghost" onClick={() => editarComp(e.id, comp)}>Editar</Button>
                                    <Button size="sm" variant="ghost" onClick={() => excluirComp(comp)}>Excluir</Button>
                                  </span>
                                </div>
                                {resumo && <p className="mt-1 text-muted-foreground">{resumo}</p>}
                                {(comp.numero_serie || comp.observacoes) && (
                                  <p className="mt-0.5 text-xs text-muted-foreground">
                                    {comp.numero_serie ? `Nº de série: ${comp.numero_serie}` : ""}
                                    {comp.numero_serie && comp.observacoes ? " · " : ""}{comp.observacoes}</p>)}
                              </div>
                            );
                          })}
                          {!comps.length && <p className="text-sm text-muted-foreground">
                            Nenhuma peça cadastrada ainda. Adicione processador, placa-mãe, memórias,
                            armazenamento, fonte, ventoinhas e o resto do equipamento abaixo.</p>}
                        </div>

                        <div className="rounded-lg border border-primary/30 p-3">
                          <p className="mb-2 text-sm font-semibold">
                            {f.id ? "Editar componente" : "Adicionar componente"}</p>
                          <div className="grid gap-2 sm:grid-cols-3">
                            <div><Label>Tipo de peça</Label>
                              <select className={sel} value={f.tipo}
                                onChange={ev => setFormComp(e.id, { tipo: ev.target.value, specs: {} })}>
                                {TIPOS_COMPONENTE.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                              </select></div>
                            <div><Label>Marca</Label>
                              <Input placeholder="Ex.: Intel / AMD / Kingston" value={f.marca}
                                onChange={ev => setFormComp(e.id, { marca: ev.target.value })} /></div>
                            <div><Label>Modelo</Label>
                              <Input placeholder="Ex.: Core i5-12400F" value={f.modelo}
                                onChange={ev => setFormComp(e.id, { modelo: ev.target.value })} /></div>
                            {camposComponente(f.tipo).map(campo => (
                              <div key={campo.key}><Label>{campo.label}</Label>
                                <Input placeholder={campo.placeholder} value={f.specs?.[campo.key] ?? ""}
                                  onChange={ev => setFormComp(e.id,
                                    { specs: { ...f.specs, [campo.key]: ev.target.value } })} /></div>
                            ))}
                            <div><Label>Quantidade</Label>
                              <Input type="number" min="1" step="1" value={f.quantidade}
                                onChange={ev => setFormComp(e.id, { quantidade: ev.target.value })} />
                              <p className="mt-1 text-xs text-muted-foreground">
                                Ex.: 2 pentes de RAM iguais, 3 ventoinhas, 2 SSDs.</p></div>
                            <div><Label>Condição</Label>
                              <select className={sel} value={f.condicao}
                                onChange={ev => setFormComp(e.id, { condicao: ev.target.value })}>
                                <option value="novo">Novo</option><option value="usado">Usado</option></select>
                              <p className="mt-1 text-xs text-muted-foreground">
                                Peça nova vira “usado” automaticamente 30 dias após a data abaixo.</p></div>
                            <div><Label>Data de instalação / cadastro</Label>
                              <Input type="date" value={f.data_instalacao}
                                onChange={ev => setFormComp(e.id, { data_instalacao: ev.target.value })} /></div>
                            <div><Label>Nº de série (opcional)</Label>
                              <Input value={f.numero_serie}
                                onChange={ev => setFormComp(e.id, { numero_serie: ev.target.value })} /></div>
                            <div className="sm:col-span-2"><Label>Especificações extras (opcional)</Label>
                              <Input placeholder="Qualquer detalhe a mais da peça" value={f.especificacoes}
                                onChange={ev => setFormComp(e.id, { especificacoes: ev.target.value })} /></div>
                            <div><Label>Observações</Label>
                              <Input value={f.observacoes}
                                onChange={ev => setFormComp(e.id, { observacoes: ev.target.value })} /></div>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <Button onClick={() => salvarComp(e.id)}>
                              {f.id ? "Salvar componente" : "Adicionar componente"}</Button>
                            {f.id && <Button variant="outline"
                              onClick={() => setCompForm({ ...compForm, [e.id]: compVazio() })}>
                              Cancelar edição</Button>}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {!equip.some(e => e.cliente_id === c.id) &&
                <p className="text-sm text-muted-foreground">Nenhum equipamento cadastrado para este cliente.</p>}
              <p className="pt-2 text-sm font-semibold">Adicionar equipamento</p>
              <div className="grid gap-2 sm:grid-cols-4">
              <select className={sel} value={eqForm[c.id]?.tipo ?? "notebook"}
                onChange={e => setEqForm({ ...eqForm, [c.id]: { ...eqForm[c.id], tipo: e.target.value } })}>
                <option value="notebook">Notebook</option><option value="computador">Computador</option></select>
              <Input placeholder="Marca/modelo do equipamento" value={eqForm[c.id]?.marca_modelo ?? ""}
                onChange={e => setEqForm({ ...eqForm, [c.id]: { ...eqForm[c.id], marca_modelo: e.target.value } })} />
              <Input placeholder="Nº de série (opcional)" value={eqForm[c.id]?.numero_serie ?? ""}
                onChange={e => setEqForm({ ...eqForm, [c.id]: { ...eqForm[c.id], numero_serie: e.target.value } })} />
              <Button variant="outline" onClick={() => salvarEquip(c.id)}>Adicionar equipamento</Button>
              </div>
            </div>
            )}

            {paineis[c.id] === "ordens" && (
              <div className="space-y-2">
                <p className="text-sm font-semibold">Ordens e orçamentos</p>
                <div className="flex flex-wrap gap-2">
                  {ordensDoCliente(c.id).map(o => (
                    <Link key={o.id} to="/app/ordens/$id" params={{ id: o.id }}>
                      <Badge variant="secondary">Ordem nº {o.numero} · {statusLabel(o.status)}</Badge></Link>
                  ))}
                  {!ordensDoCliente(c.id).length &&
                    <p className="text-sm text-muted-foreground">Nenhuma ordem para este cliente.</p>}
                </div>
              </div>
            )}
          </CardContent></Card>
        ))}
        {!filtrados.length && <p className="text-sm text-muted-foreground">Nenhum cliente encontrado.</p>}
      </div>
    </div>
  );
}
