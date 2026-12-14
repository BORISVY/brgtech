import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, MonitorSmartphone } from "lucide-react";
import { toast } from "sonner";
export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Acesso — BRG Tech" }] }), component: AuthPage,
});
function AuthPage() {
  const navigate = useNavigate();
  const [criando, setCriando] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState(""); const [pass, setPass] = useState("");
  useEffect(() => { try { supabase.auth.getSession().then(({ data }) => { if (data.session) navigate({ to: "/app" }); }); } catch { /* sem banco */ } }, [navigate]);
  const enviar = async () => {
    setLoading(true);
    try {
      if (criando) {
        const { error } = await supabase.auth.signUp({ email, password: pass, options: { data: { nome: "João" } } });
        if (error) throw error;
        toast.success("Conta criada. Se pedir confirmação, confirme pelo e-mail e depois entre.");
        setCriando(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
        if (error) throw error;
        navigate({ to: "/app" });
      }
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível entrar."); }
    setLoading(false);
  };
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="anim-pop w-full max-w-sm border-primary/30">
        <CardHeader className="text-center">
          <MonitorSmartphone className="mx-auto h-10 w-10 text-primary" />
          <CardTitle className="font-display text-2xl text-gold-gradient">BRG Tech</CardTitle>
          <CardDescription>Área do técnico — acesso somente do João.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2"><Label>E-mail</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></div>
          <div className="space-y-2"><Label>Senha</Label>
            <Input type="password" value={pass} onChange={(e) => setPass(e.target.value)} autoComplete={criando ? "new-password" : "current-password"}
              onKeyDown={(e) => e.key === "Enter" && enviar()} /></div>
          <Button className="w-full" disabled={loading || !email || !pass} onClick={enviar}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {criando ? "Criar minha conta" : "Entrar"}</Button>
          <Button variant="ghost" className="w-full" onClick={() => setCriando(!criando)}>
            {criando ? "Já tenho conta, entrar" : "Primeiro acesso: criar minha conta"}</Button>
          <Alert><AlertDescription className="text-xs">
            Depois de criar sua conta, desative novos cadastros no Supabase
            (Authentication → Providers → Email) para ninguém mais se cadastrar.
          </AlertDescription></Alert>
        </CardContent>
      </Card>
    </main>
  );
}
