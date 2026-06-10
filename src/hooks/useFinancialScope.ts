import { useMemo } from 'react';
import { useEmpresa } from '@/contexts/EmpresaContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatEmpresaLabel, resolveEmpresaScope } from '@/lib/multiEmpresa';

export function useFinancialScope() {
  const { empresas, empresasSelecionadas } = useEmpresa();
  const { t } = useLanguage();

  const scope = useMemo(
    () => resolveEmpresaScope(empresas, empresasSelecionadas),
    [empresas, empresasSelecionadas],
  );

  const scopeLabel = useMemo(() => {
    if (scope.isConsolidated) {
      return t('scope.all');
    }
    if (scope.empresaIds.length === 1) {
      const empresa = scope.empresas[0];
      return empresa ? `${t('scope.single')}: ${formatEmpresaLabel(empresa)}` : t('scope.single');
    }
    return `${t('scope.multiple')} (${scope.empresaIds.length})`;
  }, [scope, t]);

  return { scopeIds: scope.empresaIds, scopeLabel, scope };
}
