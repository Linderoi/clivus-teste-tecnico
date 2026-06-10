import { PageContent } from '@/components/PageContent';
import { useFinancialScope } from '@/hooks/useFinancialScope';

export default function Investimentos() {
  const { scopeLabel } = useFinancialScope();

  return (
    <PageContent
      title="Investimentos"
      description="Carteira e movimentações de investimento no escopo financeiro."
      scopeLabel={scopeLabel}
    />
  );
}
