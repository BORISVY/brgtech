import { createFileRoute, Outlet, useNavigate, Link, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { AppSidebar } from "@/components/app-sidebar";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { BrandMark } from "@/components/brand-logo";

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
      <div className="relative flex min-h-screen flex-col items-center justify-center gap-5 overflow-hidden bg-slate-950 px-4 text-white">
        <div className="tech-grid-dark absolute inset-0" />
        <div className="absolute h-72 w-72 rounded-full bg-blue-600/25 blur-3xl" />
        <BrandMark className="anim-pop relative h-20 w-20 rounded-[1.6rem]" />
        <div className="relative text-center">
          <p className="font-display text-2xl font-bold tracking-[-0.04em]">BRG <span className="text-sky-400">TECH</span></p>
          <p className="anim-fade mt-2 flex items-center gap-2 text-sm font-semibold tracking-wide text-slate-300">
            <Loader2 className="h-4 w-4 animate-spin text-sky-300" /> Preparando a BRG Tech…
          </p>
        </div>
      </div>
    );
  }

  if (!user || !profile) return null;

  if (!aprovado) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="anim-pop max-w-md space-y-3 rounded-xl border border-blue-100 bg-white p-8 text-center shadow-[0_24px_64px_rgba(15,23,42,0.14)]">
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
      <main key={location.pathname} className="anim-page min-w-0 flex-1 overflow-auto px-4 pb-28 pt-20 sm:px-6 lg:px-8 lg:pb-10 lg:pt-8">
        <div className="mx-auto w-full max-w-[1500px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
