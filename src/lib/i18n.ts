export type Language = 'pt' | 'en';

export type TranslationKey =
  | 'app.name'
  | 'app.tagline'
  | 'common.save'
  | 'common.cancel'
  | 'common.loading'
  | 'common.error'
  | 'common.comingSoon'
  | 'empresa.label'
  | 'empresa.consolidated'
  | 'empresa.single'
  | 'extras.empty'
  | 'extras.title'
  | 'addons.empty'
  | 'addons.title'
  | 'storage.label'
  | 'payment.pix'
  | 'payment.credit_card'
  | 'payment.boleto'
  | 'checkout.pending'
  | 'checkout.approved'
  | 'auth.login'
  | 'auth.logout'
  | 'auth.email'
  | 'auth.password'
  | 'filter.empresas'
  | 'filter.clear'
  | 'filter.all'
  | 'scope.all'
  | 'scope.single'
  | 'scope.multiple'
  | 'landing.cta'
  | 'notFound.title'
  | 'notFound.description'
  | 'notFound.back'
  | 'nav.section.finance'
  | 'nav.dashboard'
  | 'nav.lancamentos'
  | 'nav.fluxo'
  | 'nav.dre'
  | 'nav.bi'
  | 'nav.contasPagar'
  | 'nav.contasReceber'
  | 'nav.conciliacao'
  | 'nav.investimentos'
  | 'nav.section.cadastros'
  | 'nav.empresas'
  | 'nav.pessoas'
  | 'nav.produtos'
  | 'nav.projetos'
  | 'nav.tarefas'
  | 'nav.funcionarios'
  | 'nav.section.operacional'
  | 'nav.agenda'
  | 'nav.planejamento'
  | 'nav.alertas'
  | 'nav.regras'
  | 'nav.section.comercial'
  | 'nav.assinatura'
  | 'nav.loja'
  | 'nav.planos'
  | 'nav.addons'
  | 'nav.gateways'
  | 'nav.section.admin'
  | 'nav.usuarios'
  | 'nav.conta';

type TranslationDictionary = Record<TranslationKey, string>;

const translations: Record<Language, TranslationDictionary> = {
  pt: {
    'app.name': 'CLIVUS',
    'app.tagline': 'Múltiplos CNPJs. Um financeiro integrado.',
    'common.save': 'Salvar',
    'common.cancel': 'Cancelar',
    'common.loading': 'Carregando...',
    'common.error': 'Ocorreu um erro.',
    'common.comingSoon': 'Em breve.',
    'empresa.label': 'Empresa',
    'empresa.consolidated': 'Visão consolidada',
    'empresa.single': 'Empresa selecionada',
    'extras.empty': 'Você ainda não possui extras.',
    'extras.title': 'Recursos extras',
    'addons.empty': 'Você ainda não possui extras.',
    'addons.title': 'Add-ons',
    'storage.label': 'Armazenamento',
    'payment.pix': 'PIX',
    'payment.credit_card': 'Cartão de crédito',
    'payment.boleto': 'Boleto',
    'checkout.pending': 'Pagamento pendente',
    'checkout.approved': 'Pagamento aprovado',
    'auth.login': 'Entrar',
    'auth.logout': 'Sair',
    'auth.email': 'E-mail',
    'auth.password': 'Senha',
    'filter.empresas': 'Empresas',
    'filter.clear': 'Limpar seleção',
    'filter.all': 'Todas as empresas',
    'scope.all': 'Todas as empresas',
    'scope.single': 'Empresa',
    'scope.multiple': 'Empresas selecionadas',
    'landing.cta': 'Acessar o sistema',
    'notFound.title': 'Página não encontrada',
    'notFound.description': 'O endereço acessado não existe ou foi movido.',
    'notFound.back': 'Voltar ao início',
    'nav.section.finance': 'Financeiro',
    'nav.dashboard': 'Dashboard',
    'nav.lancamentos': 'Lançamentos',
    'nav.fluxo': 'Fluxo de Caixa',
    'nav.dre': 'DRE',
    'nav.bi': 'BI',
    'nav.contasPagar': 'Contas a Pagar',
    'nav.contasReceber': 'Contas a Receber',
    'nav.conciliacao': 'Conciliação',
    'nav.investimentos': 'Investimentos',
    'nav.section.cadastros': 'Cadastros',
    'nav.empresas': 'Empresas',
    'nav.pessoas': 'Pessoas',
    'nav.produtos': 'Produtos',
    'nav.projetos': 'Projetos',
    'nav.tarefas': 'Tarefas',
    'nav.funcionarios': 'Funcionários',
    'nav.section.operacional': 'Operacional',
    'nav.agenda': 'Agenda',
    'nav.planejamento': 'Planejamento',
    'nav.alertas': 'Alertas',
    'nav.regras': 'Regras',
    'nav.section.comercial': 'Comercial',
    'nav.assinatura': 'Assinatura',
    'nav.loja': 'Loja',
    'nav.planos': 'Planos',
    'nav.addons': 'Add-ons',
    'nav.gateways': 'Gateways',
    'nav.section.admin': 'Administração',
    'nav.usuarios': 'Usuários',
    'nav.conta': 'Conta',
  },
  en: {
    'app.name': 'CLIVUS',
    'app.tagline': 'Multiple companies. One integrated finance stack.',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.loading': 'Loading...',
    'common.error': 'An error occurred.',
    'common.comingSoon': 'Coming soon.',
    'empresa.label': 'Company',
    'empresa.consolidated': 'Consolidated view',
    'empresa.single': 'Selected company',
    'extras.empty': "You don't have any extras yet.",
    'extras.title': 'Extra resources',
    'addons.empty': "You don't have any extras yet.",
    'addons.title': 'Add-ons',
    'storage.label': 'Storage',
    'payment.pix': 'PIX',
    'payment.credit_card': 'Credit card',
    'payment.boleto': 'Bank slip',
    'checkout.pending': 'Pending payment',
    'checkout.approved': 'Payment approved',
    'auth.login': 'Sign in',
    'auth.logout': 'Sign out',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'filter.empresas': 'Companies',
    'filter.clear': 'Clear selection',
    'filter.all': 'All companies',
    'scope.all': 'All companies',
    'scope.single': 'Company',
    'scope.multiple': 'Selected companies',
    'landing.cta': 'Access the platform',
    'notFound.title': 'Page not found',
    'notFound.description': 'The address you visited does not exist or was moved.',
    'notFound.back': 'Back to home',
    'nav.section.finance': 'Finance',
    'nav.dashboard': 'Dashboard',
    'nav.lancamentos': 'Entries',
    'nav.fluxo': 'Cash Flow',
    'nav.dre': 'Income Statement',
    'nav.bi': 'BI',
    'nav.contasPagar': 'Accounts Payable',
    'nav.contasReceber': 'Accounts Receivable',
    'nav.conciliacao': 'Reconciliation',
    'nav.investimentos': 'Investments',
    'nav.section.cadastros': 'Master Data',
    'nav.empresas': 'Companies',
    'nav.pessoas': 'People',
    'nav.produtos': 'Products',
    'nav.projetos': 'Projects',
    'nav.tarefas': 'Tasks',
    'nav.funcionarios': 'Employees',
    'nav.section.operacional': 'Operations',
    'nav.agenda': 'Calendar',
    'nav.planejamento': 'Planning',
    'nav.alertas': 'Alerts',
    'nav.regras': 'Rules',
    'nav.section.comercial': 'Commercial',
    'nav.assinatura': 'Subscription',
    'nav.loja': 'Store',
    'nav.planos': 'Plans',
    'nav.addons': 'Add-ons',
    'nav.gateways': 'Gateways',
    'nav.section.admin': 'Administration',
    'nav.usuarios': 'Users',
    'nav.conta': 'Account',
  },
};

export function t(key: TranslationKey, lang: Language = 'pt'): string {
  return translations[lang][key] ?? translations.pt[key] ?? key;
}

export function translate(lang: Language, key: TranslationKey): string {
  return t(key, lang);
}

export { translations };
