import { PageContent } from '@/components/PageContent';
import { useFinancialScope } from '@/hooks/useFinancialScope';

export default function BI() {
  const { scopeLabel } = useFinancialScope();

  return (
    <PageContent
      title="BI"
      description="Painéis personalizáveis por dimensão, métrica e gráfico com filtro multiempresa."
      scopeLabel={scopeLabel}
    />
  );
}
