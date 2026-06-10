# CLIVUS

Plataforma SaaS de gestão financeira, operacional e comercial multi-CNPJ.

> Múltiplos CNPJs. Um financeiro integrado.

## Estrutura em camadas

```
Clivus_App/
├── documentacao/              # Documentação de entrega (MD, HTML, PDF)
├── src/
│   ├── components/            # Apresentação — UI reutilizável e layout
│   ├── contexts/              # Aplicação — estado global (auth, empresa, tema)
│   ├── hooks/                 # Aplicação — hooks de acesso e utilitários
│   ├── integrations/          # Infraestrutura — Supabase client e types
│   ├── lib/                   # Domínio — regras de negócio e validações
│   ├── pages/                 # Apresentação — telas e rotas
│   └── test/                  # Testes de integração/setup
└── supabase/
    ├── migrations/            # Infraestrutura — schema SQL
    └── functions/             # Infraestrutura — Edge Functions
```

## Pré-requisitos

- Node.js 18+
- npm
- Projeto Supabase (opcional para desenvolvimento local)

## Instalação

```bash
npm install
cp .env.example .env
npm run dev
```

## Scripts

```bash
npm run dev          # Servidor de desenvolvimento
npm run build        # Build de produção
npm run lint         # ESLint
npm run format       # Prettier
npm run typecheck    # TypeScript
npm test             # Vitest
npm run supabase:types  # Regenerar types (requer SUPABASE_ACCESS_TOKEN)
```

## Variáveis de ambiente

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PROJECT_ID=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

## Documentação

Consulte a pasta [`documentacao/`](documentacao/) para guias de usuário, desenvolvedor e relatórios técnicos.
