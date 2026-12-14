import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User } from "@supabase/supabase-js";
export interface AppProfile { id: string; nome: string; email: string; status: string }
export interface AuthState { user: User | null; profile: AppProfile | null; loading: boolean; aprovado: boolean; refresh: () => Promise<void> }
async function fetchProfile(userId: string): Promise<AppProfile | null> {
  try {
    const { data } = await supabase.from("profiles").select("id,nome,email,status").eq("id", userId).maybeSingle();
    return (data as AppProfile | null) ?? null;
  } catch { return null; }
}
export function useAuth(): AuthState {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AppProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const load = async (u: User | null) => { const p = u ? await fetchProfile(u.id) : null; setProfile((atual) => p ?? (u && atual?.id === u.id ? atual : null)); setLoading(false); };
  useEffect(() => {
    let mounted = true;
    try {
      supabase.auth.getSession().then(({ data }) => { if (mounted) { setUser(data.session?.user ?? null); void load(data.session?.user ?? null); } });
      const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
        if (!["SIGNED_IN","SIGNED_OUT","USER_UPDATED"].includes(event)) return;
        // Revalidação ao voltar para a aba emite SIGNED_IN de novo:
        // nunca voltar ao loader de tela cheia nem desmontar a tela.
        // Só a carga inicial mostra "Preparando…"; depois, atualiza em
        // segundo plano mantendo usuário/perfil atuais.
        setUser((atual) => {
          const novo = session?.user ?? null;
          if (atual?.id === novo?.id) return atual;
          return novo;
        });
        if (event === "SIGNED_OUT") { setProfile(null); setLoading(false); return; }
        setTimeout(() => void load(session?.user ?? null), 0);
      });
      return () => { mounted = false; sub.subscription.unsubscribe(); };
    } catch { setLoading(false); return () => { mounted = false; }; }
  }, []);
  return { user, profile, loading, aprovado: profile?.status === "aprovado",
    refresh: async () => { if (user) setProfile(await fetchProfile(user.id)); } };
}
