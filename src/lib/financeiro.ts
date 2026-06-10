import { supabase } from '@/integrations/supabase/client';

export type TipoLancamento = 'receita' | 'despesa';
export type StatusLancamento = 'pendente' | 'pago' | 'cancelado';

export type LancamentoInput = {
  empresa_id: string;
  descricao: string;
  tipo: TipoLancamento;
  valor: number;
  data_vencimento: string;
  data_pagamento?: string | null;
  status?: StatusLancamento;
  categoria_id?: string | null;
  conta_id?: string | null;
};

export type Lancamento = LancamentoInput & {
  id: string;
  status: StatusLancamento;
  created_at: string;
};

export type DashboardFinanceiro = {
  total_receitas: number;
  total_despesas: number;
  saldo: number;
  pendente_receber: number;
  pendente_pagar: number;
};

function ensureClient() {
  if (!supabase) throw new Error('Supabase não configurado. Configure o .env para usar dados reais.');
  return supabase;
}

export function calcularResumo(
  lancamentos: Pick<LancamentoInput, 'tipo' | 'valor' | 'status'>[],
): DashboardFinanceiro {
  return lancamentos.reduce<DashboardFinanceiro>(
    (acc, item) => {
      if (item.tipo === 'receita') {
        if (item.status === 'pendente') acc.pendente_receber += item.valor;
        if (item.status === 'pago') acc.total_receitas += item.valor;
      }

      if (item.tipo === 'despesa') {
        if (item.status === 'pendente') acc.pendente_pagar += item.valor;
        if (item.status === 'pago') acc.total_despesas += item.valor;
      }

      acc.saldo = acc.total_receitas - acc.total_despesas;
      return acc;
    },
    { total_receitas: 0, total_despesas: 0, saldo: 0, pendente_receber: 0, pendente_pagar: 0 },
  );
}

export async function listarLancamentos(empresaIds: string[]) {
  const client = ensureClient();
  if (!empresaIds.length) return [];

  const { data, error } = await client
    .from('lancamentos')
    .select('*')
    .in('empresa_id', empresaIds)
    .order('data_vencimento', { ascending: false });

  if (error) throw error;
  return data as Lancamento[];
}

export async function criarLancamento(input: LancamentoInput) {
  const client = ensureClient();

  const { data, error } = await client
    .from('lancamentos')
    .insert({ ...input, status: input.status ?? 'pendente' })
    .select('*')
    .single();

  if (error) throw error;
  return data as Lancamento;
}

export async function atualizarStatusLancamento(id: string, status: StatusLancamento) {
  const client = ensureClient();

  const patch = {
    status,
    data_pagamento: status === 'pago' ? new Date().toISOString().slice(0, 10) : null,
  };

  const { data, error } = await client
    .from('lancamentos')
    .update(patch)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return data as Lancamento;
}

export async function removerLancamento(id: string) {
  const client = ensureClient();
  const { error } = await client.from('lancamentos').delete().eq('id', id);
  if (error) throw error;
}
