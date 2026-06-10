import { describe, expect, it } from 'vitest';
import { resolveEmpresaScope } from '@/lib/multiEmpresa';

const empresas = [
  { id: 'a', nome: 'A', tipo: 'PJ' as const, documento: '11444777000161' },
  { id: 'b', nome: 'B', tipo: 'PJ' as const, documento: '11444777000161' },
];

describe('multiEmpresa', () => {
  it('returns all when none selected', () => {
    const scope = resolveEmpresaScope(empresas, []);
    expect(scope.empresaIds).toEqual(['a', 'b']);
    expect(scope.isConsolidated).toBe(true);
  });

  it('returns selected subset', () => {
    const scope = resolveEmpresaScope(empresas, ['b']);
    expect(scope.empresaIds).toEqual(['b']);
    expect(scope.isConsolidated).toBe(false);
  });
});
