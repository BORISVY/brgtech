export type Json = string | number | boolean | null | { [k: string]: Json } | Json[];
type Row = Record<string, unknown>;
interface Table<R> { Row: R; Insert: Partial<R>; Update: Partial<R>; Relationships: [] }
export interface Database {
  public: {
    Tables: {
      profiles: Table<{ id: string; nome: string; email: string; status: string; created_at: string }>;
      clientes: Table<{ id: string; nome: string; whatsapp: string; endereco: string; observacoes: string; created_at: string; updated_at: string }>;
      equipamentos: Table<{ id: string; cliente_id: string; tipo: string; marca_modelo: string; numero_serie: string; observacoes: string; created_at: string }>;
      ordens: Table<Row & { id: string; numero: number; cliente_id: string; status: string; total: number }>;
      ordem_itens: Table<Row & { id: string; ordem_id: string }>;
      checklist_itens: Table<{ id: string; ordem_id: string; titulo: string; feito: boolean; posicao: number; created_at: string }>;
      pedidos_pecas: Table<Row & { id: string }>;
      financeiro: Table<Row & { id: string }>;
      equipamento_componentes: Table<{ id: string; equipamento_id: string; tipo: string; marca: string;
        modelo: string; specs: Record<string, string>; especificacoes: string; quantidade: number;
        numero_serie: string; observacoes: string; condicao: string; data_instalacao: string;
        created_at: string; updated_at: string }>;
      ordem_fotos: Table<{ id: string; ordem_id: string; tipo: string; path: string; created_at: string }>;
    };
    Views: Record<string, never>; Functions: Record<string, never>;
    Enums: Record<string, never>; CompositeTypes: Record<string, never>;
  };
}
