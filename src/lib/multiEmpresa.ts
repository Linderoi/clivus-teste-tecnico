import { formatCNPJ, formatCPF } from './brasil';

export interface Empresa {
  id: string;
  nome: string;
  tipo: 'PJ' | 'PF';
  documento: string;
}

export interface EmpresaScope {
  empresaIds: string[];
  empresas: Empresa[];
  isConsolidated: boolean;
}

export interface EmpresaFilterQuery {
  column: 'empresa_id';
  values: string[];
}

export function resolveEmpresaScope(
  empresasPermitidas: Empresa[],
  empresasSelecionadas: string[],
): EmpresaScope {
  const permittedIds = new Set(empresasPermitidas.map((empresa) => empresa.id));
  const safeSelected = empresasSelecionadas.filter((id) => permittedIds.has(id));
  const selectedCount = safeSelected.length;

  const empresaIds =
    selectedCount > 0 ? safeSelected : empresasPermitidas.map((empresa) => empresa.id);

  const empresas = empresasPermitidas.filter((empresa) => empresaIds.includes(empresa.id));
  const effectiveCount = selectedCount > 0 ? selectedCount : empresasPermitidas.length;

  return {
    empresaIds,
    empresas,
    isConsolidated: isConsolidatedView(effectiveCount, empresasPermitidas.length),
  };
}

export function buildEmpresaFilterQuery(ids: string[]): EmpresaFilterQuery {
  return {
    column: 'empresa_id',
    values: ids,
  };
}

export function formatEmpresaLabel(empresa: Empresa): string {
  const documento =
    empresa.tipo === 'PJ' ? formatCNPJ(empresa.documento) : formatCPF(empresa.documento);
  return `${empresa.nome} (${documento})`;
}

export function isConsolidatedView(selectedCount: number, totalCount: number): boolean {
  if (totalCount <= 1) return false;
  if (selectedCount === 0) return true;
  if (selectedCount === 1) return false;
  return selectedCount > 1 || selectedCount === totalCount;
}
