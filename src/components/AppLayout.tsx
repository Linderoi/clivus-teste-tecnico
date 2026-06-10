import { Moon, Sun } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useEmpresa } from '@/contexts/EmpresaContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import type { TranslationKey } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type NavItem = { to: string; labelKey: TranslationKey };

const navSections: { titleKey: TranslationKey; items: NavItem[] }[] = [
  {
    titleKey: 'nav.section.finance',
    items: [
      { to: '/dashboard', labelKey: 'nav.dashboard' },
      { to: '/lancamentos', labelKey: 'nav.lancamentos' },
      { to: '/fluxo-caixa', labelKey: 'nav.fluxo' },
      { to: '/dre', labelKey: 'nav.dre' },
      { to: '/bi', labelKey: 'nav.bi' },
      { to: '/contas-pagar', labelKey: 'nav.contasPagar' },
      { to: '/contas-receber', labelKey: 'nav.contasReceber' },
      { to: '/conciliacao', labelKey: 'nav.conciliacao' },
      { to: '/investimentos', labelKey: 'nav.investimentos' },
    ],
  },
  {
    titleKey: 'nav.section.cadastros',
    items: [
      { to: '/empresas', labelKey: 'nav.empresas' },
      { to: '/pessoas', labelKey: 'nav.pessoas' },
      { to: '/produtos', labelKey: 'nav.produtos' },
      { to: '/projetos', labelKey: 'nav.projetos' },
      { to: '/tarefas', labelKey: 'nav.tarefas' },
      { to: '/funcionarios', labelKey: 'nav.funcionarios' },
    ],
  },
  {
    titleKey: 'nav.section.operacional',
    items: [
      { to: '/agenda', labelKey: 'nav.agenda' },
      { to: '/planejamento', labelKey: 'nav.planejamento' },
      { to: '/alertas', labelKey: 'nav.alertas' },
      { to: '/regras', labelKey: 'nav.regras' },
    ],
  },
  {
    titleKey: 'nav.section.comercial',
    items: [
      { to: '/assinatura', labelKey: 'nav.assinatura' },
      { to: '/loja', labelKey: 'nav.loja' },
      { to: '/planos', labelKey: 'nav.planos' },
      { to: '/plano-addons', labelKey: 'nav.addons' },
      { to: '/gateways', labelKey: 'nav.gateways' },
    ],
  },
  {
    titleKey: 'nav.section.admin',
    items: [
      { to: '/usuarios', labelKey: 'nav.usuarios' },
      { to: '/conta', labelKey: 'nav.conta' },
    ],
  },
];

export function AppLayout() {
  const { t, language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { logout, user } = useAuth();
  const {
    empresas,
    empresaAtiva,
    empresasSelecionadas,
    toggleEmpresaSelecionada,
    clearEmpresasSelecionadas,
    setEmpresaAtiva,
  } = useEmpresa();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside className="flex w-64 shrink-0 flex-col border-r bg-card">
        <div className="space-y-1 p-4">
          <p className="text-lg font-semibold">{t('app.name')}</p>
          <p className="text-xs text-muted-foreground">{t('app.tagline')}</p>
        </div>
        <Separator />
        <div className="space-y-2 p-4">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {t('filter.empresas')}
          </p>
          <select
            className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm"
            value={empresaAtiva?.id ?? ''}
            onChange={(e) => setEmpresaAtiva(e.target.value)}
          >
            {empresas.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nome}
              </option>
            ))}
          </select>
          <div className="max-h-32 space-y-1 overflow-y-auto">
            {empresas.map((e) => (
              <label key={e.id} className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={empresasSelecionadas.includes(e.id)}
                  onChange={() => toggleEmpresaSelecionada(e.id)}
                />
                <span className="truncate">{e.nome}</span>
              </label>
            ))}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={clearEmpresasSelecionadas}
          >
            {t('filter.clear')}
          </Button>
          {empresasSelecionadas.length === 0 ? (
            <Badge variant="secondary" className="text-xs">
              {t('filter.all')}
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-xs">
              {empresasSelecionadas.length} selecionada(s)
            </Badge>
          )}
        </div>
        <Separator />
        <nav className="flex-1 space-y-4 overflow-y-auto p-4">
          {navSections.map((section) => (
            <div key={section.titleKey} className="space-y-1">
              <p className="text-xs font-medium uppercase text-muted-foreground">
                {t(section.titleKey)}
              </p>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-md px-2 py-1.5 text-sm hover:bg-accent',
                      isActive && 'bg-accent font-medium',
                    )
                  }
                >
                  {t(item.labelKey)}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="space-y-2 border-t p-4">
          <p className="truncate text-xs text-muted-foreground">
            {user?.email ?? 'demo@clivus.app'}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLanguage(language === 'pt' ? 'en' : 'pt')}
            >
              {language.toUpperCase()}
            </Button>
          </div>
          <Button variant="ghost" size="sm" className="w-full" onClick={() => void logout()}>
            {t('auth.logout')}
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}
