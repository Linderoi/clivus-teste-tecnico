import { useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export type AppRole = 'owner' | 'admin' | 'financeiro' | 'operacional' | 'viewer';

const ROLE_PERMISSIONS: Record<AppRole, string[]> = {
  owner: ['*'],
  admin: ['empresas.manage', 'usuarios.manage', 'finance.read', 'finance.write', 'commercial.read'],
  financeiro: ['finance.read', 'finance.write'],
  operacional: ['operacional.read', 'operacional.write'],
  viewer: ['finance.read', 'operacional.read'],
};

function roleFromMetadata(user: ReturnType<typeof useAuth>['user']): AppRole {
  const meta = user?.app_metadata as Record<string, unknown> | undefined;
  const role = meta?.role;
  if (
    role === 'owner' ||
    role === 'admin' ||
    role === 'financeiro' ||
    role === 'operacional' ||
    role === 'viewer'
  ) {
    return role;
  }
  return 'admin';
}

export function useAccess() {
  const { user } = useAuth();
  const role = useMemo(() => roleFromMetadata(user), [user]);

  const can = useMemo(
    () =>
      (permission: string): boolean => {
        const allowed = ROLE_PERMISSIONS[role];
        return allowed.includes('*') || allowed.includes(permission);
      },
    [role],
  );

  return { role, can, isAuthenticated: Boolean(user) };
}
