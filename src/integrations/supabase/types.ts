export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      assistente_acoes: {
        Row: {
          acao: string
          created_at: string
          id: string
          idempotency_key: string | null
          payload: NonNullable<Json>
          resultado: Json | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          created_at?: string
          id?: string
          idempotency_key?: string | null
          payload?: NonNullable<Json>
          resultado?: Json | null
          status?: string
          updated_at?: string
        }
        Update: {
          acao?: string
          created_at?: string
          id?: string
          idempotency_key?: string | null
          payload?: NonNullable<Json>
          resultado?: Json | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      checklist_itens: {
        Row: {
          created_at: string
          feito: boolean
          id: string
          ordem_id: string
          posicao: number
          titulo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feito?: boolean
          id?: string
          ordem_id: string
          posicao?: number
          titulo: string
        }
        Update: {
          created_at?: string
          feito?: boolean
          id?: string
          ordem_id?: string
          posicao?: number
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklist_itens_ordem_id_fkey"
            columns: ["ordem_id"]
            isOneToOne: false
            referencedRelation: "ordens"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          created_at: string
          endereco: string
          id: string
          nome: string
          observacoes: string
          updated_at: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endereco?: string
          id?: string
          nome: string
          observacoes?: string
          updated_at?: string
          whatsapp?: string
        }
        Update: {
          created_at?: string
          endereco?: string
          id?: string
          nome?: string
          observacoes?: string
          updated_at?: string
          whatsapp?: string
        }
        Relationships: []
      }
      equipamento_componentes: {
        Row: {
          condicao: string
          created_at: string
          data_instalacao: string
          equipamento_id: string
          especificacoes: string
          id: string
          marca: string
          modelo: string
          numero_serie: string
          observacoes: string
          quantidade: number
          specs: NonNullable<Json>
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          condicao?: string
          created_at?: string
          data_instalacao?: string
          equipamento_id: string
          especificacoes?: string
          id?: string
          marca?: string
          modelo?: string
          numero_serie?: string
          observacoes?: string
          quantidade?: number
          specs?: NonNullable<Json>
          tipo?: string
          updated_at?: string
        }
        Update: {
          condicao?: string
          created_at?: string
          data_instalacao?: string
          equipamento_id?: string
          especificacoes?: string
          id?: string
          marca?: string
          modelo?: string
          numero_serie?: string
          observacoes?: string
          quantidade?: number
          specs?: NonNullable<Json>
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipamento_componentes_equipamento_id_fkey"
            columns: ["equipamento_id"]
            isOneToOne: false
            referencedRelation: "equipamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      equipamentos: {
        Row: {
          cliente_id: string
          created_at: string
          id: string
          marca_modelo: string
          numero_serie: string
          observacoes: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          id?: string
          marca_modelo?: string
          numero_serie?: string
          observacoes?: string
          tipo?: string
        }
        Update: {
          cliente_id?: string
          created_at?: string
          id?: string
          marca_modelo?: string
          numero_serie?: string
          observacoes?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipamentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      financeiro: {
        Row: {
          created_at: string
          descricao: string
          forma_pagamento: string
          id: string
          ordem_id: string | null
          pago_em: string | null
          status: string
          tipo: string
          valor: number
          vencimento: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descricao: string
          forma_pagamento?: string
          id?: string
          ordem_id?: string | null
          pago_em?: string | null
          status?: string
          tipo: string
          valor?: number
          vencimento?: string | null
        }
        Update: {
          created_at?: string
          descricao?: string
          forma_pagamento?: string
          id?: string
          ordem_id?: string | null
          pago_em?: string | null
          status?: string
          tipo?: string
          valor?: number
          vencimento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financeiro_ordem_id_fkey"
            columns: ["ordem_id"]
            isOneToOne: false
            referencedRelation: "ordens"
            referencedColumns: ["id"]
          },
        ]
      }
      ordem_fotos: {
        Row: {
          created_at: string
          id: string
          ordem_id: string
          path: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ordem_id: string
          path: string
          tipo: string
        }
        Update: {
          created_at?: string
          id?: string
          ordem_id?: string
          path?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ordem_fotos_ordem_id_fkey"
            columns: ["ordem_id"]
            isOneToOne: false
            referencedRelation: "ordens"
            referencedColumns: ["id"]
          },
        ]
      }
      ordem_itens: {
        Row: {
          created_at: string
          custo: number
          descricao: string
          id: string
          ordem_id: string
          quantidade: number
          tipo: string
          valor_venda: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custo?: number
          descricao: string
          id?: string
          ordem_id: string
          quantidade?: number
          tipo?: string
          valor_venda?: number
        }
        Update: {
          created_at?: string
          custo?: number
          descricao?: string
          id?: string
          ordem_id?: string
          quantidade?: number
          tipo?: string
          valor_venda?: number
        }
        Relationships: [
          {
            foreignKeyName: "ordem_itens_ordem_id_fkey"
            columns: ["ordem_id"]
            isOneToOne: false
            referencedRelation: "ordens"
            referencedColumns: ["id"]
          },
        ]
      }
      ordens: {
        Row: {
          acessorios: string
          backup_status: string
          cliente_id: string
          created_at: string
          data_prevista: string | null
          desconto: number
          diagnostico: string
          entregue_em: string | null
          equipamento_id: string | null
          id: string
          mao_obra: number
          numero: number
          observacoes: string
          prazo_dias: number | null
          problema: string
          senha_equipamento: string
          status: string
          tem_formatacao: boolean
          total: number
          updated_at: string
          urgente: boolean
          validade_orcamento: string | null
        }
        ComputedFields: never
        Insert: {
          acessorios?: string
          backup_status?: string
          cliente_id: string
          created_at?: string
          data_prevista?: string | null
          desconto?: number
          diagnostico?: string
          entregue_em?: string | null
          equipamento_id?: string | null
          id?: string
          mao_obra?: number
          numero?: number
          observacoes?: string
          prazo_dias?: number | null
          problema?: string
          senha_equipamento?: string
          status?: string
          tem_formatacao?: boolean
          total?: number
          updated_at?: string
          urgente?: boolean
          validade_orcamento?: string | null
        }
        Update: {
          acessorios?: string
          backup_status?: string
          cliente_id?: string
          created_at?: string
          data_prevista?: string | null
          desconto?: number
          diagnostico?: string
          entregue_em?: string | null
          equipamento_id?: string | null
          id?: string
          mao_obra?: number
          numero?: number
          observacoes?: string
          prazo_dias?: number | null
          problema?: string
          senha_equipamento?: string
          status?: string
          tem_formatacao?: boolean
          total?: number
          updated_at?: string
          urgente?: boolean
          validade_orcamento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ordens_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordens_equipamento_id_fkey"
            columns: ["equipamento_id"]
            isOneToOne: false
            referencedRelation: "equipamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      pedidos_pecas: {
        Row: {
          created_at: string
          custo: number
          data_prevista: string | null
          fornecedor: string
          id: string
          link_observacao: string
          ordem_id: string | null
          peca: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custo?: number
          data_prevista?: string | null
          fornecedor?: string
          id?: string
          link_observacao?: string
          ordem_id?: string | null
          peca: string
          status?: string
        }
        Update: {
          created_at?: string
          custo?: number
          data_prevista?: string | null
          fornecedor?: string
          id?: string
          link_observacao?: string
          ordem_id?: string | null
          peca?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_pecas_ordem_id_fkey"
            columns: ["ordem_id"]
            isOneToOne: false
            referencedRelation: "ordens"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          nome: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          id: string
          nome?: string
          status?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          status?: string
        }
        Relationships: []
      }
    }
    Views: {
      equipamento_componentes_detalhe: {
        Row: {
          condicao: string | null
          condicao_efetiva: string | null
          created_at: string | null
          data_instalacao: string | null
          dias_para_usado: number | null
          equipamento_id: string | null
          especificacoes: string | null
          id: string | null
          marca: string | null
          modelo: string | null
          numero_serie: string | null
          observacoes: string | null
          quantidade: number | null
          specs: Json | null
          tipo: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          condicao?: string | null
          condicao_efetiva?: never
          created_at?: string | null
          data_instalacao?: string | null
          dias_para_usado?: never
          equipamento_id?: string | null
          especificacoes?: string | null
          id?: string | null
          marca?: string | null
          modelo?: string | null
          numero_serie?: string | null
          observacoes?: string | null
          quantidade?: number | null
          specs?: Json | null
          tipo?: string | null
          updated_at?: string | null
        }
        Update: {
          condicao?: string | null
          condicao_efetiva?: never
          created_at?: string | null
          data_instalacao?: string | null
          dias_para_usado?: never
          equipamento_id?: string | null
          especificacoes?: string | null
          id?: string | null
          marca?: string | null
          modelo?: string | null
          numero_serie?: string | null
          observacoes?: string | null
          quantidade?: number | null
          specs?: Json | null
          tipo?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "equipamento_componentes_equipamento_id_fkey"
            columns: ["equipamento_id"]
            isOneToOne: false
            referencedRelation: "equipamentos"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      condicao_efetiva_componente: {
        Args: { p_condicao: string; p_data: string }
        Returns: string
      }
      is_aprovado: { Args: { uid: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
