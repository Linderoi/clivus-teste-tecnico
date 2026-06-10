import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LoadingButton } from '@/components/feedback/LoadingButton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { isSupabaseConfigured } from '@/integrations/supabase/client';

const DEMO_EMAIL = 'demo@clivus.app';
const DEMO_PASSWORD = 'demo123';

export default function Auth() {
  const { t } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const entrarModoDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    navigate('/dashboard');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!isSupabaseConfigured()) {
      if (import.meta.env.DEV) {
        navigate('/dashboard');
      } else {
        setError('Supabase não configurado em produção. Configure as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.');
      }
      setLoading(false);
      return;
    }

    const result = await login(email, password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t('auth.login')}</CardTitle>
          <CardDescription>{t('app.tagline')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 rounded-md border bg-muted/40 p-3 text-sm text-muted-foreground">
            <strong className="text-foreground">Apresentação:</strong> para rodar sem Supabase local, use o modo demo.
            <br />Email: <code>{DEMO_EMAIL}</code> · Senha: <code>{DEMO_PASSWORD}</code>
          </div>

          <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <LoadingButton type="submit" className="w-full" loading={loading}>
              {t('auth.login')}
            </LoadingButton>
          </form>

          <button
            type="button"
            onClick={entrarModoDemo}
            className="mt-3 w-full rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Entrar em modo demo
          </button>

          <p className="mt-4 text-center text-sm">
            <Link to="/" className="text-primary hover:underline">
              {t('notFound.back')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
