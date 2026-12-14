import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { friendlyDbError } from "@/lib/db-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BrandLogo } from "@/components/brand-logo";
import { ArrowLeft, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

type LinkStatus = "verificando" | "valido" | "invalido";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Redefinir senha — BRG Tech" },
      { name: "description", content: "Defina uma nova senha para sua conta BRG Tech." },
      { property: "og:title", content: "Redefinir senha — BRG Tech" },
      { property: "og:description", content: "Defina uma nova senha para sua conta BRG Tech." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPage,
});

function ResetPage() {
  const navigate = useNavigate();
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [linkStatus, setLinkStatus] = useState<LinkStatus>("verificando");

  useEffect(() => {
    let active = true;
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const recoveryLink = hashParams.get("type") === "recovery";
    if (recoveryLink) setLinkStatus("valido");

    const { data: subscription } = supabase.auth.onAuthStateChange((event) => {
      if (active && event === "PASSWORD_RECOVERY") setLinkStatus("valido");
    });

    const timeout = window.setTimeout(() => {
      if (active && !recoveryLink) {
        setLinkStatus((current) => (current === "valido" ? current : "invalido"));
      }
    }, 1500);

    return () => {
      active = false;
      window.clearTimeout(timeout);
      subscription.subscription.unsubscribe();
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (linkStatus !== "valido") return;
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pass });
    setLoading(false);
    if (error) {
      toast.error(friendlyDbError(error));
      return;
    }
    toast.success("Senha atualizada! Entre com a nova senha.");
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 py-10">
      <div className="tech-grid-light absolute inset-0 opacity-55 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_30%,black,transparent)]" />
      <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full bg-blue-500/16 blur-3xl" />
      <div className="absolute -bottom-32 -left-28 h-80 w-80 rounded-full bg-sky-400/14 blur-3xl" />

      <div className="anim-pop relative w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-blue-100 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao site
        </Link>

        <Card className="rounded-[2rem] border-blue-100 shadow-[0_28px_72px_rgba(15,23,42,0.14)]">
          <CardHeader className="space-y-5 p-6 pb-0 sm:p-8 sm:pb-0">
            <BrandLogo />
            <span className="grid h-14 w-14 place-items-center rounded-3xl bg-slate-950 text-sky-300 shadow-[0_16px_36px_rgba(2,6,23,0.24)]">
              <KeyRound className="h-7 w-7" />
            </span>
            <div className="space-y-2">
              <CardTitle className="font-display text-3xl font-bold tracking-[-0.045em] text-slate-950">
                Definir nova senha
              </CardTitle>
              <CardDescription className="leading-relaxed">
                Use o link recebido por e-mail para redefinir sua senha com segurança.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-6 pt-6 sm:p-8 sm:pt-6">
            {linkStatus === "verificando" && (
              <div className="flex items-center justify-center gap-2 py-6 text-sm font-semibold text-slate-600">
                <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
                Validando o link…
              </div>
            )}
            {linkStatus === "invalido" && (
              <div className="space-y-5 text-center">
                <p className="leading-relaxed text-slate-600">
                  Este link é inválido ou expirou. Solicite uma nova recuperação de senha.
                </p>
                <Button asChild className="h-12 w-full rounded-full text-base">
                  <Link to="/auth">Solicitar novo link</Link>
                </Button>
              </div>
            )}
            {linkStatus === "valido" && (
              <form onSubmit={(event) => void submit(event)} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="nova-senha">Nova senha</Label>
                  <Input
                    id="nova-senha"
                    type="password"
                    minLength={6}
                    autoComplete="new-password"
                    required
                    value={pass}
                    onChange={(event) => setPass(event.target.value)}
                    placeholder="Sua nova senha"
                    className="h-12 rounded-2xl px-4 text-base"
                  />
                </div>
                <Button type="submit" className="h-12 w-full rounded-full text-base" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                  Salvar nova senha
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
        <p className="mt-6 text-center text-sm font-semibold text-slate-500">
          Área restrita · BRG Tech
        </p>
      </div>
    </main>
  );
}
