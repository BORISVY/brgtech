import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { friendlyDbError } from "@/lib/db-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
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
      if (active && !recoveryLink) setLinkStatus((current) => current === "valido" ? current : "invalido");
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
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="anim-pop w-full max-w-md">
        <CardHeader>
          <CardTitle>Definir nova senha</CardTitle>
          <CardDescription>Use o link recebido por e-mail para redefinir sua senha com segurança.</CardDescription>
        </CardHeader>
        <CardContent>
          {linkStatus === "verificando" && (
            <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Validando o link…
            </div>
          )}
          {linkStatus === "invalido" && (
            <div className="space-y-4 text-center">
              <p className="text-sm text-muted-foreground">Este link é inválido ou expirou. Solicite uma nova recuperação de senha.</p>
              <Button asChild className="w-full"><Link to="/auth">Solicitar novo link</Link></Button>
            </div>
          )}
          {linkStatus === "valido" && (
            <form onSubmit={(event) => void submit(event)} className="space-y-4">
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
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar nova senha
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
