-- CLIVUS: núcleo financeiro inicial.
-- Fecha lacuna documentada: lancamentos, contas, categorias e RPC calcular_dre.

CREATE TABLE IF NOT EXISTS public.categorias_financeiras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas (id) ON DELETE CASCADE,
  nome text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('receita', 'despesa')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contas_financeiras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas (id) ON DELETE CASCADE,
  nome text NOT NULL,
  banco text,
  saldo_inicial numeric(14, 2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lancamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas (id) ON DELETE CASCADE,
  categoria_id uuid REFERENCES public.categorias_financeiras (id) ON DELETE SET NULL,
  conta_id uuid REFERENCES public.contas_financeiras (id) ON DELETE SET NULL,
  descricao text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('receita', 'despesa')),
  valor numeric(14, 2) NOT NULL CHECK (valor >= 0),
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'pago', 'cancelado')),
  data_vencimento date NOT NULL,
  data_pagamento date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_lancamentos_empresa_vencimento
  ON public.lancamentos (empresa_id, data_vencimento);

CREATE INDEX IF NOT EXISTS idx_lancamentos_empresa_status
  ON public.lancamentos (empresa_id, status);

ALTER TABLE public.categorias_financeiras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contas_financeiras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lancamentos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS categorias_financeiras_access ON public.categorias_financeiras;
CREATE POLICY categorias_financeiras_access ON public.categorias_financeiras
  FOR ALL TO authenticated
  USING (public.usuario_tem_acesso_empresa(empresa_id))
  WITH CHECK (public.usuario_tem_acesso_empresa(empresa_id));

DROP POLICY IF EXISTS contas_financeiras_access ON public.contas_financeiras;
CREATE POLICY contas_financeiras_access ON public.contas_financeiras
  FOR ALL TO authenticated
  USING (public.usuario_tem_acesso_empresa(empresa_id))
  WITH CHECK (public.usuario_tem_acesso_empresa(empresa_id));

DROP POLICY IF EXISTS lancamentos_access ON public.lancamentos;
CREATE POLICY lancamentos_access ON public.lancamentos
  FOR ALL TO authenticated
  USING (public.usuario_tem_acesso_empresa(empresa_id))
  WITH CHECK (public.usuario_tem_acesso_empresa(empresa_id));

CREATE OR REPLACE VIEW public.vw_dashboard_financeiro AS
SELECT
  empresa_id,
  COALESCE(SUM(valor) FILTER (WHERE tipo = 'receita' AND status = 'pago'), 0) AS total_receitas,
  COALESCE(SUM(valor) FILTER (WHERE tipo = 'despesa' AND status = 'pago'), 0) AS total_despesas,
  COALESCE(SUM(valor) FILTER (WHERE tipo = 'receita' AND status = 'pago'), 0)
    - COALESCE(SUM(valor) FILTER (WHERE tipo = 'despesa' AND status = 'pago'), 0) AS saldo,
  COALESCE(SUM(valor) FILTER (WHERE tipo = 'receita' AND status = 'pendente'), 0) AS pendente_receber,
  COALESCE(SUM(valor) FILTER (WHERE tipo = 'despesa' AND status = 'pendente'), 0) AS pendente_pagar
FROM public.lancamentos
WHERE status <> 'cancelado'
GROUP BY empresa_id;

CREATE OR REPLACE FUNCTION public.calcular_dre(
  p_empresa_id uuid,
  p_inicio date,
  p_fim date,
  p_modo text DEFAULT 'competencia'
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'empresa_id', p_empresa_id,
    'inicio', p_inicio,
    'fim', p_fim,
    'modo', p_modo,
    'total_receitas', COALESCE(SUM(valor) FILTER (WHERE tipo = 'receita' AND status = 'pago'), 0),
    'total_despesas', COALESCE(SUM(valor) FILTER (WHERE tipo = 'despesa' AND status = 'pago'), 0),
    'resultado',
      COALESCE(SUM(valor) FILTER (WHERE tipo = 'receita' AND status = 'pago'), 0)
      - COALESCE(SUM(valor) FILTER (WHERE tipo = 'despesa' AND status = 'pago'), 0)
  )
  FROM public.lancamentos
  WHERE empresa_id = p_empresa_id
    AND data_vencimento BETWEEN p_inicio AND p_fim
    AND status <> 'cancelado'
    AND public.usuario_tem_acesso_empresa(p_empresa_id);
$$;
