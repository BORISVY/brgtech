import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useDraftState } from "@/lib/draft";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { fmtBRL, fmtDate } from "@/lib/format";
export const Route = createFileRoute("/app/pedidos")({
  head: () => ({ meta: [
    { title: "Pedidos de peças — BRG Tech" },
    { name: "description", content: "Acompanhe os pedidos e recebimentos de peças da BRG Tech." },
    { property: "og:title", content: "Pedidos de peças — BRG Tech" },
    { property: "og:description", content: "Acompanhe os pedidos e recebimentos de peças da BRG Tech." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Pedidos,
});
const db = supabase as never as { from: (t: string) => any };
const ROTULO: Record<string,string> = { a_pedir: "A pedir", pedido: "Pedido", chegou: "Chegou" };
function Pedidos() {
  const [pedidos, setPedidos] = useState<any[]>([]);
  const [ordens, setOrdens] = useState<any[]>([]);
  const [form, setForm] = useDraftState<any>("pedidos:novo", { peca: "", fornecedor: "", custo: "", link_observacao: "", ordem_id: "", data_prevista: "" });
  const carregar = async () => {
    const [{ data: p }, { data: o }] = await Promise.all([
      db.from("pedidos_pecas").select("*, ordens(numero)").order("created_at", { ascending: false }),
      db.from("ordens").select("id,numero,status").order("numero", { ascending: false }),
    ]);
    setPedidos(p ?? []); setOrdens(o ?? []);
  };
  useEffect(() => { void carregar(); }, []);
  const salvar = async () => {
    if (!form.peca.trim()) return toast.error("Informe a peça.");
    const { error } = await db.from("pedidos_pecas").insert({ peca: form.peca, fornecedor: form.fornecedor,
      custo: Number(form.custo) || 0, link_observacao: form.link_observacao,
      ordem_id: form.ordem_id || null, data_prevista: form.data_prevista || null });
    if (error) return toast.error(error.message);
    setForm({ peca: "", fornecedor: "", custo: "", link_observacao: "", ordem_id: "", data_prevista: "" });
    toast.success("Pedido de peça registrado."); void carregar();
  };
  const mudar = async (id: string, status: string) => {
    const { error } = await db.from("pedidos_pecas").update({ status }).eq("id", id);
    if (error) return toast.error(error.message); void carregar();
  };
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">BRG Tech</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-[-0.05em] text-slate-950">Pedidos de peças</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base">Controle o que foi pedido, para qual ordem e quanto custou.</p>
      </div>
      <Card className="border-primary/20"><CardHeader><CardTitle>Novo pedido</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <div><Label>Peça</Label><Input value={form.peca} onChange={e => setForm({ ...form, peca: e.target.value })} placeholder="SSD 480GB" /></div>
          <div><Label>Fornecedor</Label><Input value={form.fornecedor} onChange={e => setForm({ ...form, fornecedor: e.target.value })} /></div>
          <div><Label>Custo (R$)</Label><Input type="number" step="0.01" value={form.custo} onChange={e => setForm({ ...form, custo: e.target.value })} /></div>
          <div><Label>Ordem ligada</Label>
            <select className="min-h-11 w-full rounded-2xl border border-input bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition hover:border-blue-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/15" value={form.ordem_id}
              onChange={e => setForm({ ...form, ordem_id: e.target.value })}>
              <option value="">Sem ordem</option>
              {ordens.map(o => <option key={o.id} value={o.id}>Ordem nº {o.numero}</option>)}</select></div>
          <div><Label>Data prevista</Label><Input type="date" value={form.data_prevista} onChange={e => setForm({ ...form, data_prevista: e.target.value })} /></div>
          <div><Label>Link / observação</Label><Input value={form.link_observacao} onChange={e => setForm({ ...form, link_observacao: e.target.value })} /></div>
          <Button className="sm:col-span-3" onClick={salvar}>Registrar pedido</Button>
        </CardContent></Card>
      <div className="space-y-2">
        {pedidos.map(p => (
          <div key={p.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-3">
            <span className="font-semibold">{p.peca}</span>
            {p.fornecedor && <span className="text-sm text-muted-foreground">{p.fornecedor}</span>}
            <Badge variant="outline">{ROTULO[p.status]}</Badge>
            {p.ordens && <Link to="/app/ordens/$id" params={{ id: p.ordem_id }}><Badge variant="secondary">Ordem nº {p.ordens.numero}</Badge></Link>}
            <span className="text-sm text-muted-foreground">{fmtBRL(Number(p.custo))}{p.data_prevista ? ` · prevista ${fmtDate(p.data_prevista)}` : ""}</span>
            <span className="ml-auto flex gap-1">
              {Object.entries(ROTULO).map(([v,l]) => (
                <Button key={v} size="sm" variant={p.status === v ? "default" : "outline"} onClick={() => mudar(p.id, v)}>{l}</Button>
              ))}</span>
          </div>
        ))}
        {!pedidos.length && <p className="text-sm text-muted-foreground">Nenhum pedido de peça ainda.</p>}
      </div>
    </div>
  );
}
