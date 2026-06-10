import { PageContent } from '@/components/PageContent';
import { useFinancialScope } from '@/hooks/useFinancialScope';

export default function ContasPagar() {
  const { scopeLabel } = useFinancialScope();

  return (
    <PageContent
      title="Contas a Pagar"
      description="Acompanhe vencimentos, status e pagamentos de despesas no escopo selecionado."
      scopeLabel={scopeLabel}
    />
  );
}
