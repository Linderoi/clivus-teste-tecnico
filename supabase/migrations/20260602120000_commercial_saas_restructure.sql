-- CLIVUS: reestruturação comercial SaaS (planos, gateways, transações, webhooks)
-- Isolamento por empresa_id (tenant operacional) + usuarios_empresas

-- ---------------------------------------------------------------------------
-- Extensões e enums
-- ---------------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  CREATE TYPE public.payment_method AS ENUM (
    'pix',
    'credit_card',
    'debit_card',
    'boleto',
    'manual'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.billing_cycle AS ENUM (
    'monthly',
    'quarterly',
    'semiannual',
    'yearly',
    'once',
    'lifetime'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.gateway_provider AS ENUM (
    'manual',
    'stripe',
    'mercado_pago',
    'pagarme',
    'asaas',
    'pagseguro'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE public.transaction_status AS ENUM (
    'pending',
    'approved',
    'rejected',
    'cancelled'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ---------------------------------------------------------------------------
-- Base multi-tenant (empresa + vínculo usuário)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.empresas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('PJ', 'PF')),
  documento text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.usuarios_empresas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  empresa_id uuid NOT NULL REFERENCES public.empresas (id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'admin',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, empresa_id)
);

CREATE INDEX IF NOT EXISTS idx_usuarios_empresas_user ON public.usuarios_empresas (user_id);
CREATE INDEX IF NOT EXISTS idx_usuarios_empresas_empresa ON public.usuarios_empresas (empresa_id);

-- ---------------------------------------------------------------------------
-- Helpers de acesso (RLS / RPC)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.auth_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.usuario_tem_acesso_empresa(p_empresa_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.usuarios_empresas ue
    WHERE ue.user_id = auth.uid()
      AND ue.empresa_id = p_empresa_id
  );
$$;

CREATE OR REPLACE FUNCTION public.usuario_pode_admin_comercial()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'role') IN ('owner', 'admin', 'superadmin'),
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Planos comerciais
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.planos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  slug text NOT NULL UNIQUE,
  descricao text,
  ativo boolean NOT NULL DEFAULT true,
  publico boolean NOT NULL DEFAULT true,
  exibir_site boolean NOT NULL DEFAULT true,
  ordem integer NOT NULL DEFAULT 0,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_planos_updated_at ON public.planos;
CREATE TRIGGER trg_planos_updated_at
  BEFORE UPDATE ON public.planos
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.plano_precos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plano_id uuid NOT NULL REFERENCES public.planos (id) ON DELETE CASCADE,
  ciclo public.billing_cycle NOT NULL,
  valor_centavos bigint NOT NULL CHECK (valor_centavos >= 0),
  ativo boolean NOT NULL DEFAULT true,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plano_id, ciclo)
);

CREATE INDEX IF NOT EXISTS idx_plano_precos_plano ON public.plano_precos (plano_id);

CREATE TABLE IF NOT EXISTS public.plano_limites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plano_id uuid NOT NULL REFERENCES public.planos (id) ON DELETE CASCADE,
  recurso text NOT NULL,
  quantidade numeric NOT NULL DEFAULT 0 CHECK (quantidade >= 0),
  unidade text NOT NULL DEFAULT 'count',
  permite_excedente boolean NOT NULL DEFAULT false,
  preco_excedente_centavos bigint,
  aprovacao_manual boolean NOT NULL DEFAULT false,
  liberacao_automatica boolean NOT NULL DEFAULT false,
  mensagem_limite text,
  cta_limite text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plano_id, recurso)
);

DROP TRIGGER IF EXISTS trg_plano_limites_updated_at ON public.plano_limites;
CREATE TRIGGER trg_plano_limites_updated_at
  BEFORE UPDATE ON public.plano_limites
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_plano_limites_plano ON public.plano_limites (plano_id);
CREATE INDEX IF NOT EXISTS idx_plano_limites_recurso ON public.plano_limites (recurso);

CREATE TABLE IF NOT EXISTS public.plano_addons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plano_id uuid REFERENCES public.planos (id) ON DELETE SET NULL,
  nome text NOT NULL,
  slug text NOT NULL UNIQUE,
  descricao text,
  recurso text,
  quantidade numeric NOT NULL DEFAULT 1,
  unidade text NOT NULL DEFAULT 'count',
  valor_centavos bigint NOT NULL DEFAULT 0,
  ciclo public.billing_cycle NOT NULL DEFAULT 'once',
  ativo boolean NOT NULL DEFAULT true,
  publico boolean NOT NULL DEFAULT true,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_plano_addons_updated_at ON public.plano_addons;
CREATE TRIGGER trg_plano_addons_updated_at
  BEFORE UPDATE ON public.plano_addons
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.upsells (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  slug text NOT NULL UNIQUE,
  descricao text,
  recurso text,
  quantidade numeric NOT NULL DEFAULT 1,
  unidade text NOT NULL DEFAULT 'count',
  valor_centavos bigint NOT NULL DEFAULT 0,
  ciclo public.billing_cycle NOT NULL DEFAULT 'once',
  ativo boolean NOT NULL DEFAULT true,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_upsells_updated_at ON public.upsells;
CREATE TRIGGER trg_upsells_updated_at
  BEFORE UPDATE ON public.upsells
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.order_bumps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  slug text NOT NULL UNIQUE,
  descricao text,
  recurso text,
  quantidade numeric NOT NULL DEFAULT 1,
  unidade text NOT NULL DEFAULT 'count',
  valor_centavos bigint NOT NULL DEFAULT 0,
  ciclo public.billing_cycle NOT NULL DEFAULT 'once',
  ativo boolean NOT NULL DEFAULT true,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_order_bumps_updated_at ON public.order_bumps;
CREATE TRIGGER trg_order_bumps_updated_at
  BEFORE UPDATE ON public.order_bumps
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.assinaturas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas (id) ON DELETE CASCADE,
  plano_id uuid NOT NULL REFERENCES public.planos (id),
  ciclo public.billing_cycle NOT NULL DEFAULT 'monthly',
  status text NOT NULL DEFAULT 'ativa',
  inicio_em date NOT NULL DEFAULT CURRENT_DATE,
  fim_em date,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_assinaturas_empresa ON public.assinaturas (empresa_id);
CREATE INDEX IF NOT EXISTS idx_assinaturas_plano ON public.assinaturas (plano_id);

-- ---------------------------------------------------------------------------
-- Gateways e regras de roteamento
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.gateways (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  provider public.gateway_provider NOT NULL DEFAULT 'manual',
  empresa_id uuid REFERENCES public.empresas (id) ON DELETE CASCADE,
  ativo boolean NOT NULL DEFAULT true,
  prioridade integer NOT NULL DEFAULT 0,
  fallback_provider public.gateway_provider,
  suporta_pix boolean NOT NULL DEFAULT true,
  suporta_cartao boolean NOT NULL DEFAULT true,
  suporta_boleto boolean NOT NULL DEFAULT true,
  suporta_recorrencia boolean NOT NULL DEFAULT false,
  credenciais_ref text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_gateways_updated_at ON public.gateways;
CREATE TRIGGER trg_gateways_updated_at
  BEFORE UPDATE ON public.gateways
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_gateways_provider ON public.gateways (provider);
CREATE INDEX IF NOT EXISTS idx_gateways_empresa ON public.gateways (empresa_id);
CREATE INDEX IF NOT EXISTS idx_gateways_ativo_prioridade ON public.gateways (ativo, prioridade DESC);

CREATE TABLE IF NOT EXISTS public.gateway_regras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gateway_id uuid NOT NULL REFERENCES public.gateways (id) ON DELETE CASCADE,
  tenant_id uuid REFERENCES public.empresas (id) ON DELETE CASCADE,
  plano_id uuid REFERENCES public.planos (id) ON DELETE CASCADE,
  ciclo public.billing_cycle,
  produto_tipo text,
  forma_pagamento public.payment_method,
  prioridade integer NOT NULL DEFAULT 0,
  ativo boolean NOT NULL DEFAULT true,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_gateway_regras_updated_at ON public.gateway_regras;
CREATE TRIGGER trg_gateway_regras_updated_at
  BEFORE UPDATE ON public.gateway_regras
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_gateway_regras_routing ON public.gateway_regras (
  ativo,
  tenant_id,
  plano_id,
  ciclo,
  produto_tipo,
  forma_pagamento,
  prioridade DESC
);

CREATE INDEX IF NOT EXISTS idx_gateway_regras_gateway ON public.gateway_regras (gateway_id);

-- ---------------------------------------------------------------------------
-- Transações e webhooks
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.transacoes_pendentes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid REFERENCES public.empresas (id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  status public.transaction_status NOT NULL DEFAULT 'pending',
  forma_pagamento public.payment_method NOT NULL DEFAULT 'manual',
  ciclo public.billing_cycle NOT NULL DEFAULT 'once',
  gateway_provider public.gateway_provider,
  gateway_fallback public.gateway_provider,
  valor_centavos bigint NOT NULL DEFAULT 0,
  external_id text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_transacoes_pendentes_updated_at ON public.transacoes_pendentes;
CREATE TRIGGER trg_transacoes_pendentes_updated_at
  BEFORE UPDATE ON public.transacoes_pendentes
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_transacoes_pendentes_empresa ON public.transacoes_pendentes (empresa_id);
CREATE INDEX IF NOT EXISTS idx_transacoes_pendentes_status ON public.transacoes_pendentes (status);
CREATE INDEX IF NOT EXISTS idx_transacoes_pendentes_created ON public.transacoes_pendentes (created_at DESC);

CREATE TABLE IF NOT EXISTS public.webhook_eventos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid REFERENCES public.empresas (id) ON DELETE SET NULL,
  gateway_provider public.gateway_provider NOT NULL,
  evento_tipo text NOT NULL,
  external_id text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  processado boolean NOT NULL DEFAULT false,
  processado_em timestamptz,
  erro text,
  tentativas integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhook_eventos_empresa ON public.webhook_eventos (empresa_id);
CREATE INDEX IF NOT EXISTS idx_webhook_eventos_provider ON public.webhook_eventos (gateway_provider);
CREATE INDEX IF NOT EXISTS idx_webhook_eventos_processado ON public.webhook_eventos (processado, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_webhook_eventos_external ON public.webhook_eventos (external_id);

-- ---------------------------------------------------------------------------
-- Alertas operacionais
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.alertas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid REFERENCES public.empresas (id) ON DELETE CASCADE,
  tipo text NOT NULL,
  severidade text NOT NULL DEFAULT 'info',
  titulo text NOT NULL,
  mensagem text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  lido boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_alertas_empresa ON public.alertas (empresa_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- Roteamento multigateway
-- Ordem: tenant → plano → ciclo → produto → forma → global → fallback
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.resolver_gateway_pagamento(
  p_tenant_id uuid DEFAULT NULL,
  p_plano_id uuid DEFAULT NULL,
  p_ciclo public.billing_cycle DEFAULT NULL,
  p_produto text DEFAULT NULL,
  p_forma_pagamento public.payment_method DEFAULT NULL
)
RETURNS TABLE (
  provider text,
  fallback text,
  gateway_id uuid,
  origem text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_regra record;
  v_gateway record;
BEGIN
  SELECT
    gr.id AS regra_id,
    gr.gateway_id,
    g.provider,
    g.fallback_provider,
    gr.tenant_id,
    gr.plano_id,
    gr.ciclo,
    gr.produto_tipo,
    gr.forma_pagamento
  INTO v_regra
  FROM public.gateway_regras gr
  INNER JOIN public.gateways g ON g.id = gr.gateway_id
  WHERE gr.ativo
    AND g.ativo
    AND (
      p_forma_pagamento IS NULL
      OR gr.forma_pagamento IS NULL
      OR gr.forma_pagamento = p_forma_pagamento
    )
    AND (
      p_produto IS NULL
      OR gr.produto_tipo IS NULL
      OR gr.produto_tipo = p_produto
    )
    AND (p_ciclo IS NULL OR gr.ciclo IS NULL OR gr.ciclo = p_ciclo)
    AND (p_plano_id IS NULL OR gr.plano_id IS NULL OR gr.plano_id = p_plano_id)
    AND (p_tenant_id IS NULL OR gr.tenant_id IS NULL OR gr.tenant_id = p_tenant_id)
  ORDER BY
    CASE WHEN gr.tenant_id IS NOT NULL AND gr.tenant_id = p_tenant_id THEN 64 ELSE 0 END
    + CASE WHEN gr.plano_id IS NOT NULL AND gr.plano_id = p_plano_id THEN 32 ELSE 0 END
    + CASE WHEN gr.ciclo IS NOT NULL AND gr.ciclo = p_ciclo THEN 16 ELSE 0 END
    + CASE WHEN gr.produto_tipo IS NOT NULL AND gr.produto_tipo = p_produto THEN 8 ELSE 0 END
    + CASE
      WHEN gr.forma_pagamento IS NOT NULL AND gr.forma_pagamento = p_forma_pagamento THEN 4
      ELSE 0
    END DESC,
    gr.prioridade DESC,
    g.prioridade DESC
  LIMIT 1;

  IF FOUND THEN
    provider := v_regra.provider::text;
    fallback := v_regra.fallback_provider::text;
    gateway_id := v_regra.gateway_id;
    origem := 'regra';
    RETURN NEXT;
    RETURN;
  END IF;

  SELECT g.id, g.provider, g.fallback_provider
  INTO v_gateway
  FROM public.gateways g
  WHERE g.ativo
    AND g.provider::text <> 'manual'
    AND (p_tenant_id IS NULL OR g.empresa_id IS NULL OR g.empresa_id = p_tenant_id)
  ORDER BY g.prioridade DESC, g.created_at
  LIMIT 1;

  IF FOUND THEN
    provider := v_gateway.provider::text;
    fallback := v_gateway.fallback_provider::text;
    gateway_id := v_gateway.id;
    origem := 'gateway';
    RETURN NEXT;
    RETURN;
  END IF;

  provider := 'manual';
  fallback := NULL;
  gateway_id := NULL;
  origem := 'fallback';
  RETURN NEXT;
END;
$$;

-- Formas de pagamento públicas (landing)
CREATE OR REPLACE FUNCTION public.listar_formas_pagamento_publicas()
RETURNS TABLE (forma text, label text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT unnest(ARRAY['pix', 'credit_card', 'debit_card', 'boleto'])::text, unnest(ARRAY[
    'PIX',
    'Cartão de crédito',
    'Cartão de débito',
    'Boleto'
  ])::text;
$$;

-- ---------------------------------------------------------------------------
-- Geração de alertas operacionais (cron / Edge Function)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.gerar_alertas_operacionais()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_inseridos integer := 0;
  v_row record;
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

  RETURN jsonb_build_object('alertas_inseridos', v_inseridos, 'executado_em', now());
END;
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

ALTER TABLE public.empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios_empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plano_precos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plano_limites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plano_addons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.upsells ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_bumps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assinaturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gateways ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gateway_regras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transacoes_pendentes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhook_eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alertas ENABLE ROW LEVEL SECURITY;

-- empresas
DROP POLICY IF EXISTS empresas_select ON public.empresas;
CREATE POLICY empresas_select ON public.empresas
  FOR SELECT TO authenticated
  USING (public.usuario_tem_acesso_empresa(id));

DROP POLICY IF EXISTS empresas_insert ON public.empresas;
CREATE POLICY empresas_insert ON public.empresas
  FOR INSERT TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS empresas_update ON public.empresas;
CREATE POLICY empresas_update ON public.empresas
  FOR UPDATE TO authenticated
  USING (public.usuario_tem_acesso_empresa(id));

-- usuarios_empresas
DROP POLICY IF EXISTS usuarios_empresas_select ON public.usuarios_empresas;
CREATE POLICY usuarios_empresas_select ON public.usuarios_empresas
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.usuario_tem_acesso_empresa(empresa_id));

DROP POLICY IF EXISTS usuarios_empresas_insert ON public.usuarios_empresas;
CREATE POLICY usuarios_empresas_insert ON public.usuarios_empresas
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- planos (públicos para landing)
DROP POLICY IF EXISTS planos_select ON public.planos;
CREATE POLICY planos_select ON public.planos
  FOR SELECT
  USING (publico = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS planos_manage ON public.planos;
CREATE POLICY planos_manage ON public.planos
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS plano_precos_select ON public.plano_precos;
CREATE POLICY plano_precos_select ON public.plano_precos
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS plano_precos_manage ON public.plano_precos;
CREATE POLICY plano_precos_manage ON public.plano_precos
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS plano_limites_select ON public.plano_limites;
CREATE POLICY plano_limites_select ON public.plano_limites
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS plano_limites_manage ON public.plano_limites;
CREATE POLICY plano_limites_manage ON public.plano_limites
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS plano_addons_select ON public.plano_addons;
CREATE POLICY plano_addons_select ON public.plano_addons
  FOR SELECT
  USING (publico = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS plano_addons_manage ON public.plano_addons;
CREATE POLICY plano_addons_manage ON public.plano_addons
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS upsells_select ON public.upsells;
CREATE POLICY upsells_select ON public.upsells
  FOR SELECT
  USING (ativo = true OR public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS upsells_manage ON public.upsells;
CREATE POLICY upsells_manage ON public.upsells
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS order_bumps_select ON public.order_bumps;
CREATE POLICY order_bumps_select ON public.order_bumps
  FOR SELECT
  USING (ativo = true OR public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS order_bumps_manage ON public.order_bumps;
CREATE POLICY order_bumps_manage ON public.order_bumps
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

-- assinaturas por empresa
DROP POLICY IF EXISTS assinaturas_select ON public.assinaturas;
CREATE POLICY assinaturas_select ON public.assinaturas
  FOR SELECT TO authenticated
  USING (public.usuario_tem_acesso_empresa(empresa_id));

DROP POLICY IF EXISTS assinaturas_manage ON public.assinaturas;
CREATE POLICY assinaturas_manage ON public.assinaturas
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

-- gateways: global ou por tenant
DROP POLICY IF EXISTS gateways_select ON public.gateways;
CREATE POLICY gateways_select ON public.gateways
  FOR SELECT TO authenticated
  USING (
    empresa_id IS NULL
    OR public.usuario_tem_acesso_empresa(empresa_id)
    OR public.usuario_pode_admin_comercial()
  );

DROP POLICY IF EXISTS gateways_manage ON public.gateways;
CREATE POLICY gateways_manage ON public.gateways
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS gateway_regras_select ON public.gateway_regras;
CREATE POLICY gateway_regras_select ON public.gateway_regras
  FOR SELECT TO authenticated
  USING (
    tenant_id IS NULL
    OR public.usuario_tem_acesso_empresa(tenant_id)
    OR public.usuario_pode_admin_comercial()
  );

DROP POLICY IF EXISTS gateway_regras_manage ON public.gateway_regras;
CREATE POLICY gateway_regras_manage ON public.gateway_regras
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

-- transações por empresa
DROP POLICY IF EXISTS transacoes_pendentes_select ON public.transacoes_pendentes;
CREATE POLICY transacoes_pendentes_select ON public.transacoes_pendentes
  FOR SELECT TO authenticated
  USING (
    (empresa_id IS NOT NULL AND public.usuario_tem_acesso_empresa(empresa_id))
    OR (user_id = auth.uid())
    OR public.usuario_pode_admin_comercial()
  );

DROP POLICY IF EXISTS transacoes_pendentes_insert ON public.transacoes_pendentes;
CREATE POLICY transacoes_pendentes_insert ON public.transacoes_pendentes
  FOR INSERT TO authenticated
  WITH CHECK (
    (empresa_id IS NULL OR public.usuario_tem_acesso_empresa(empresa_id))
    AND (user_id IS NULL OR user_id = auth.uid())
  );

DROP POLICY IF EXISTS transacoes_pendentes_update ON public.transacoes_pendentes;
CREATE POLICY transacoes_pendentes_update ON public.transacoes_pendentes
  FOR UPDATE TO authenticated
  USING (
    public.usuario_pode_admin_comercial()
    OR (empresa_id IS NOT NULL AND public.usuario_tem_acesso_empresa(empresa_id))
    OR user_id = auth.uid()
  );

-- webhooks por empresa
DROP POLICY IF EXISTS webhook_eventos_select ON public.webhook_eventos;
CREATE POLICY webhook_eventos_select ON public.webhook_eventos
  FOR SELECT TO authenticated
  USING (
    empresa_id IS NULL
    OR public.usuario_tem_acesso_empresa(empresa_id)
    OR public.usuario_pode_admin_comercial()
  );

DROP POLICY IF EXISTS webhook_eventos_insert ON public.webhook_eventos;
CREATE POLICY webhook_eventos_insert ON public.webhook_eventos
  FOR INSERT TO authenticated
  WITH CHECK (public.usuario_pode_admin_comercial() OR empresa_id IS NULL);

-- alertas por empresa
DROP POLICY IF EXISTS alertas_select ON public.alertas;
CREATE POLICY alertas_select ON public.alertas
  FOR SELECT TO authenticated
  USING (
    empresa_id IS NULL
    OR public.usuario_tem_acesso_empresa(empresa_id)
    OR public.usuario_pode_admin_comercial()
  );

DROP POLICY IF EXISTS alertas_insert ON public.alertas;
CREATE POLICY alertas_insert ON public.alertas
  FOR INSERT TO authenticated
  WITH CHECK (
    empresa_id IS NULL
    OR public.usuario_tem_acesso_empresa(empresa_id)
    OR public.usuario_pode_admin_comercial()
  );

-- Grants para RPCs públicas/comerciais
GRANT EXECUTE ON FUNCTION public.resolver_gateway_pagamento TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.listar_formas_pagamento_publicas TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.gerar_alertas_operacionais TO service_role;
