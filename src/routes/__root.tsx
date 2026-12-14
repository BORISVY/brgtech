import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { supabase } from "@/integrations/supabase/client";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="anim-pop max-w-md text-center">
        <h1 className="text-ink-gradient font-display text-7xl font-bold tracking-[-0.06em]">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          O endereço acessado não existe ou foi movido.
        </p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-md bg-gradient-to-r from-blue-700 to-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_30px_rgba(37,99,235,0.34)] transition-all duration-300 hover:-translate-y-px hover:brightness-110">
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="anim-pop max-w-md rounded-[2rem] border border-blue-100 bg-white p-8 text-center shadow-[0_24px_64px_rgba(15,23,42,0.14)]">
        <h1 className="font-display text-2xl font-bold tracking-[-0.03em] text-slate-950">Esta página não carregou</h1>
        <p className="mt-2 text-sm text-muted-foreground">Algo deu errado. Tente novamente.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button onClick={() => { router.invalidate(); reset(); }} className="rounded-full bg-gradient-to-r from-blue-700 to-sky-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_30px_rgba(37,99,235,0.34)] transition-all duration-300 hover:-translate-y-px hover:brightness-110">
            Tentar novamente
          </button>
          <a href="/" className="rounded-full border border-blue-200 bg-white px-5 py-2.5 text-sm font-bold text-blue-700 transition-all duration-300 hover:bg-blue-50">Início</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "BRG Tech — Manutenção de computadores e notebooks" },
      { name: "description", content: "Limpeza, pasta térmica, upgrades, montagem, formatação e diagnóstico de computadores e notebooks com atendimento direto do João." },
      { property: "og:title", content: "BRG Tech" },
      { name: "twitter:title", content: "BRG Tech" },
      { property: "og:description", content: "Limpeza, pasta térmica, upgrades, montagem, formatação e diagnóstico de computadores e notebooks com atendimento direto do João." },
      { name: "twitter:description", content: "Limpeza, pasta térmica, upgrades, montagem, formatação e diagnóstico de computadores e notebooks com atendimento direto do João." },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/favicon.svg" },
      { name: "theme-color", content: "#020617" },
    ],
    links: [
      { rel: "icon", href: "/favicon.svg?v=brgtech-20261214", type: "image/svg+xml" },
      { rel: "shortcut icon", href: "/favicon.svg?v=brgtech-20261214", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/favicon.svg?v=brgtech-20261214" },
      { rel: "manifest", href: "/manifest.webmanifest?v=brgtech-20261214" },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head><HeadContent /></head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    let sub: { subscription: { unsubscribe: () => void } } | undefined;
    try {
      sub = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        router.invalidate();
        if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
      }).data;
    } catch {
      // Supabase ainda não conectado: página pública usa dados de exemplo.
    }
    return () => sub?.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <Toaster position="top-right" richColors />
    </QueryClientProvider>
  );
}
