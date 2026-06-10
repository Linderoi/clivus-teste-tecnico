import type { SupabaseClient } from '@supabase/supabase-js';

export type AuditAction =
  | 'create'
  | 'update'
  | 'delete'
  | 'blocked_limit'
  | 'checkout_pending'
  | 'checkout_approved'
  | 'login'
  | 'logout'
  | 'mfa_enroll'
  | 'mfa_unenroll'
  | 'storage_upload'
  | 'storage_blocked'
  | 'storage_delete';

export interface AuditLogPayload {
  action: AuditAction;
  entity: string;
  entityId: string;
  metadata?: Record<string, unknown>;
  empresaId?: string;
}

interface AuditLogInsert {
  action: AuditAction;
  entity: string;
  entity_id: string;
  metadata: Record<string, unknown>;
  empresa_id: string | null;
}

type AuditSupabaseClient = Pick<SupabaseClient, 'from'>;

export async function logAction(
  supabase: AuditSupabaseClient | null | undefined,
  payload: AuditLogPayload,
): Promise<void> {
  if (!supabase) return;

  const row: AuditLogInsert = {
    action: payload.action,
    entity: payload.entity,
    entity_id: payload.entityId,
    metadata: payload.metadata ?? {},
    empresa_id: payload.empresaId ?? null,
  };

  await supabase.from('logs').insert(row);
}
