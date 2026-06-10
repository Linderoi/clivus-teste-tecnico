import { supabase } from '@/integrations/supabase/client';
import { normalizeDigits, validateCNPJ, validateCPF } from '@/lib/brasil';
import type { Empresa } from '@/lib/multiEmpresa';

export type EmpresaInput = {
  nome: string;
  tipo: 'PJ' | 'PF';
  documento: string;
};

function ensureClient() {
  if (!supabase) throw new Error('Supabase não configurado. Configure o .env para persistir empresas.');
  return supabase;
}

export async function criarEmpresa(input: EmpresaInput) {
  const client = ensureClient();
  const documento = normalizeDigits(input.documento);
  const isValid = input.tipo === 'PJ' ? validateCNPJ(documento) : validateCPF(documento);

  if (!isValid) {
    throw new Error(input.tipo === 'PJ' ? 'CNPJ inválido.' : 'CPF inválido.');
  }

  const limite = await client.rpc('verificar_limite_cnpjs', {});
  if (!limite.error && limite.data && typeof limite.data === 'object') {
    const result = limite.data as { permitido?: boolean; limite?: number; uso?: number };
    if (result.permitido === false) {
      throw new Error(`Limite de empresas atingido. Uso atual: ${result.uso ?? 0}/${result.limite ?? 0}.`);
    }
  }

  const { data, error } = await client
    .from('empresas')
    .insert({ nome: input.nome, tipo: input.tipo, documento })
    .select('*')
    .single();

  if (error) throw error;
  return data as Empresa;
}
