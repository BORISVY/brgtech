import { createFileRoute } from "@tanstack/react-router";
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
export const Route = createFileRoute("/app/financeiro")({
  head: () => ({ meta: [
    { title: "Financeiro — BRG Tech" },
    { name: "description", content: "Controle de receitas, despesas e pagamentos da BRG Tech." },
    { property: "og:title", content: "Financeiro — BRG Tech" },
    { property: "og:description", content: "Controle de receitas, despesas e pagamentos da BRG Tech." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Financeiro,
});
const db = supabase as never as { from: (t: string) => any };
function Financeiro() {
  const [lanc, setLanc] = useState<any[]>([]);
  const [ordens, setOrdens] = useState<any[]>([]);
  const [form, setForm] = useDraftState<any>("financeiro:novo", { tipo: "entrada", descricao: "", valor: "", forma_pagamento: "pix", status: "pendente", vencimento: "", ordem_id: "" });
  const carregar = async () => {
    const [{ data: f }, { data: o }] = await Promise.all([
      db.from("financeiro").select("*, ordens(numero)").order("created_at", { ascending: false }),
      db.from("ordens").select("id,numero").order("numero", { ascending: false }),
    ]);
    setLanc(f ?? []); setOrdens(o ?? []);
  };
  useEffect(() => { void carregar(); }, []);
  const salvar = async () => {
    if (!form.descricao.trim() || !Number(form.valor)) return toast.error("Informe descrição e valor.");
    const { error } = await db.from("financeiro").insert({ tipo: form.tipo, descricao: form.descricao,
      valor: Number(form.valor), forma_pagamento: form.forma_pagamento, status: form.status,
      vencimento: form.vencimento || null, ordem_id: form.ordem_id || null,
      pago_em: form.status === "pago" ? new Date().toISOString().slice(0,10) : null });
    if (error) return toast.error(error.message);
    setForm({ ...form, descricao: "", valor: "", vencimento: "" }); toast.success("Lançamento salvo."); void carregar();
  };
  const alternar = async (l: any) => {
    const status = l.status === "pago" ? "pendente" : "pago";
    const { error } = await db.from("financeiro").update({ status,
      pago_em: status === "pago" ? new Date().toISOString().slice(0,10) : null }).eq("id", l.id);
    if (error) return toast.error(error.message); void carregar();
  };
  const mes = new Date().toISOString().slice(0,7);
  const soma = (fn: (l: any) => boolean) => lanc.filter(fn).reduce((s,l) => s + Number(l.valor), 0);
  const resumo = [
    ["Recebido no mês", soma(l => l.tipo === "entrada" && l.status === "pago" && (l.pago_em ?? l.created_at).slice(0,7) === mes)],
    ["A receber", soma(l => l.tipo === "entrada" && l.status === "pendente")],
    ["Saídas pagas no mês", soma(l => l.tipo === "saida" && l.status === "pago" && (l.pago_em ?? l.created_at).slice(0,7) === mes)],
    ["A pagar", soma(l => l.tipo === "saida" && l.status === "pendente")],
  ];
  const sel = "min-h-11 w-full rounded-2xl border border-input bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition hover:border-blue-300 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/15";
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">BRG Tech</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-[-0.05em] text-slate-950">Financeiro</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 sm:text-base">Entradas, saídas, pendências e o resultado do mês em uma visão simples.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {resumo.map(([t,v]) => (
          <Card key={t as string} className="border-primary/20"><CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-muted-foreground">{t}</CardTitle></CardHeader>
            <CardContent className="text-xl font-bold">{fmtBRL(v as number)}</CardContent></Card>
        ))}
      </div>
      <Card className="border-primary/20"><CardHeader><CardTitle>Novo lançamento</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          <div><Label>Tipo</Label><select className={sel} value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
            <option value="entrada">Entrada</option><option value="saida">Saída</option></select></div>
          <div><Label>Descrição</Label><Input value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} /></div>
          <div><Label>Valor (R$)</Label><Input type="number" step="0.01" value={form.valor} onChange={e => setForm({ ...form, valor: e.target.value })} /></div>
          <div><Label>Forma de pagamento</Label><select className={sel} value={form.forma_pagamento} onChange={e => setForm({ ...form, forma_pagamento: e.target.value })}>
            <option value="pix">Pix</option><option value="dinheiro">Dinheiro</option><option value="cartao">Cartão</option></select></div>
          <div><Label>Status</Label><select className={sel} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
            <option value="pendente">Pendente</option><option value="pago">Pago</option></select></div>
          <div><Label>Vencimento</Label><Input type="date" value={form.vencimento} onChange={e => setForm({ ...form, vencimento: e.target.value })} /></div>
          <div><Label>Ordem ligada (opcional)</Label><select className={sel} value={form.ordem_id} onChange={e => setForm({ ...form, ordem_id: e.target.value })}>
            <option value="">Sem ordem</option>{ordens.map(o => <option key={o.id} value={o.id}>Ordem nº {o.numero}</option>)}</select></div>
          <Button className="sm:col-span-2" onClick={salvar}>Salvar lançamento</Button>
        </CardContent></Card>
      <div className="space-y-2">
        {lanc.map(l => (
          <div key={l.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-3">
            <Badge variant={l.tipo === "entrada" ? "default" : "destructive"}>{l.tipo === "entrada" ? "Entrada" : "Saída"}</Badge>
            <span className="font-medium">{l.descricao}</span>
            {l.ordens && <Badge variant="secondary">Ordem nº {l.ordens.numero}</Badge>}
            <span className="text-sm capitalize text-muted-foreground">{l.forma_pagamento === "cartao" ? "cartão" : l.forma_pagamento}</span>
            {l.vencimento && <span className="text-sm text-muted-foreground">vence {fmtDate(l.vencimento)}</span>}
            <span className="ml-auto font-semibold">{fmtBRL(Number(l.valor))}</span>
            <Button size="sm" variant={l.status === "pago" ? "default" : "outline"} onClick={() => alternar(l)}>
              {l.status === "pago" ? "Pago" : "Pendente"}</Button>
          </div>
        ))}
        {!lanc.length && <p className="text-sm text-muted-foreground">Nenhum lançamento ainda.</p>}
      </div>
    </div>
  );
}
