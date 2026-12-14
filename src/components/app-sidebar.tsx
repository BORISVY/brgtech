import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import type { AppProfile } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Users, Wrench, Package, Wallet, LogOut, MonitorSmartphone } from "lucide-react";
const ITENS = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/ordens", label: "Ordens e orçamentos", icon: Wrench },
  { to: "/app/clientes", label: "Clientes", icon: Users },
  { to: "/app/pedidos", label: "Pedidos de peças", icon: Package },
  { to: "/app/financeiro", label: "Financeiro", icon: Wallet },
] as const;
export function AppSidebar({ profile }: { profile: AppProfile }) {
  const location = useLocation(); const navigate = useNavigate();
  return (
    <aside className="flex w-16 shrink-0 flex-col border-r border-primary/20 bg-card/60 p-2 sm:w-60 sm:p-4">
      <div className="mb-6 flex items-center gap-2 px-1">
        <MonitorSmartphone className="h-7 w-7 shrink-0 text-primary" />
        <div className="hidden sm:block">
          <p className="font-display text-lg font-bold leading-none text-gold-gradient">BRG Tech</p>
          <p className="text-xs text-muted-foreground">Manutenção · João</p>
        </div>
      </div>
      <nav className="flex flex-col gap-1">
        {ITENS.map(({ to, label, icon: Icon }) => {
          const ativo = to === "/app" ? location.pathname === "/app" : location.pathname.startsWith(to);
          return (
            <Link key={to} to={to} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-primary/10 ${ativo ? "bg-primary/15 font-semibold text-primary" : "text-muted-foreground"}`}>
              <Icon className="h-5 w-5 shrink-0" /><span className="hidden sm:inline">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-2">
        <p className="hidden px-1 text-xs text-muted-foreground sm:block">{profile.nome || profile.email}</p>
        <Button variant="ghost" size="sm" className="w-full justify-start"
          onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/auth" }); }}>
          <LogOut className="mr-2 h-4 w-4" /><span className="hidden sm:inline">Sair</span>
        </Button>
      </div>
    </aside>
  );
}
