import { createFileRoute, Link, Outlet, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useDraftState } from "@/lib/draft";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { fmtBRL, fmtDate } from "@/lib/format";
import { statusLabel, STATUS_ORDEM, progressoChecklist } from "@/lib/brgtech";
export const Route = createFileRoute("/app/ordens")({
  head: () => ({ meta: [
    { title: "Ordens e orçamentos — BRG Tech" },
    { name: "description", content: "Gerencie ordens de serviço, manutenções e orçamentos da BRG Tech." },
    { property: "og:title", content: "Ordens e orçamentos — BRG Tech" },
    { property: "og:description", content: "Gerencie ordens de serviço, manutenções e orçamentos da BRG Tech." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Ordens,
});
const db = supabase as never as { from: (t: string) => any };
function Ordens() {
  const location = useLocation();
  const [ordens, setOrdens] = useState<any[]>([]);
  const [clientes, setClientes] = useState<any[]>([]);
  const [equip, setEquip] = useState<any[]>([]);
  const [checks, setChecks] = useState<any[]>([]);
  const [filtro, setFiltro] = useState("todas");
  const [form, setForm] = useDraftState<any>("ordens:nova", { cliente_id: "", equipamento_id: "", problema: "", urgente: false, prazo_dias: "" });
  const carregar = async () => {
    const [{ data: o }, { data: c }, { data: e }, { data: ck }] = await Promise.all([
      db.from("ordens").select("*, clientes(nome), equipamentos(marca_modelo,tipo)").order("created_at", { ascending: false }),
      db.from("clientes").select("*").order("nome"),
      db.from("equipamentos").select("*"),
      db.from("checklist_itens").select("ordem_id,feito"),
    ]);
    setOrdens(o ?? []); setClientes(c ?? []); setEquip(e ?? []); setChecks(ck ?? []);
  };
  useEffect(() => { void carregar(); }, [location.pathname]);
  if (location.pathname !== "/app/ordens") return <Outlet />;
  const criar = async () => {
    if (!form.cliente_id) return toast.error("Escolha o cliente (cadastre em Clientes se precisar).");
    const { data, error } = await db.from("ordens").insert({
      cliente_id: form.cliente_id, equipamento_id: form.equipamento_id || null,
      problema: form.problema, urgente: form.urgente,
      prazo_dias: form.prazo_dias ? Number(form.prazo_dias) : null,
    }).select("id").single();
    if (error) return toast.error(error.message);
    toast.success("Orçamento criado com checklist. Abra para detalhar serviços e valores.");
    window.location.href = `/app/ordens/${data.id}`;
  };
  const lista = ordens.filter(o => filtro === "todas" || o.status === filtro);
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">BRG Tech</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-[-0.05em] text-slate-950">Ordens e orçamentos</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base">Crie orçamentos, acompanhe aprovações e avance cada serviço com clareza.</p>
      </div>
      <Card className="border-primary/20"><CardHeader><CardTitle>Novo orçamento / ordem</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div><Label>Cliente</Label>
            <select className="min-h-11 w-full rounded-2xl border border-input bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition hover:border-blue-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/15" value={form.cliente_id}
              onChange={e => setForm({ ...form, cliente_id: e.target.value, equipamento_id: "" })}>
              <option value="">Escolher cliente…</option>
              {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></div>
          <div><Label>Equipamento</Label>
            <select className="min-h-11 w-full rounded-2xl border border-input bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition hover:border-blue-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/15" value={form.equipamento_id}
              onChange={e => setForm({ ...form, equipamento_id: e.target.value })}>
              <option value="">Sem equipamento / cadastrar depois</option>
              {equip.filter(e => e.cliente_id === form.cliente_id).map(e =>
                <option key={e.id} value={e.id}>{e.tipo} · {e.marca_modelo}</option>)}</select></div>
          <div className="sm:col-span-2"><Label>Problema relatado</Label>
            <Textarea value={form.problema} onChange={e => setForm({ ...form, problema: e.target.value })}
              placeholder="Ex.: notebook lento e esquentando muito" /></div>
          <div><Label>Prazo estimado (dias)</Label>
            <Input type="number" min="0" value={form.prazo_dias} onChange={e => setForm({ ...form, prazo_dias: e.target.value })} /></div>
          <label className="flex items-center gap-3 pt-6 text-sm">
            <Switch checked={form.urgente} onCheckedChange={v => setForm({ ...form, urgente: v })} /> É urgente</label>
          <p className="text-sm text-muted-foreground sm:col-span-2">
            Ao criar, o <strong>checklist enxuto da manutenção</strong> (8 itens: backup, prazo/urgência, fotos, testes…)
            é gerado automaticamente e a tela do orçamento já abre nele, no topo.</p>
          <Button className="sm:col-span-2" onClick={criar}>Criar orçamento e abrir o checklist</Button>
        </CardContent></Card>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant={filtro === "todas" ? "default" : "outline"} onClick={() => setFiltro("todas")}>Todas</Button>
        {STATUS_ORDEM.map(([v, l]) => (
          <Button key={v} size="sm" variant={filtro === v ? "default" : "outline"} onClick={() => setFiltro(v)}>{l}</Button>
        ))}
      </div>
      <div className="space-y-2">
        {lista.map(o => (
          <Link key={o.id} to="/app/ordens/$id" params={{ id: o.id }}
            className="flex flex-wrap items-center gap-2 rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-[0_16px_38px_rgba(37,99,235,0.12)]">
            <span className="font-semibold">Nº {o.numero}</span><span>{o.clientes?.nome}</span>
            {o.equipamentos && <span className="text-sm text-muted-foreground">{o.equipamentos.marca_modelo}</span>}
            {o.urgente && <Badge variant="destructive">Urgente</Badge>}
            <Badge variant="outline">{statusLabel(o.status)}</Badge>
            {(() => { const itens = checks.filter(x => x.ordem_id === o.id); return (
              <Badge variant="secondary">✓ Checklist {itens.filter(x => x.feito).length}/{itens.length}
                {" "}· {progressoChecklist(itens)}%</Badge> ); })()}
            <span className="ml-auto text-sm text-muted-foreground">{fmtDate(o.created_at)} · {fmtBRL(Number(o.total))}</span>
          </Link>
        ))}
        {!lista.length && <p className="text-sm text-muted-foreground">Nenhuma ordem neste filtro.</p>}
      </div>
    </div>
  );
}
