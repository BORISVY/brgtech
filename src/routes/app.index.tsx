import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { fmtBRL, fmtDate } from "@/lib/format";
import { STATUS_ORDEM, statusLabel } from "@/lib/brgtech";
import {
  ArrowRight,
  CircleDollarSign,
  ClipboardList,
  Package,
  PackageCheck,
  Plus,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";

export const Route = createFileRoute("/app/")({ component: Dashboard });
const db = supabase as never as { from: (t: string) => any };

function Dashboard() {
  const [ordens, setOrdens] = useState<any[]>([]);
  const [fin, setFin] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const { data: o } = await db
        .from("ordens")
        .select("*, clientes(nome)")
        .order("created_at", { ascending: false });
      const { data: f } = await db.from("financeiro").select("*");
      setOrdens(o ?? []);
      setFin(f ?? []);
    })();
  }, []);

  const abertas = ordens.filter((o) => !["entregue", "cancelado"].includes(o.status));
  const aguardando = ordens.filter((o) => o.status === "orcamento_enviado");
  const prontos = ordens.filter((o) => o.status === "pronto");
  const mes = new Date().toISOString().slice(0, 7);
  const recebidoMes = fin
    .filter(
      (f) =>
        f.tipo === "entrada" &&
        f.status === "pago" &&
        (f.pago_em ?? f.created_at).slice(0, 7) === mes,
    )
    .reduce((s, f) => s + Number(f.valor), 0);
  const aReceber = fin
    .filter((f) => f.tipo === "entrada" && f.status === "pendente")
    .reduce((s, f) => s + Number(f.valor), 0);

  const cards = [
    { titulo: "Ordens abertas", valor: abertas.length, detalhe: "Em andamento agora", icon: Wrench },
    {
      titulo: "Aguardando aprovação",
      valor: aguardando.length,
      detalhe: "Orçamentos enviados",
      icon: ClipboardList,
    },
    {
      titulo: "Prontos para retirada",
      valor: prontos.length,
      detalhe: "Avisar ou entregar",
      icon: PackageCheck,
    },
    {
      titulo: "Recebido no mês",
      valor: fmtBRL(recebidoMes),
      detalhe: "Entradas já pagas",
      icon: Wallet,
    },
    {
      titulo: "A receber",
      valor: fmtBRL(aReceber),
      detalhe: "Entradas pendentes",
      icon: CircleDollarSign,
    },
  ];

  const acoes = [
    { to: "/app/ordens", titulo: "Novo orçamento", texto: "Criar ordem de serviço", icon: Plus },
    { to: "/app/clientes", titulo: "Clientes", texto: "Equipamentos e peças", icon: Users },
    { to: "/app/pedidos", titulo: "Pedidos de peças", texto: "Acompanhar compras", icon: Package },
    { to: "/app/financeiro", titulo: "Financeiro", texto: "Entradas e saídas", icon: Wallet },
  ] as const;

  const pipeline = STATUS_ORDEM.filter(([status]) => status !== "cancelado").map(
    ([status, label]) => ({
      status,
      label,
      total: ordens.filter((o) => o.status === status).length,
    }),
  );
  const maiorPipeline = Math.max(1, ...pipeline.map((item) => item.total));

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] bg-slate-950 p-6 text-white shadow-[0_24px_64px_rgba(2,6,23,0.24)] sm:p-8">
        <div className="tech-grid-dark absolute inset-0 opacity-70" />
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-blue-600/32 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-sky-300">
              <span className="h-2 w-2 rounded-full bg-sky-300 anim-pulse-dot" />
              Central do técnico
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.05em] sm:text-5xl">
              Dashboard
            </h1>
            <p className="mt-3 max-w-2xl leading-relaxed text-slate-300">
              Veja o que precisa de atenção, acompanhe as ordens e comece o próximo serviço sem
              procurar em várias telas.
            </p>
          </div>
          <Link
            to="/app/ordens"
            className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-[0_14px_34px_rgba(37,99,235,0.42)] transition hover:-translate-y-0.5 hover:bg-blue-500 active:scale-[0.98]"
          >
            <Plus className="h-5 w-5 transition group-hover:rotate-90" />
            Novo orçamento
          </Link>
        </div>
      </section>

      <section aria-label="Ações rápidas" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {acoes.map((acao) => {
          const Icon = acao.icon;
          return (
            <Link
              key={acao.to}
              to={acao.to}
              className="group rounded-[1.6rem] border border-blue-100 bg-white p-4 shadow-[0_14px_38px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-[0_20px_48px_rgba(37,99,235,0.14)] sm:p-5"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white">
                <Icon className="h-6 w-6" />
              </span>
              <span className="mt-4 flex items-center justify-between gap-2 font-display text-base font-bold tracking-[-0.025em] text-slate-950 sm:text-lg">
                {acao.titulo}
                <ArrowRight className="h-4 w-4 shrink-0 text-blue-500 transition group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block text-sm text-slate-500">{acao.texto}</span>
            </Link>
          );
        })}
      </section>

      <section aria-label="Resumo da operação" className="anim-stagger grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.titulo} className="overflow-hidden">
              <CardHeader className="space-y-3 pb-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-slate-950 text-sky-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="h-2 w-2 rounded-full bg-blue-500 anim-pulse-dot" />
                </div>
                <CardTitle className="font-sans text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                  {card.titulo}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="truncate font-display text-2xl font-bold tracking-[-0.04em] text-slate-950 sm:text-3xl">
                  {card.valor}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{card.detalhe}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <Card>
          <CardHeader>
            <CardTitle>Fluxo das ordens</CardTitle>
            <p className="text-sm text-muted-foreground">
              Quantidade atual em cada etapa, sem contar canceladas.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {pipeline.map((item) => (
              <div key={item.status}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-slate-700">{item.label}</span>
                  <span className="font-display text-base font-bold text-slate-950">{item.total}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-blue-50">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-700 via-blue-500 to-sky-400 transition-all duration-700"
                    style={{ width: `${Math.max(item.total ? 10 : 0, (item.total / maiorPipeline) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle>Ordens recentes</CardTitle>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Toque em uma ordem para abrir o resumo e as seções.
              </p>
            </div>
            <Link
              to="/app/ordens"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
            >
              Ver todas <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {ordens.slice(0, 8).map((o) => (
              <Link
                key={o.id}
                to="/app/ordens/$id"
                params={{ id: o.id }}
                className="group flex flex-wrap items-center gap-x-3 gap-y-2 rounded-3xl border border-slate-200 bg-white p-4 transition duration-300 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-[0_16px_38px_rgba(37,99,235,0.12)]"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-slate-950 font-display text-sm font-bold text-white">
                  {o.numero}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-slate-950">
                    {o.clientes?.nome ?? "Cliente"}
                  </span>
                  <span className="mt-0.5 block text-xs font-semibold text-slate-500">
                    {fmtDate(o.created_at)} · {fmtBRL(Number(o.total))}
                  </span>
                </span>
                {o.urgente && <Badge variant="destructive">Urgente</Badge>}
                <Badge variant="outline">{statusLabel(o.status)}</Badge>
                <ArrowRight className="h-4 w-4 text-blue-500 transition group-hover:translate-x-1" />
              </Link>
            ))}
            {!ordens.length && (
              <div className="rounded-3xl border border-dashed border-blue-200 bg-blue-50/60 p-6 text-center">
                <Wrench className="mx-auto h-9 w-9 text-blue-500" />
                <p className="mt-3 font-bold text-slate-900">Nenhuma ordem ainda</p>
                <p className="mt-1 text-sm text-slate-600">
                  Crie a primeira em “Ordens e orçamentos”.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
