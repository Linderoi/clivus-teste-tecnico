import { PageContent } from '@/components/PageContent';
import { useFinancialScope } from '@/hooks/useFinancialScope';

export default function DRE() {
  const { scopeLabel, scopeIds } = useFinancialScope();

  return (
    <PageContent
      title="DRE"
      description="Demonstração de resultado por competência ou caixa, consolidando via RPC calcular_dre."
      scopeLabel={scopeLabel}
    >
      <p className="text-sm">
        Consolidação preparada para {scopeIds.length} empresa(s) selecionada(s).
      </p>
    </PageContent>
  );
}
