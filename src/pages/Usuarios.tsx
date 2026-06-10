import { PageContent } from '@/components/PageContent';
import { useAccess } from '@/hooks/useAccess';

export default function Usuarios() {
  const { role, can } = useAccess();

  return (
    <PageContent title="Usuários" description="Vínculos usuário-empresa, papéis e permissões.">
      <p className="text-sm">
        Papel atual: <strong>{role}</strong> · Gerenciar usuários:{' '}
        {can('usuarios.manage') ? 'sim' : 'não'}
      </p>
    </PageContent>
  );
}
