import { PageContent } from '@/components/PageContent';
import { useAuth } from '@/contexts/AuthContext';

export default function Conta() {
  const { user } = useAuth();

  return (
    <PageContent
      title="Minha Conta"
      description="Perfil, segurança e preferências do usuário autenticado."
    >
      <p className="text-sm text-muted-foreground">{user?.email ?? 'Sessão demo'}</p>
    </PageContent>
  );
}
