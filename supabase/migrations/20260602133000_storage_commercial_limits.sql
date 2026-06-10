-- CLIVUS: limites comerciais de armazenamento, metadados de arquivos e RPCs

-- ---------------------------------------------------------------------------
-- Campos de armazenamento em produtos comerciais
-- ---------------------------------------------------------------------------

ALTER TABLE public.plano_addons
  ADD COLUMN IF NOT EXISTS storage_recurso text,
  ADD COLUMN IF NOT EXISTS storage_quantidade_mb numeric,
  ADD COLUMN IF NOT EXISTS storage_unidade text DEFAULT 'mb';

ALTER TABLE public.upsells
  ADD COLUMN IF NOT EXISTS storage_recurso text,
  ADD COLUMN IF NOT EXISTS storage_quantidade_mb numeric,
  ADD COLUMN IF NOT EXISTS storage_unidade text DEFAULT 'mb';

ALTER TABLE public.order_bumps
  ADD COLUMN IF NOT EXISTS storage_recurso text,
  ADD COLUMN IF NOT EXISTS storage_quantidade_mb numeric,
  ADD COLUMN IF NOT EXISTS storage_unidade text DEFAULT 'mb';

-- Pacotes extras liberados por empresa (compra / aprovação manual)
CREATE TABLE IF NOT EXISTS public.empresa_armazenamento_extra (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas (id) ON DELETE CASCADE,
  recurso text NOT NULL DEFAULT 'storage_total_mb',
  quantidade_mb numeric NOT NULL CHECK (quantidade_mb > 0),
  origem text NOT NULL DEFAULT 'manual',
  transacao_id uuid REFERENCES public.transacoes_pendentes (id) ON DELETE SET NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  ativo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  expira_em timestamptz
);

CREATE INDEX IF NOT EXISTS idx_empresa_armazenamento_extra_empresa
  ON public.empresa_armazenamento_extra (empresa_id)
  WHERE ativo = true;

-- ---------------------------------------------------------------------------
-- Metadados de arquivos e auditoria
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.storage_arquivos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas (id) ON DELETE CASCADE,
  bucket text NOT NULL,
  path text NOT NULL,
  nome text NOT NULL,
  mime_type text,
  tamanho_bytes bigint NOT NULL CHECK (tamanho_bytes >= 0),
  recurso text NOT NULL DEFAULT 'storage_total_mb',
  user_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  excluido_em timestamptz,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (empresa_id, bucket, path)
);

DROP TRIGGER IF EXISTS trg_storage_arquivos_updated_at ON public.storage_arquivos;
CREATE TRIGGER trg_storage_arquivos_updated_at
  BEFORE UPDATE ON public.storage_arquivos
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_storage_arquivos_empresa ON public.storage_arquivos (empresa_id);
CREATE INDEX IF NOT EXISTS idx_storage_arquivos_ativos
  ON public.storage_arquivos (empresa_id, recurso)
  WHERE excluido_em IS NULL;

CREATE TABLE IF NOT EXISTS public.storage_eventos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id uuid NOT NULL REFERENCES public.empresas (id) ON DELETE CASCADE,
  arquivo_id uuid REFERENCES public.storage_arquivos (id) ON DELETE SET NULL,
  tipo text NOT NULL,
  detalhes jsonb NOT NULL DEFAULT '{}'::jsonb,
  user_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_storage_eventos_empresa ON public.storage_eventos (empresa_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_storage_eventos_arquivo ON public.storage_eventos (arquivo_id);

-- ---------------------------------------------------------------------------
-- Helpers internos
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.storage_recurso_valido(p_recurso text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT p_recurso = ANY (
    ARRAY[
      'storage_total_mb',
      'storage_documents_mb',
      'storage_attachments_mb',
      'storage_reports_mb',
      'storage_imports_mb',
      'storage_exports_mb',
      'storage_backups_mb',
      'max_file_size_mb',
      'max_files_count',
      'monthly_upload_mb'
    ]
  );
$$;

CREATE OR REPLACE FUNCTION public.obter_plano_empresa(p_empresa_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT a.plano_id
  FROM public.assinaturas a
  WHERE a.empresa_id = p_empresa_id
    AND a.status = 'ativa'
  ORDER BY a.created_at DESC
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.obter_limite_recurso_plano(
  p_plano_id uuid,
  p_recurso text
)
RETURNS numeric
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(pl.quantidade, 0)
  FROM public.plano_limites pl
  WHERE pl.plano_id = p_plano_id
    AND pl.recurso = p_recurso
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.assert_acesso_empresa(p_empresa_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.role() = 'service_role' THEN
    RETURN;
  END IF;

  IF NOT public.usuario_tem_acesso_empresa(p_empresa_id)
    AND NOT public.usuario_pode_admin_comercial() THEN
    RAISE EXCEPTION 'Acesso negado à empresa %', p_empresa_id
      USING ERRCODE = '42501';
  END IF;
END;
$$;

-- ---------------------------------------------------------------------------
-- RPCs de armazenamento (SECURITY DEFINER + checagem de tenant)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.calcular_uso_armazenamento(
  p_empresa_id uuid,
  p_recurso text DEFAULT 'storage_total_mb'
)
RETURNS TABLE (
  uso_bytes bigint,
  uso_mb numeric,
  arquivos_ativos integer
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.assert_acesso_empresa(p_empresa_id);

  IF NOT public.storage_recurso_valido(p_recurso) THEN
    RAISE EXCEPTION 'Recurso de armazenamento inválido: %', p_recurso;
  END IF;

  RETURN QUERY
  SELECT
    COALESCE(sum(sa.tamanho_bytes), 0)::bigint AS uso_bytes,
    round(COALESCE(sum(sa.tamanho_bytes), 0)::numeric / 1048576, 2) AS uso_mb,
    count(*)::integer AS arquivos_ativos
  FROM public.storage_arquivos sa
  WHERE sa.empresa_id = p_empresa_id
    AND sa.excluido_em IS NULL
    AND (
      p_recurso = 'storage_total_mb'
      OR sa.recurso = p_recurso
    );
END;
$$;

CREATE OR REPLACE FUNCTION public.verificar_limite_armazenamento(
  p_empresa_id uuid,
  p_bytes bigint DEFAULT 0,
  p_recurso text DEFAULT 'storage_total_mb'
)
RETURNS TABLE (
  permitido boolean,
  limite_mb numeric,
  uso_mb numeric,
  extra_mb numeric
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_plano_id uuid;
  v_limite_mb numeric;
  v_uso_mb numeric;
  v_extra_mb numeric;
  v_novo_mb numeric;
BEGIN
  PERFORM public.assert_acesso_empresa(p_empresa_id);

  v_plano_id := public.obter_plano_empresa(p_empresa_id);
  v_limite_mb := COALESCE(public.obter_limite_recurso_plano(v_plano_id, p_recurso), 0);

  SELECT cu.uso_mb INTO v_uso_mb
  FROM public.calcular_uso_armazenamento(p_empresa_id, p_recurso) cu;

  SELECT COALESCE(sum(e.quantidade_mb), 0) INTO v_extra_mb
  FROM public.empresa_armazenamento_extra e
  WHERE e.empresa_id = p_empresa_id
    AND e.ativo = true
    AND (e.expira_em IS NULL OR e.expira_em > now())
    AND (e.recurso = p_recurso OR p_recurso = 'storage_total_mb');

  v_novo_mb := COALESCE(v_uso_mb, 0) + (COALESCE(p_bytes, 0)::numeric / 1048576);

  RETURN QUERY
  SELECT
    (v_limite_mb + v_extra_mb) <= 0 OR v_novo_mb <= (v_limite_mb + v_extra_mb),
    v_limite_mb,
    COALESCE(v_uso_mb, 0),
    COALESCE(v_extra_mb, 0);
END;
$$;

CREATE OR REPLACE FUNCTION public.registrar_uso_armazenamento(
  p_empresa_id uuid,
  p_bucket text,
  p_path text,
  p_nome text,
  p_tamanho_bytes bigint,
  p_recurso text DEFAULT 'storage_total_mb',
  p_mime_type text DEFAULT NULL,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_arquivo_id uuid;
  v_permitido boolean;
BEGIN
  PERFORM public.assert_acesso_empresa(p_empresa_id);

  SELECT vl.permitido INTO v_permitido
  FROM public.verificar_limite_armazenamento(p_empresa_id, p_tamanho_bytes, p_recurso) vl;

  IF NOT COALESCE(v_permitido, false) THEN
    INSERT INTO public.storage_eventos (empresa_id, tipo, detalhes, user_id)
    VALUES (
      p_empresa_id,
      'storage_blocked',
      jsonb_build_object(
        'bucket', p_bucket,
        'path', p_path,
        'tamanho_bytes', p_tamanho_bytes,
        'recurso', p_recurso
      ),
      auth.uid()
    );

    RAISE EXCEPTION 'Limite de armazenamento excedido para empresa %', p_empresa_id
      USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.storage_arquivos (
    empresa_id,
    bucket,
    path,
    nome,
    mime_type,
    tamanho_bytes,
    recurso,
    user_id,
    metadata
  )
  VALUES (
    p_empresa_id,
    p_bucket,
    p_path,
    p_nome,
    p_mime_type,
    p_tamanho_bytes,
    p_recurso,
    auth.uid(),
    p_metadata
  )
  ON CONFLICT (empresa_id, bucket, path)
  DO UPDATE SET
    nome = EXCLUDED.nome,
    mime_type = EXCLUDED.mime_type,
    tamanho_bytes = EXCLUDED.tamanho_bytes,
    recurso = EXCLUDED.recurso,
    user_id = EXCLUDED.user_id,
    metadata = EXCLUDED.metadata,
    excluido_em = NULL,
    updated_at = now()
  RETURNING id INTO v_arquivo_id;

  INSERT INTO public.storage_eventos (empresa_id, arquivo_id, tipo, detalhes, user_id)
  VALUES (
    p_empresa_id,
    v_arquivo_id,
    'storage_upload',
    jsonb_build_object('bucket', p_bucket, 'path', p_path, 'tamanho_bytes', p_tamanho_bytes),
    auth.uid()
  );

  RETURN v_arquivo_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.marcar_arquivo_excluido(
  p_arquivo_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_empresa_id uuid;
BEGIN
  SELECT sa.empresa_id INTO v_empresa_id
  FROM public.storage_arquivos sa
  WHERE sa.id = p_arquivo_id;

  IF v_empresa_id IS NULL THEN
    RETURN false;
  END IF;

  PERFORM public.assert_acesso_empresa(v_empresa_id);

  UPDATE public.storage_arquivos
  SET excluido_em = now(), updated_at = now()
  WHERE id = p_arquivo_id
    AND excluido_em IS NULL;

  IF FOUND THEN
    INSERT INTO public.storage_eventos (empresa_id, arquivo_id, tipo, detalhes, user_id)
    VALUES (v_empresa_id, p_arquivo_id, 'storage_delete', '{}'::jsonb, auth.uid());
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

CREATE OR REPLACE FUNCTION public.liberar_armazenamento_extra(
  p_empresa_id uuid,
  p_quantidade_mb numeric,
  p_recurso text DEFAULT 'storage_total_mb',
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
    PERFORM public.assert_acesso_empresa(p_empresa_id);
  END IF;

  IF p_quantidade_mb <= 0 THEN
    RAISE EXCEPTION 'quantidade_mb deve ser positiva';
  END IF;

  INSERT INTO public.empresa_armazenamento_extra (
    empresa_id,
    recurso,
    quantidade_mb,
    origem,
    transacao_id,
    metadata
  )
  VALUES (
    p_empresa_id,
    p_recurso,
    p_quantidade_mb,
    p_origem,
    p_transacao_id,
    p_metadata
  )
  RETURNING id INTO v_id;

  INSERT INTO public.storage_eventos (empresa_id, tipo, detalhes, user_id)
  VALUES (
    p_empresa_id,
    'storage_extra_liberado',
    jsonb_build_object(
      'quantidade_mb', p_quantidade_mb,
      'recurso', p_recurso,
      'origem', p_origem,
      'pacote_id', v_id
    ),
    auth.uid()
  );

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.recalcular_armazenamento_empresa(
  p_empresa_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  PERFORM public.assert_acesso_empresa(p_empresa_id);

  SELECT jsonb_build_object(
    'empresa_id', p_empresa_id,
    'recursos',
    jsonb_agg(
      jsonb_build_object(
        'recurso', r.recurso,
        'uso_mb', r.uso_mb,
        'arquivos_ativos', r.arquivos_ativos
      )
    )
  )
  INTO v_result
  FROM (
    SELECT
      sa.recurso,
      round(COALESCE(sum(sa.tamanho_bytes), 0)::numeric / 1048576, 2) AS uso_mb,
      count(*)::integer AS arquivos_ativos
    FROM public.storage_arquivos sa
    WHERE sa.empresa_id = p_empresa_id
      AND sa.excluido_em IS NULL
    GROUP BY sa.recurso
  ) r;

  INSERT INTO public.storage_eventos (empresa_id, tipo, detalhes, user_id)
  VALUES (p_empresa_id, 'storage_recalculo', COALESCE(v_result, '{}'::jsonb), auth.uid());

  RETURN COALESCE(v_result, jsonb_build_object('empresa_id', p_empresa_id, 'recursos', '[]'::jsonb));
END;
$$;

-- Seeds opcionais de chaves de limite (somente se plano existir — ignorado em banco vazio)
INSERT INTO public.plano_limites (plano_id, recurso, quantidade, unidade)
SELECT p.id, v.recurso, 0, 'mb'
FROM public.planos p
CROSS JOIN (
  VALUES
    ('storage_total_mb'),
    ('storage_documents_mb'),
    ('storage_attachments_mb'),
    ('storage_reports_mb'),
    ('storage_imports_mb'),
    ('storage_exports_mb'),
    ('storage_backups_mb'),
    ('max_file_size_mb'),
    ('max_files_count'),
    ('monthly_upload_mb')
) AS v(recurso)
ON CONFLICT (plano_id, recurso) DO NOTHING;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

ALTER TABLE public.empresa_armazenamento_extra ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_arquivos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_eventos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS empresa_armazenamento_extra_select ON public.empresa_armazenamento_extra;
CREATE POLICY empresa_armazenamento_extra_select ON public.empresa_armazenamento_extra
  FOR SELECT TO authenticated
  USING (public.usuario_tem_acesso_empresa(empresa_id));

DROP POLICY IF EXISTS empresa_armazenamento_extra_manage ON public.empresa_armazenamento_extra;
CREATE POLICY empresa_armazenamento_extra_manage ON public.empresa_armazenamento_extra
  FOR ALL TO authenticated
  USING (public.usuario_pode_admin_comercial())
  WITH CHECK (public.usuario_pode_admin_comercial());

DROP POLICY IF EXISTS storage_arquivos_select ON public.storage_arquivos;
CREATE POLICY storage_arquivos_select ON public.storage_arquivos
  FOR SELECT TO authenticated
  USING (public.usuario_tem_acesso_empresa(empresa_id));

DROP POLICY IF EXISTS storage_arquivos_insert ON public.storage_arquivos;
CREATE POLICY storage_arquivos_insert ON public.storage_arquivos
  FOR INSERT TO authenticated
  WITH CHECK (public.usuario_tem_acesso_empresa(empresa_id));

DROP POLICY IF EXISTS storage_arquivos_update ON public.storage_arquivos;
CREATE POLICY storage_arquivos_update ON public.storage_arquivos
  FOR UPDATE TO authenticated
  USING (public.usuario_tem_acesso_empresa(empresa_id));

DROP POLICY IF EXISTS storage_eventos_select ON public.storage_eventos;
CREATE POLICY storage_eventos_select ON public.storage_eventos
  FOR SELECT TO authenticated
  USING (public.usuario_tem_acesso_empresa(empresa_id));

DROP POLICY IF EXISTS storage_eventos_insert ON public.storage_eventos;
CREATE POLICY storage_eventos_insert ON public.storage_eventos
  FOR INSERT TO authenticated
  WITH CHECK (public.usuario_tem_acesso_empresa(empresa_id));

GRANT EXECUTE ON FUNCTION public.calcular_uso_armazenamento TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.verificar_limite_armazenamento TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.registrar_uso_armazenamento TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.marcar_arquivo_excluido TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.liberar_armazenamento_extra TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.recalcular_armazenamento_empresa TO authenticated, service_role;
