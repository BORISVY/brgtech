import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { friendlyDbError } from "@/lib/db-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Loader2, MailCheck, MonitorSmartphone } from "lucide-react";
import { toast } from "sonner";

type Modo = "entrar" | "criar" | "recuperar";
type SocialProvider = "google" | "lovable";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar ou criar conta — BRG Tech" },
      { name: "description", content: "Acesse sua conta BRG Tech por e-mail, Google ou Lovable." },
      { property: "og:title", content: "Entrar ou criar conta — BRG Tech" },
      { property: "og:description", content: "Acesse sua conta BRG Tech por e-mail, Google ou Lovable." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [modo, setModo] = useState<Modo>("entrar");
  const [loading, setLoading] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [confirmacaoEnviada, setConfirmacaoEnviada] = useState(false);

  useEffect(() => {
    try {
      void supabase.auth.getSession().then(({ data }) => {
        if (data.session) void navigate({ to: "/app", replace: true });
      });
    } catch {
      // A tela continua disponível e mostra um erro amigável ao tentar entrar.
    }
  }, [navigate]);

  const entrarComProvedor = async (provider: SocialProvider) => {
    setLoading(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: "/app", replace: true });
    } catch (error) {
      toast.error(friendlyDbError(error instanceof Error ? error : null, "Não foi possível entrar com este provedor. Tente novamente."));
      setLoading(false);
    }
  };

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    try {
      if (modo === "recuperar") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Enviamos um link para redefinir sua senha. Confira seu e-mail.");
        setModo("entrar");
        return;
      }

      if (modo === "criar") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password: pass,
          options: {
            data: { nome: nome.trim() },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        if (data.session) {
          await navigate({ to: "/app", replace: true });
        } else {
          setConfirmacaoEnviada(true);
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: pass,
      });
      if (error) throw error;
      await navigate({ to: "/app", replace: true });
    } catch (error) {
      toast.error(friendlyDbError(error instanceof Error ? error : null, "Não foi possível concluir o acesso. Tente novamente."));
    } finally {
      setLoading(false);
    }
  };

  const titulo = modo === "criar" ? "Criar conta" : modo === "recuperar" ? "Recuperar senha" : "Entrar";

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="anim-pop w-full max-w-sm border-primary/30">
        <CardHeader className="text-center">
          <MonitorSmartphone className="mx-auto h-10 w-10 text-primary" />
          <CardTitle className="font-display text-2xl text-gold-gradient">BRG Tech</CardTitle>
          <CardDescription>Entre ou crie sua conta para acessar a área do técnico.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {confirmacaoEnviada ? (
            <div className="space-y-4 text-center">
              <MailCheck className="mx-auto h-10 w-10 text-primary" />
              <div className="space-y-2">
                <h2 className="text-lg font-semibold">Confirme seu e-mail</h2>
                <p className="text-sm text-muted-foreground">
                  Enviamos um link de confirmação para <strong>{email}</strong>. Abra o link e depois entre com sua senha.
                </p>
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  setConfirmacaoEnviada(false);
                  setModo("entrar");
                  setPass("");
                }}
              >
                Voltar para entrar
              </Button>
            </div>
          ) : (
            <>
              {modo !== "recuperar" && (
                <>
                  <div className="grid gap-2">
                    <Button type="button" variant="outline" disabled={loading} onClick={() => void entrarComProvedor("google")}>
                      Continuar com Google
                    </Button>
                    <Button type="button" variant="outline" disabled={loading} onClick={() => void entrarComProvedor("lovable")}>
                      Continuar com Lovable
                    </Button>
                  </div>
                  <div className="flex items-center gap-3">
                    <Separator className="flex-1" />
                    <span className="text-xs text-muted-foreground">ou use seu e-mail</span>
                    <Separator className="flex-1" />
                  </div>
                </>
              )}

              <form onSubmit={(event) => void enviar(event)} className="space-y-4">
                {modo === "criar" && (
                  <div className="space-y-2">
                    <Label htmlFor="nome">Nome</Label>
                    <Input
                      id="nome"
                      value={nome}
                      onChange={(event) => setNome(event.target.value)}
                      autoComplete="name"
                      minLength={2}
                      maxLength={80}
                      required
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
                {modo !== "recuperar" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="senha">Senha</Label>
                      {modo === "entrar" && (
                        <button
                          type="button"
                          className="text-xs text-primary underline-offset-4 hover:underline"
                          onClick={() => setModo("recuperar")}
                        >
                          Esqueci minha senha
                        </button>
                      )}
                    </div>
                    <Input
                      id="senha"
                      type="password"
                      value={pass}
                      onChange={(event) => setPass(event.target.value)}
                      autoComplete={modo === "criar" ? "new-password" : "current-password"}
                      minLength={6}
                      required
                    />
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {modo === "recuperar" ? "Enviar link de recuperação" : titulo}
                </Button>
              </form>

              {modo === "recuperar" ? (
                <Button type="button" variant="ghost" className="w-full" onClick={() => setModo("entrar")}>
                  Voltar para entrar
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={() => {
                    setModo(modo === "criar" ? "entrar" : "criar");
                    setPass("");
                  }}
                >
                  {modo === "criar" ? "Já tenho conta, entrar" : "Ainda não tenho conta, cadastrar"}
                </Button>
              )}

              {modo === "criar" && (
                <Alert>
                  <AlertDescription className="text-xs">
                    O acesso ao sistema é liberado somente para contas aprovadas.
                  </AlertDescription>
                </Alert>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
