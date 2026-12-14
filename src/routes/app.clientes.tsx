import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { statusLabel, linkWhatsApp } from "@/lib/brgtech";
export const Route = createFileRoute("/app/clientes")({
  head: () => ({ meta: [
    { title: "Clientes — BRG Tech" },
    { name: "description", content: "Cadastro e histórico dos clientes e equipamentos da BRG Tech." },
    { property: "og:title", content: "Clientes — BRG Tech" },
    { property: "og:description", content: "Cadastro e histórico dos clientes e equipamentos da BRG Tech." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Clientes,
});
const db = supabase as never as { from: (t: string) => any };
function Clientes() {
  const [clientes, setClientes] = useState<any[]>([]);
  const [equip, setEquip] = useState<any[]>([]);
  const [ordens, setOrdens] = useState<any[]>([]);
  const [busca, setBusca] = useState("");
  const [form, setForm] = useState({ nome: "", whatsapp: "", endereco: "", observacoes: "" });
  const [eqForm, setEqForm] = useState<Record<string, any>>({});
  const carregar = async () => {
    const [{ data: c }, { data: e }, { data: o }] = await Promise.all([
      db.from("clientes").select("*").order("nome"),
      db.from("equipamentos").select("*"),
      db.from("ordens").select("id,numero,status,cliente_id").order("created_at", { ascending: false }),
    ]);
    setClientes(c ?? []); setEquip(e ?? []); setOrdens(o ?? []);
  };
  useEffect(() => { void carregar(); }, []);
  const salvar = async () => {
    if (!form.nome.trim()) return toast.error("Informe o nome do cliente.");
    const { error } = await db.from("clientes").insert(form);
    if (error) return toast.error(error.message);
    setForm({ nome: "", whatsapp: "", endereco: "", observacoes: "" }); toast.success("Cliente cadastrado."); void carregar();
  };
  const salvarEquip = async (clienteId: string) => {
    const f = eqForm[clienteId] ?? {};
    if (!f.marca_modelo?.trim()) return toast.error("Informe marca/modelo do equipamento.");
    const { error } = await db.from("equipamentos").insert({ cliente_id: clienteId, tipo: f.tipo ?? "notebook",
      marca_modelo: f.marca_modelo, numero_serie: f.numero_serie ?? "", observacoes: f.observacoes ?? "" });
    if (error) return toast.error(error.message);
    toast.success("Equipamento cadastrado."); void carregar();
  };
  const filtrados = clientes.filter(c => (c.nome + c.whatsapp).toLowerCase().includes(busca.toLowerCase()));
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-gold-gradient">Clientes</h1>
      <Card className="border-primary/20"><CardHeader><CardTitle>Novo cliente</CardTitle></CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <div><Label>Nome</Label><Input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} /></div>
          <div><Label>WhatsApp</Label><Input value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })} placeholder="(17) 99999-9999" /></div>
          <div><Label>Endereço (opcional)</Label><Input value={form.endereco} onChange={e => setForm({ ...form, endereco: e.target.value })} /></div>
          <div><Label>Observações</Label><Textarea value={form.observacoes} onChange={e => setForm({ ...form, observacoes: e.target.value })} /></div>
          <Button className="sm:col-span-2" onClick={salvar}>Cadastrar cliente</Button>
        </CardContent></Card>
      <Input placeholder="Buscar por nome ou telefone…" value={busca} onChange={e => setBusca(e.target.value)} />
      <div className="space-y-3">
        {filtrados.map(c => (
          <Card key={c.id} className="border-primary/20"><CardContent className="space-y-3 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-semibold">{c.nome}</span>
              {c.whatsapp && <Button asChild size="sm" variant="outline">
                <a href={linkWhatsApp(c.whatsapp, `Olá, ${c.nome}! Aqui é o João, da BRG Tech.`)} target="_blank" rel="noreferrer">{c.whatsapp}</a></Button>}
              {c.endereco && <span className="text-sm text-muted-foreground">{c.endereco}</span>}
            </div>
            {c.observacoes && <p className="text-sm text-muted-foreground">{c.observacoes}</p>}
            <div className="flex flex-wrap gap-2">
              {equip.filter(e => e.cliente_id === c.id).map(e => (
                <Badge key={e.id} variant="outline">{e.tipo === "notebook" ? "Notebook" : "Computador"} · {e.marca_modelo}{e.numero_serie ? ` · SN ${e.numero_serie}` : ""}</Badge>
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-4">
              <select className="rounded-md border border-input bg-background px-2 py-2 text-sm"
                value={eqForm[c.id]?.tipo ?? "notebook"}
                onChange={e => setEqForm({ ...eqForm, [c.id]: { ...eqForm[c.id], tipo: e.target.value } })}>
                <option value="notebook">Notebook</option><option value="computador">Computador</option></select>
              <Input placeholder="Marca/modelo" value={eqForm[c.id]?.marca_modelo ?? ""}
                onChange={e => setEqForm({ ...eqForm, [c.id]: { ...eqForm[c.id], marca_modelo: e.target.value } })} />
              <Input placeholder="Nº de série (opcional)" value={eqForm[c.id]?.numero_serie ?? ""}
                onChange={e => setEqForm({ ...eqForm, [c.id]: { ...eqForm[c.id], numero_serie: e.target.value } })} />
              <Button variant="outline" onClick={() => salvarEquip(c.id)}>Adicionar equipamento</Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {ordens.filter(o => o.cliente_id === c.id).map(o => (
                <Link key={o.id} to="/app/ordens/$id" params={{ id: o.id }}>
                  <Badge variant="secondary">Ordem nº {o.numero} · {statusLabel(o.status)}</Badge></Link>
              ))}
            </div>
          </CardContent></Card>
        ))}
        {!filtrados.length && <p className="text-sm text-muted-foreground">Nenhum cliente encontrado.</p>}
      </div>
    </div>
  );
}
