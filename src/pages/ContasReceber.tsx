import { PageContent } from '@/components/PageContent';
import { useFinancialScope } from '@/hooks/useFinancialScope';

export default function ContasReceber() {
  const { scopeLabel } = useFinancialScope();

  return (
    <PageContent
      title="Contas a Receber"
      description="Controle receitas, parcelas e recebimentos por empresa/CNPJ."
      scopeLabel={scopeLabel}
    />
  );
}
