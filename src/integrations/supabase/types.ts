export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      empresas: {
        Row: {
          id: string;
          nome: string;
          tipo: 'PJ' | 'PF';
          documento: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          nome: string;
          tipo: 'PJ' | 'PF';
          documento: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          nome?: string;
          tipo?: 'PJ' | 'PF';
          documento?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      categorias_financeiras: {
        Row: {
          id: string;
          empresa_id: string;
          nome: string;
          tipo: 'receita' | 'despesa';
          created_at: string;
        };
        Insert: {
          id?: string;
          empresa_id: string;
          nome: string;
          tipo: 'receita' | 'despesa';
          created_at?: string;
        };
        Update: {
          id?: string;
          empresa_id?: string;
          nome?: string;
          tipo?: 'receita' | 'despesa';
          created_at?: string;
        };
        Relationships: [];
      };
      contas_financeiras: {
        Row: {
          id: string;
          empresa_id: string;
          nome: string;
          banco: string | null;
          saldo_inicial: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          empresa_id: string;
          nome: string;
          banco?: string | null;
          saldo_inicial?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          empresa_id?: string;
          nome?: string;
          banco?: string | null;
          saldo_inicial?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      lancamentos: {
        Row: {
          id: string;
          empresa_id: string;
          categoria_id: string | null;
          conta_id: string | null;
          descricao: string;
          tipo: 'receita' | 'despesa';
          valor: number;
          status: 'pendente' | 'pago' | 'cancelado';
          data_vencimento: string;
          data_pagamento: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          empresa_id: string;
          categoria_id?: string | null;
          conta_id?: string | null;
          descricao: string;
          tipo: 'receita' | 'despesa';
          valor: number;
          status?: 'pendente' | 'pago' | 'cancelado';
          data_vencimento: string;
          data_pagamento?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          empresa_id?: string;
          categoria_id?: string | null;
          conta_id?: string | null;
          descricao?: string;
          tipo?: 'receita' | 'despesa';
          valor?: number;
          status?: 'pendente' | 'pago' | 'cancelado';
          data_vencimento?: string;
          data_pagamento?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      planos: {
        Row: {
          id: string;
          nome: string;
          slug: string;
          limite_cnpjs: number;
          limite_armazenamento_mb: number;
        };
        Insert: {
          id?: string;
          nome: string;
          slug: string;
          limite_cnpjs: number;
          limite_armazenamento_mb: number;
        };
        Update: {
          id?: string;
          nome?: string;
          slug?: string;
          limite_cnpjs?: number;
          limite_armazenamento_mb?: number;
        };
        Relationships: [];
      };
      transacoes_pendentes: {
        Row: {
          id: string;
          empresa_id: string | null;
          status: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          empresa_id?: string | null;
          status: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          empresa_id?: string | null;
          status?: string;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      usuarios_empresas: {
        Row: {
          id: string;
          user_id: string;
          empresa_id: string;
          role: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          empresa_id: string;
          role: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          empresa_id?: string;
          role?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      vw_dashboard_financeiro: {
        Row: {
          empresa_id: string | null;
          total_receitas: number | null;
          total_despesas: number | null;
          saldo: number | null;
          pendente_receber: number | null;
          pendente_pagar: number | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      verificar_limite_cnpjs: {
        Args: { p_empresa_id?: string };
        Returns: { permitido: boolean; limite: number; uso: number };
      };
      calcular_dre: {
        Args: {
          p_empresa_id: string;
          p_inicio: string;
          p_fim: string;
          p_modo?: string;
        };
        Returns: Json;
      };
      verificar_limite_armazenamento: {
        Args: { p_empresa_id: string; p_bytes?: number };
        Returns: { permitido: boolean; limite_mb: number; uso_mb: number };
      };
      resolver_gateway_pagamento: {
        Args: {
          p_forma_pagamento: string;
          p_ciclo?: string;
        };
        Returns: { provider: string; fallback: string | null };
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
