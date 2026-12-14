import { createFileRoute, Outlet, useNavigate, Link, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { AppSidebar } from "@/components/app-sidebar";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/app")({
  ssr: false,
  component: AppLayout,
});

function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, loading, aprovado } = useAuth();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", replace: true });
  }, [loading, user, navigate]);

  if ((loading && !profile) || (user && !profile && loading)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="anim-fade text-sm tracking-wide text-muted-foreground">Preparando a BRG Tech…</p>
      </div>
    );
  }

  if (!user || !profile) return null;

  if (!aprovado) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="anim-pop max-w-md space-y-3 rounded-xl border border-primary/30 bg-card p-8 text-center shadow-[0_20px_50px_oklch(0_0_0/50%)]">
          <h1 className="text-xl font-semibold">
            {profile.status === "rejeitado" ? "Acesso negado" : "Acesso aguardando aprovação"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {profile.status === "rejeitado"
              ? "O administrador rejeitou seu cadastro."
              : "Seu cadastro está aguardando aprovação do administrador."}
          </p>
          <div className="flex justify-center gap-2">
            <Button
              variant="outline"
              onClick={async () => {
                await supabase.auth.signOut();
                navigate({ to: "/auth" });
              }}
            >
              Sair
            </Button>
            <Button asChild variant="ghost">
              <Link to="/">Voltar ao início</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar profile={profile} />
      <main key={location.pathname} className="anim-page min-w-0 flex-1 overflow-auto p-4 sm:p-6">
        <Outlet />
      </main>
    </div>
  );
}
