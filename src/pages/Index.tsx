import { useEffect, useMemo, useState } from 'react';
import { PageContent } from '@/components/PageContent';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useFinancialScope } from '@/hooks/useFinancialScope';
import { calcularResumo, listarLancamentos, type Lancamento } from '@/lib/financeiro';

export default function Index() {
  const { scopeLabel, scopeIds } = useFinancialScope();
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const scopeKey = useMemo(() => scopeIds.join(','), [scopeIds]);

  useEffect(() => {
    listarLancamentos(scopeIds)
      .then((data) => {
        setLancamentos(data);
        setErro(null);
      })
      .catch((error) => {
        setLancamentos([]);
        setErro(error instanceof Error ? error.message : 'Não foi possível carregar o dashboard.');
      });
  }, [scopeIds, scopeKey]);

  const resumo = calcularResumo(lancamentos);

  return (
    <PageContent
      title="Dashboard financeiro"
      description="Visão consolidada de receitas, despesas, saldo e pendências por empresa/CNPJ."
      scopeLabel={scopeLabel}
    >
      <div className="space-y-4">
        {erro ? <p className="text-sm text-destructive">{erro}</p> : null}
        <div className="grid gap-4 md:grid-cols-3">
          <Kpi label="Receitas pagas" value={resumo.total_receitas} />
          <Kpi label="Despesas pagas" value={resumo.total_despesas} />
          <Kpi label="Saldo atual" value={resumo.saldo} />
          <Kpi label="Pendente a receber" value={resumo.pendente_receber} />
          <Kpi label="Pendente a pagar" value={resumo.pendente_pagar} />
          <Kpi label="Lançamentos" value={lancamentos.length} currency={false} />
        </div>
      </div>
    </PageContent>
  );
}

function Kpi({ label, value, currency = true }: { label: string; value: number; currency?: boolean }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <strong className="text-2xl">
          {currency ? value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : value}
        </strong>
      </CardContent>
    </Card>
  );
}
