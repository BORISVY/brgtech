import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { friendlyDbError } from "@/lib/db-errors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { BrandLogo } from "@/components/brand-logo";
import { ExampleVisual } from "@/components/tech-visuals";
import {
  ArrowLeft,
  ClipboardCheck,
  Loader2,
  LockKeyhole,
  MailCheck,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

type Modo = "entrar" | "criar" | "recuperar";
type SocialProvider = "google" | "lovable";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar ou criar conta — BRG Tech" },
      { name: "description", content: "Acesse sua conta BRG Tech por e-mail, Google ou Lovable." },
      { property: "og:title", content: "Entrar ou criar conta — BRG Tech" },
      {
        property: "og:description",
        content: "Acesse sua conta BRG Tech por e-mail, Google ou Lovable.",
      },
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
      toast.error(
        friendlyDbError(
          error instanceof Error ? error : null,
          "Não foi possível entrar com este provedor. Tente novamente.",
        ),
      );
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
      toast.error(
        friendlyDbError(
          error instanceof Error ? error : null,
          "Não foi possível concluir o acesso. Tente novamente.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const titulo =
    modo === "criar" ? "Criar conta" : modo === "recuperar" ? "Recuperar senha" : "Entrar";
  const tituloTela =
    modo === "criar"
      ? "Criar acesso do técnico"
      : modo === "recuperar"
        ? "Recuperar sua senha"
        : "Bem-vindo de volta, João";
  const descricaoTela =
    modo === "criar"
      ? "Crie a conta que será usada para administrar a BRG Tech."
      : modo === "recuperar"
        ? "Informe seu e-mail e enviamos um link seguro para criar uma nova senha."
        : "Entre para acompanhar ordens, clientes, peças e financeiro.";

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.08fr_0.92fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col xl:p-14">
        <div className="tech-grid-dark absolute inset-0" />
        <div className="absolute -left-32 top-32 h-96 w-96 rounded-full bg-blue-600/28 blur-3xl" />
        <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-sky-400/16 blur-3xl" />
        <div className="relative">
          <Link to="/" aria-label="Voltar à página pública da BRG Tech">
            <BrandLogo dark />
          </Link>
        </div>
        <div className="relative my-auto py-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-sky-400/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-sky-200">
            <span className="h-2 w-2 rounded-full bg-sky-300 anim-pulse-dot" />
            Central do técnico
          </span>
          <h1 className="mt-6 max-w-xl font-display text-5xl font-bold leading-[1.02] tracking-[-0.05em] xl:text-6xl">
            Sua operação, <span className="text-brand-gradient">sob controle.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
            Clientes, equipamentos, ordens, checklist, peças e financeiro organizados para você
            trabalhar sem perder tempo.
          </p>
          <div className="mt-9 overflow-hidden rounded-[2rem] border border-white/12 shadow-[0_28px_72px_rgba(0,0,0,0.42)]">
            <ExampleVisual type="desktop" className="aspect-[32/18] w-full" />
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.055] p-4">
              <ClipboardCheck className="h-7 w-7 shrink-0 text-sky-300" />
              <p className="text-sm font-bold leading-snug">Checklist em cada manutenção</p>
            </div>
            <div className="flex items-center gap-3 rounded-3xl border border-white/10 bg-white/[0.055] p-4">
              <ShieldCheck className="h-7 w-7 shrink-0 text-sky-300" />
              <p className="text-sm font-bold leading-snug">Acesso somente para contas aprovadas</p>
            </div>
          </div>
        </div>
        <p className="relative text-sm text-slate-500">
          BRG Tech · Manutenção de computadores e notebooks
        </p>
      </section>

      <section className="relative flex items-center justify-center overflow-hidden px-4 py-10 sm:px-8">
        <div className="tech-grid-light absolute inset-0 opacity-55 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_30%,black,transparent)]" />
        <div className="absolute -right-28 -top-28 h-72 w-72 rounded-full bg-blue-500/14 blur-3xl" />
        <div className="anim-pop relative w-full max-w-md">
          <Link
            to="/"
            className="mb-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-blue-100 bg-white px-4 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao site
          </Link>

          <div className="rounded-[2rem] border border-blue-100 bg-white/94 p-6 shadow-[0_28px_72px_rgba(15,23,42,0.14)] backdrop-blur sm:p-8">
            <div className="lg:hidden">
              <BrandLogo />
            </div>

            {confirmacaoEnviada ? (
              <div className="mt-7 space-y-5 text-center lg:mt-0">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-blue-600 text-white shadow-[0_16px_36px_rgba(37,99,235,0.32)]">
                  <MailCheck className="h-8 w-8" />
                </span>
                <div className="space-y-2">
                  <h2 className="font-display text-3xl font-bold tracking-[-0.045em] text-slate-950">
                    Confirme seu e-mail
                  </h2>
                  <p className="leading-relaxed text-slate-600">
                    Enviamos um link de confirmação para <strong>{email}</strong>. Abra o link e
                    depois entre com sua senha.
                  </p>
                </div>
                <Button
                  className="h-12 w-full rounded-full text-base"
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
                <span className="mt-7 grid h-14 w-14 place-items-center rounded-3xl bg-slate-950 text-sky-300 shadow-[0_16px_36px_rgba(2,6,23,0.24)] lg:mt-0">
                  <LockKeyhole className="h-7 w-7" />
                </span>
                <h2 className="mt-6 font-display text-3xl font-bold tracking-[-0.045em] text-slate-950">
                  {tituloTela}
                </h2>
                <p className="mt-2 leading-relaxed text-slate-600">{descricaoTela}</p>

                {modo !== "recuperar" && (
                  <>
                    <div className="mt-8 grid gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-12 rounded-full"
                        disabled={loading}
                        onClick={() => void entrarComProvedor("google")}
                      >
                        Continuar com Google
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="h-12 rounded-full"
                        disabled={loading}
                        onClick={() => void entrarComProvedor("lovable")}
                      >
                        Continuar com Lovable
                      </Button>
                    </div>
                    <div className="my-6 flex items-center gap-3">
                      <Separator className="flex-1" />
                      <span className="text-xs font-semibold text-slate-500">ou use seu e-mail</span>
                      <Separator className="flex-1" />
                    </div>
                  </>
                )}

                <form
                  onSubmit={(event) => void enviar(event)}
                  className={modo === "recuperar" ? "mt-8 space-y-5" : "space-y-5"}
                >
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
                        placeholder="Seu nome"
                        className="h-12 rounded-2xl px-4 text-base"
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
                      placeholder="seu@email.com"
                      className="h-12 rounded-2xl px-4 text-base"
                    />
                  </div>
                  {modo !== "recuperar" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <Label htmlFor="senha">Senha</Label>
                        {modo === "entrar" && (
                          <button
                            type="button"
                            className="text-xs font-bold text-blue-700 underline-offset-4 hover:underline"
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
                        placeholder="Sua senha"
                        className="h-12 rounded-2xl px-4 text-base"
                      />
                    </div>
                  )}
                  <Button type="submit" className="h-12 w-full rounded-full text-base" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                    {modo === "recuperar" ? "Enviar link de recuperação" : titulo}
                  </Button>
                </form>

                {modo === "recuperar" ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className="mt-3 h-11 w-full rounded-full"
                    onClick={() => setModo("entrar")}
                  >
                    Voltar para entrar
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    className="mt-3 h-11 w-full rounded-full"
                    onClick={() => {
                      setModo(modo === "criar" ? "entrar" : "criar");
                      setPass("");
                    }}
                  >
                    {modo === "criar" ? "Já tenho conta, entrar" : "Ainda não tenho conta, cadastrar"}
                  </Button>
                )}

                {modo === "criar" && (
                  <Alert className="mt-5 rounded-3xl">
                    <AlertDescription className="text-xs leading-relaxed">
                      O acesso ao sistema é liberado somente para contas aprovadas.
                    </AlertDescription>
                  </Alert>
                )}
              </>
            )}
          </div>
          <p className="mt-6 text-center text-sm font-semibold text-slate-500">
            Área restrita · BRG Tech
          </p>
        </div>
      </section>
    </main>
  );
}
