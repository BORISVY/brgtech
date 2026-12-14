import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { AppProfile } from "@/lib/auth";
import { BrandLogo, BrandMark } from "@/components/brand-logo";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Wrench,
  Package,
  Wallet,
  LogOut,
  ExternalLink,
} from "lucide-react";

const ITENS = [
  { to: "/app", label: "Dashboard", curto: "Início", icon: LayoutDashboard },
  { to: "/app/ordens", label: "Ordens e orçamentos", curto: "Ordens", icon: Wrench },
  { to: "/app/clientes", label: "Clientes", curto: "Clientes", icon: Users },
  { to: "/app/pedidos", label: "Pedidos de peças", curto: "Peças", icon: Package },
  { to: "/app/financeiro", label: "Financeiro", curto: "Financeiro", icon: Wallet },
] as const;

export function AppSidebar({ profile }: { profile: AppProfile }) {
  const location = useLocation();
  const navigate = useNavigate();

  const ativo = (to: string) =>
    to === "/app" ? location.pathname === "/app" : location.pathname.startsWith(to);

  const sair = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  };

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col overflow-hidden bg-slate-950 text-white shadow-[18px_0_50px_rgba(2,6,23,0.18)] lg:flex">
        <div className="pointer-events-none absolute -left-24 top-24 h-64 w-64 rounded-full bg-blue-600/24 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 tech-grid-dark opacity-45" />
        <div className="relative border-b border-white/10 p-6">
          <Link to="/" aria-label="Ver página pública da BRG Tech">
            <BrandLogo dark />
          </Link>
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.055] p-4 backdrop-blur">
            <p className="flex items-center gap-2 text-[0.68rem] font-bold uppercase tracking-[0.2em] text-sky-300">
              <span className="h-2 w-2 rounded-full bg-sky-300 anim-pulse-dot" />
              Central do técnico
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Ordens, clientes, peças e financeiro em um só lugar.
            </p>
          </div>
        </div>

        <nav className="relative flex-1 space-y-1.5 overflow-y-auto p-4" aria-label="Navegação do sistema">
          {ITENS.map(({ to, label, icon: Icon }) => {
            const estaAtivo = ativo(to);
            return (
              <Link
                key={to}
                to={to}
                aria-current={estaAtivo ? "page" : undefined}
                className={cn(
                  "group relative flex min-h-12 items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition duration-300",
                  estaAtivo
                    ? "bg-blue-600 text-white shadow-[0_14px_34px_rgba(37,99,235,0.42)]"
                    : "text-slate-300 hover:bg-white/[0.07] hover:text-white",
                )}
              >
                <span
                  className={cn(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-xl transition group-hover:scale-105",
                    estaAtivo ? "bg-white/16 text-white" : "bg-white/[0.06] text-sky-300",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                {label}
                {estaAtivo && <span className="ml-auto h-2 w-2 rounded-full bg-white anim-pulse-dot" />}
              </Link>
            );
          })}
        </nav>

        <div className="relative border-t border-white/10 p-4">
          <Link
            to="/"
            className="mb-2 flex min-h-11 items-center gap-3 rounded-2xl px-4 text-sm font-bold text-slate-300 transition hover:bg-white/[0.07] hover:text-white"
          >
            <ExternalLink className="h-5 w-5 text-sky-300" />
            Ver página pública
          </Link>
          <div className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.055] p-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-600 font-display text-lg font-bold text-white">
              {(profile.nome || profile.email || "J").slice(0, 1).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">{profile.nome || "João"}</p>
              <p className="truncate text-xs text-slate-400">{profile.email}</p>
            </div>
            <button
              type="button"
              onClick={sair}
              aria-label="Sair do sistema"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-95"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile: topo */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-slate-950/94 text-white shadow-[0_12px_36px_rgba(2,6,23,0.28)] backdrop-blur-xl lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4">
          <Link to="/app" className="flex items-center gap-2.5" aria-label="BRG Tech — dashboard">
            <BrandMark className="h-10 w-10 rounded-xl" />
            <span className="leading-none">
              <span className="block font-display text-lg font-bold tracking-[-0.04em]">
                BRG <span className="text-sky-400">TECH</span>
              </span>
              <span className="mt-1 block text-[0.62rem] font-bold uppercase tracking-[0.2em] text-slate-400">
                Central do técnico
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-1">
            <Link
              to="/"
              aria-label="Ver página pública"
              className="grid h-11 w-11 place-items-center rounded-2xl text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <ExternalLink className="h-5 w-5" />
            </Link>
            <button
              type="button"
              onClick={sair}
              aria-label="Sair do sistema"
              className="grid h-11 w-11 place-items-center rounded-2xl text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-95"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile: navegação inferior */}
      <nav
        className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 gap-1 rounded-[1.6rem] border border-white/12 bg-slate-950/94 p-1.5 text-white shadow-[0_20px_52px_rgba(2,6,23,0.42)] backdrop-blur-xl lg:hidden"
        aria-label="Navegação do sistema"
      >
        {ITENS.map(({ to, curto, icon: Icon }) => {
          const estaAtivo = ativo(to);
          return (
            <Link
              key={to}
              to={to}
              aria-current={estaAtivo ? "page" : undefined}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center gap-1 rounded-[1.15rem] px-1 text-[0.68rem] font-bold transition active:scale-95",
                estaAtivo ? "bg-blue-600 text-white shadow-[0_10px_26px_rgba(37,99,235,0.45)]" : "text-slate-400 hover:bg-white/[0.07] hover:text-white",
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="max-w-full truncate">{curto}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
