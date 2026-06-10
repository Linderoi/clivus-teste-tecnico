import { describe, expect, it } from 'vitest';
import { calcularResumo } from './financeiro';

describe('calcularResumo', () => {
  it('calcula receitas, despesas, saldo e pendências', () => {
    const resumo = calcularResumo([
      { tipo: 'receita', valor: 1000, status: 'pago' },
      { tipo: 'receita', valor: 300, status: 'pendente' },
      { tipo: 'despesa', valor: 250, status: 'pago' },
      { tipo: 'despesa', valor: 120, status: 'pendente' },
    ]);

    expect(resumo.total_receitas).toBe(1000);
    expect(resumo.total_despesas).toBe(250);
    expect(resumo.saldo).toBe(750);
    expect(resumo.pendente_receber).toBe(300);
    expect(resumo.pendente_pagar).toBe(120);
  });
});
