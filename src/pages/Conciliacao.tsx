import { PageContent } from '@/components/PageContent';
import { useFinancialScope } from '@/hooks/useFinancialScope';

export default function Conciliacao() {
  const { scopeLabel } = useFinancialScope();

  return (
    <PageContent
      title="Conciliação Bancária"
      description="Importação de extratos e conciliação por conta financeira da empresa."
      scopeLabel={scopeLabel}
    />
  );
}
