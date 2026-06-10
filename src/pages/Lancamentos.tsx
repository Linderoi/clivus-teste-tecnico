import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { PageContent } from '@/components/PageContent';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useEmpresa } from '@/contexts/EmpresaContext';
import { useFinancialScope } from '@/hooks/useFinancialScope';
import {
  atualizarStatusLancamento,
  calcularResumo,
  criarLancamento,
  listarLancamentos,
  removerLancamento,
  type Lancamento,
  type StatusLancamento,
  type TipoLancamento,
} from '@/lib/financeiro';

export default function Lancamentos() {
  const { empresaAtiva } = useEmpresa();
  const { scopeLabel, scopeIds } = useFinancialScope();
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const scopeKey = useMemo(() => scopeIds.join(','), [scopeIds]);

  const resumo = useMemo(() => calcularResumo(lancamentos), [lancamentos]);

  const carregar = useCallback(async () => {
    try {
      setLoading(true);
      setErro(null);
      setLancamentos(await listarLancamentos(scopeIds));
    } catch (error) {
      setLancamentos([]);
      setErro(error instanceof Error ? error.message : 'Erro ao carregar lançamentos.');
    } finally {
      setLoading(false);
    }
  }, [scopeIds]);

  useEffect(() => {
    void carregar();
  }, [carregar, scopeKey]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!empresaAtiva?.id) {
      setErro('Selecione uma empresa antes de criar lançamentos.');
      return;
    }

    const form = new FormData(event.currentTarget);

    try {
      setErro(null);
      await criarLancamento({
        empresa_id: empresaAtiva.id,
        descricao: String(form.get('descricao')),
        tipo: String(form.get('tipo')) as TipoLancamento,
        valor: Number(form.get('valor')),
        data_vencimento: String(form.get('data_vencimento')),
        status: String(form.get('status')) as StatusLancamento,
      });
      event.currentTarget.reset();
      await carregar();
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Erro ao salvar lançamento.');
    }
  }

  return (
    <PageContent
      title="Lançamentos financeiros"
      description="Receitas e despesas com empresa_id explícito, status e controle por vencimento."
      scopeLabel={scopeLabel}
    >
      <div className="space-y-6">
        {erro ? <p className="text-sm text-destructive">{erro}</p> : null}

        <div className="grid gap-3 md:grid-cols-5">
          <ResumoCard label="Receitas pagas" value={resumo.total_receitas} />
          <ResumoCard label="Despesas pagas" value={resumo.total_despesas} />
          <ResumoCard label="Saldo" value={resumo.saldo} />
          <ResumoCard label="A receber" value={resumo.pendente_receber} />
          <ResumoCard label="A pagar" value={resumo.pendente_pagar} />
        </div>

        <form onSubmit={(event) => void onSubmit(event)} className="grid gap-3 rounded-lg border p-4 md:grid-cols-6">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="descricao">Descrição</Label>
            <Input id="descricao" name="descricao" required placeholder="Ex.: Venda mensal" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo</Label>
            <select id="tipo" name="tipo" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="receita">Receita</option>
              <option value="despesa">Despesa</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="valor">Valor</Label>
            <Input id="valor" name="valor" required type="number" min="0.01" step="0.01" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="data_vencimento">Vencimento</Label>
            <Input id="data_vencimento" name="data_vencimento" required type="date" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <select id="status" name="status" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option value="pendente">Pendente</option>
              <option value="pago">Pago</option>
            </select>
          </div>
          <Button type="submit" className="md:col-span-6">Salvar lançamento</Button>
        </form>

        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left">
                <th className="p-3">Descrição</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Valor</th>
                <th className="p-3">Vencimento</th>
                <th className="p-3">Status</th>
                <th className="p-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="p-3" colSpan={6}>Carregando...</td></tr>
              ) : lancamentos.length === 0 ? (
                <tr><td className="p-3" colSpan={6}>Nenhum lançamento encontrado.</td></tr>
              ) : (
                lancamentos.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-3">{item.descricao}</td>
                    <td className="p-3">{item.tipo}</td>
                    <td className="p-3">{item.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td className="p-3">{item.data_vencimento}</td>
                    <td className="p-3">{item.status}</td>
                    <td className="flex gap-2 p-3">
                      <Button type="button" variant="outline" size="sm" onClick={() => void atualizarStatusLancamento(item.id, 'pago').then(carregar)}>Pagar</Button>
                      <Button type="button" variant="destructive" size="sm" onClick={() => void removerLancamento(item.id).then(carregar)}>Excluir</Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageContent>
  );
}

function ResumoCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <strong>{value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
      </CardContent>
    </Card>
  );
}
