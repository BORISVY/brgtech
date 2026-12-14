import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fmtBRL, fmtDate } from "@/lib/format";
import { statusLabel } from "@/lib/brgtech";
export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [
    { title: "Dashboard — BRG Tech" },
    { name: "description", content: "Resumo das ordens, manutenções e finanças da BRG Tech." },
    { property: "og:title", content: "Dashboard — BRG Tech" },
    { property: "og:description", content: "Resumo das ordens, manutenções e finanças da BRG Tech." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Dashboard,
});
const db = supabase as never as { from: (t: string) => any };
function Dashboard() {
  const [ordens, setOrdens] = useState<any[]>([]);
  const [fin, setFin] = useState<any[]>([]);
  useEffect(() => { (async () => {
    const { data: o } = await db.from("ordens").select("*, clientes(nome)").order("created_at", { ascending: false });
    const { data: f } = await db.from("financeiro").select("*");
    setOrdens(o ?? []); setFin(f ?? []);
  })(); }, []);
  const abertas = ordens.filter(o => !["entregue","cancelado"].includes(o.status));
  const aguardando = ordens.filter(o => o.status === "orcamento_enviado");
  const prontos = ordens.filter(o => o.status === "pronto");
  const mes = new Date().toISOString().slice(0,7);
  const recebidoMes = fin.filter(f => f.tipo === "entrada" && f.status === "pago" && (f.pago_em ?? f.created_at).slice(0,7) === mes)
    .reduce((s,f) => s + Number(f.valor), 0);
  const aReceber = fin.filter(f => f.tipo === "entrada" && f.status === "pendente").reduce((s,f) => s + Number(f.valor), 0);
  const cards = [
    ["Ordens abertas", abertas.length], ["Orçamentos aguardando aprovação", aguardando.length],
    ["Prontos para retirada", prontos.length], ["Recebido no mês", fmtBRL(recebidoMes)], ["A receber", fmtBRL(aReceber)],
  ];
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-gold-gradient">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map(([t,v]) => (
          <Card key={t as string} className="border-primary/20"><CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-muted-foreground">{t}</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold">{v}</CardContent></Card>
        ))}
      </div>
      <Card className="border-primary/20"><CardHeader><CardTitle>Ordens recentes</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {ordens.slice(0,10).map(o => (
            <Link key={o.id} to="/app/ordens/$id" params={{ id: o.id }}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-3 transition hover:border-primary/50">
              <span className="font-semibold">Nº {o.numero}</span>
              <span>{o.clientes?.nome ?? "Cliente"}</span>
              {o.urgente && <Badge variant="destructive">Urgente</Badge>}
              <Badge variant="outline">{statusLabel(o.status)}</Badge>
              <span className="ml-auto text-sm text-muted-foreground">{fmtDate(o.created_at)} · {fmtBRL(Number(o.total))}</span>
            </Link>
          ))}
          {!ordens.length && <p className="text-sm text-muted-foreground">Nenhuma ordem ainda. Crie a primeira em “Ordens e orçamentos”.</p>}
        </CardContent></Card>
    </div>
  );
}
