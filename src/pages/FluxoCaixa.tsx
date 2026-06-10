import { PageContent } from '@/components/PageContent';
import { useFinancialScope } from '@/hooks/useFinancialScope';

export default function FluxoCaixa() {
  const { scopeLabel } = useFinancialScope();

  return (
    <PageContent
      title="Fluxo de Caixa"
      description="Entradas e saídas previstas/realizadas, saldos e exportação CSV com escopo multiempresa."
      scopeLabel={scopeLabel}
    />
  );
}
