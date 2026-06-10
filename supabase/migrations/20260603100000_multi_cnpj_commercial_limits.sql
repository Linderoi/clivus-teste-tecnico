-- CLIVUS: limites multi-CNPJ, CNPJ extra em add-ons e RPC verificar_limite_cnpjs

-- ---------------------------------------------------------------------------
-- Limites de CNPJ/empresa em plano_limites (recursos comerciais)
-- ---------------------------------------------------------------------------

INSERT INTO public.plano_limites (plano_id, recurso, quantidade, unidade, metadata)
SELECT p.id, v.recurso, v.quantidade_padrao, 'count', '{}'::jsonb
FROM public.planos p
CROSS JOIN (
  VALUES
    ('cnpjs', 1::numeric),
    ('empresas', 1::numeric),
    ('usuarios', 5::numeric)
) AS v(recurso, quantidade_padrao)
ON CONFLICT (plano_id, recurso) DO NOTHING;

-- Pacotes de CNPJ/empresa extra liberados (compra ou aprovação)
CREATE TABLE IF NOT EXISTS public.empresa_cnpj_extra (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  quantidade integer NOT NULL CHECK (quantidade > 0),
  origem text NOT NULL DEFAULT 'manual',
  transacao_id uuid REFERENCES public.transacoes_pendentes (id) ON DELETE SET NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  expira_em timestamptz
);

CREATE INDEX IF NOT EXISTS idx_empresa_cnpj_extra_user
  ON public.empresa_cnpj_extra (user_id)
  WHERE ativo = true;

-- View auxiliar: empresas por usuário
CREATE OR REPLACE FUNCTION public.contar_empresas_usuario(p_user_id uuid DEFAULT auth.uid())
RETURNS integer
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(DISTINCT ue.empresa_id)::integer
  FROM public.usuarios_empresas ue
  WHERE ue.user_id = COALESCE(p_user_id, auth.uid());
$$;

CREATE OR REPLACE FUNCTION public.obter_limite_cnpjs_usuario(p_user_id uuid DEFAULT auth.uid())
RETURNS TABLE (
  limite_base numeric,
  limite_extra numeric,
  limite_total numeric
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := COALESCE(p_user_id, auth.uid());
  v_plano_id uuid;
  v_base numeric := 0;
  v_extra numeric := 0;
BEGIN
  SELECT a.plano_id INTO v_plano_id
  FROM public.usuarios_empresas ue
  INNER JOIN public.assinaturas a ON a.empresa_id = ue.empresa_id AND a.status = 'ativa'
  WHERE ue.user_id = v_user
  ORDER BY a.created_at DESC
  LIMIT 1;

  IF v_plano_id IS NOT NULL THEN
    v_base := COALESCE(public.obter_limite_recurso_plano(v_plano_id, 'cnpjs'), 0);
    IF v_base = 0 THEN
      v_base := COALESCE(public.obter_limite_recurso_plano(v_plano_id, 'empresas'), 0);
    END IF;
  END IF;

  SELECT COALESCE(sum(ec.quantidade), 0) INTO v_extra
  FROM public.empresa_cnpj_extra ec
  WHERE ec.user_id = v_user
    AND ec.ativo = true
    AND (ec.expira_em IS NULL OR ec.expira_em > now());

  RETURN QUERY
  SELECT v_base, v_extra, v_base + v_extra;
END;
$$;

CREATE OR REPLACE FUNCTION public.verificar_limite_cnpjs(
  p_empresa_id uuid DEFAULT NULL
)
RETURNS TABLE (
  permitido boolean,
  limite integer,
  uso integer
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_uso integer;
  v_limite_total numeric;
  v_limite_int integer;
BEGIN
  IF v_user IS NULL AND auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'Usuário não autenticado' USING ERRCODE = '42501';
  END IF;

  IF p_empresa_id IS NOT NULL THEN
    PERFORM public.assert_acesso_empresa(p_empresa_id);
  END IF;

  v_uso := public.contar_empresas_usuario(v_user);

  SELECT lt.limite_total INTO v_limite_total
  FROM public.obter_limite_cnpjs_usuario(v_user) lt;

  v_limite_int := GREATEST(COALESCE(v_limite_total, 0), 0)::integer;

  RETURN QUERY
  SELECT
    v_limite_int = 0 OR v_uso < v_limite_int,
    v_limite_int,
    v_uso;
END;
$$;

-- Suporte a cnpj_extra em metadata de add-ons (constraint de produto)
CREATE OR REPLACE FUNCTION public.validar_metadata_cnpj_extra()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.metadata ? 'produto_tipo'
    AND NEW.metadata ->> 'produto_tipo' = 'cnpj_extra' THEN
    IF COALESCE((NEW.metadata ->> 'quantidade')::integer, 0) <= 0 THEN
      RAISE EXCEPTION 'metadata cnpj_extra exige quantidade > 0';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_transacoes_metadata_cnpj_extra ON public.transacoes_pendentes;
CREATE TRIGGER trg_transacoes_metadata_cnpj_extra
  BEFORE INSERT OR UPDATE OF metadata ON public.transacoes_pendentes
  FOR EACH ROW
  EXECUTE FUNCTION public.validar_metadata_cnpj_extra();

-- Função para liberar CNPJ extra após pagamento/aprovação
CREATE OR REPLACE FUNCTION public.liberar_cnpj_extra(
  p_user_id uuid,
  p_quantidade integer DEFAULT 1,
  p_origem text DEFAULT 'manual',
  p_transacao_id uuid DEFAULT NULL,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF auth.role() <> 'service_role' AND NOT public.usuario_pode_admin_comercial() THEN
    IF p_user_id <> auth.uid() THEN
      RAISE EXCEPTION 'Acesso negado' USING ERRCODE = '42501';
    END IF;
  END IF;

  IF p_quantidade <= 0 THEN
    RAISE EXCEPTION 'quantidade deve ser positiva';
  END IF;

  INSERT INTO public.empresa_cnpj_extra (
    user_id,
    quantidade,
    origem,
    transacao_id,
    metadata
  )
  VALUES (
    p_user_id,
    p_quantidade,
    p_origem,
    p_transacao_id,
    p_metadata || jsonb_build_object('produto_tipo', 'cnpj_extra')
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

-- Índice em metadata de add-ons para produtos cnpj_extra
CREATE INDEX IF NOT EXISTS idx_plano_addons_cnpj_extra
  ON public.plano_addons ((metadata ->> 'produto_tipo'))
  WHERE (metadata ->> 'produto_tipo') = 'cnpj_extra'
    OR recurso = 'cnpj_extra';

COMMENT ON COLUMN public.plano_addons.metadata IS
  'Suporta produto_tipo=cnpj_extra com quantidade e unidade=count para pacotes de CNPJ.';

-- Alertas de proximidade de limite de CNPJs (compatível com service_role / cron)
CREATE OR REPLACE FUNCTION public.gerar_alertas_limite_cnpjs()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inseridos integer := 0;
  v_row record;
  v_uso integer;
  v_limite integer;
BEGIN
  FOR v_row IN
    SELECT ue.user_id, min(ue.empresa_id) AS empresa_referencia
    FROM public.usuarios_empresas ue
    GROUP BY ue.user_id
  LOOP
    v_uso := public.contar_empresas_usuario(v_row.user_id);

    SELECT GREATEST(COALESCE(lt.limite_total, 0), 0)::integer
    INTO v_limite
    FROM public.obter_limite_cnpjs_usuario(v_row.user_id) lt;

    IF v_limite > 0 AND v_uso::numeric / v_limite::numeric >= 0.8 THEN
      INSERT INTO public.alertas (empresa_id, tipo, severidade, titulo, mensagem, metadata)
      VALUES (
        v_row.empresa_referencia,
        'limite_cnpjs',
        'warning',
        'Limite de CNPJs próximo',
        format('Uso %s de %s CNPJs permitidos.', v_uso, v_limite),
        jsonb_build_object('user_id', v_row.user_id, 'uso', v_uso, 'limite', v_limite)
      );
      v_inseridos := v_inseridos + 1;
    END IF;
  END LOOP;

  RETURN v_inseridos;
END;
$$;

-- Estender gerar_alertas_operacionais com checagem de CNPJ
CREATE OR REPLACE FUNCTION public.gerar_alertas_operacionais()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inseridos integer := 0;
  v_cnpj_alertas integer := 0;
  v_row record;
  v_result jsonb;
BEGIN
  FOR v_row IN
    SELECT tp.empresa_id, count(*) AS total
    FROM public.transacoes_pendentes tp
    WHERE tp.status = 'pending'
      AND tp.created_at < now() - interval '24 hours'
      AND tp.empresa_id IS NOT NULL
    GROUP BY tp.empresa_id
  LOOP
    INSERT INTO public.alertas (empresa_id, tipo, severidade, titulo, mensagem, metadata)
    VALUES (
      v_row.empresa_id,
      'transacao_pendente',
      'warning',
      'Transações pendentes',
      format('%s transação(ões) aguardando confirmação há mais de 24h.', v_row.total),
      jsonb_build_object('quantidade', v_row.total)
    );
    v_inseridos := v_inseridos + 1;
  END LOOP;

  FOR v_row IN
    SELECT we.empresa_id, count(*) AS total
    FROM public.webhook_eventos we
    WHERE we.processado = false
      AND we.tentativas >= 3
      AND we.empresa_id IS NOT NULL
    GROUP BY we.empresa_id
  LOOP
    INSERT INTO public.alertas (empresa_id, tipo, severidade, titulo, mensagem, metadata)
    VALUES (
      v_row.empresa_id,
      'webhook_falha',
      'error',
      'Falha em webhooks',
      format('%s evento(s) de webhook com falha repetida.', v_row.total),
      jsonb_build_object('quantidade', v_row.total)
    );
    v_inseridos := v_inseridos + 1;
  END LOOP;

  v_cnpj_alertas := public.gerar_alertas_limite_cnpjs();
  v_inseridos := v_inseridos + v_cnpj_alertas;

  RETURN jsonb_build_object(
    'alertas_inseridos', v_inseridos,
    'alertas_cnpj', v_cnpj_alertas,
    'executado_em', now()
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

ALTER TABLE public.empresa_cnpj_extra ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS empresa_cnpj_extra_select ON public.empresa_cnpj_extra;
CREATE POLICY empresa_cnpj_extra_select ON public.empresa_cnpj_extra
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS empresa_cnpj_extra_manage ON public.empresa_cnpj_extra;
CREATE POLICY empresa_cnpj_extra_manage ON public.empresa_cnpj_extra
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

GRANT EXECUTE ON FUNCTION public.verificar_limite_cnpjs TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.liberar_cnpj_extra TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.contar_empresas_usuario TO authenticated, service_role;
