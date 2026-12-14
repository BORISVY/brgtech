import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { MonitorSmartphone, MessageCircle } from "lucide-react";
import { WHATSAPP_JOAO, linkWhatsApp } from "@/lib/brgtech";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BRG Tech — Manutenção de computadores e notebooks" },
      { name: "description", content: "Manutenção, montagem e orçamentos para computadores e notebooks com a BRG Tech." },
      { property: "og:title", content: "BRG Tech — Manutenção de computadores e notebooks" },
      { property: "og:description", content: "Manutenção, montagem e orçamentos para computadores e notebooks com a BRG Tech." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Home,
});
function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6 text-center">
      <MonitorSmartphone className="anim-pop h-16 w-16 text-primary" />
      <div className="anim-fade space-y-2">
        <h1 className="font-display text-4xl font-bold text-gold-gradient">BRG Tech</h1>
        <p className="text-muted-foreground">Manutenção de computadores e notebooks — limpeza, pasta térmica,
          montagem, formatação e instalação de novos componentes.</p>
        <p className="text-sm text-muted-foreground">João · WhatsApp {WHATSAPP_JOAO}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild><a href={linkWhatsApp(WHATSAPP_JOAO, "Olá, João! Quero um orçamento de manutenção.")} target="_blank" rel="noreferrer">
          <MessageCircle className="mr-2 h-4 w-4" /> Pedir orçamento no WhatsApp</a></Button>
        <Button asChild variant="outline"><Link to="/app">Área do técnico</Link></Button>
      </div>
    </main>
  );
}
