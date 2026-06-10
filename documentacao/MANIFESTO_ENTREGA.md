# CLIVUS — Manifesto da Entrega Completa

Esta pasta contém a documentação solicitada. O código-fonte está na raiz do repositório.

## Conteúdo

1. Documentação completa do usuário (MD, HTML, PDF)
2. Documentação completa do desenvolvedor (MD, HTML, PDF)
3. Sumário detalhado de módulos e funcionalidades (MD, HTML, PDF)
4. Relatórios técnicos finais (MD, HTML, PDF)
5. README comercial SaaS (MD, HTML, PDF)

## Estrutura do repositório

```
Clivus_App/
├── documentacao/          # Esta pasta — documentação de entrega
├── src/                   # Código-fonte (camadas)
│   ├── components/        # Apresentação
│   ├── contexts/          # Aplicação
│   ├── hooks/             # Aplicação
│   ├── integrations/      # Infraestrutura (Supabase)
│   ├── lib/               # Domínio
│   └── pages/             # Apresentação
├── supabase/
│   ├── migrations/        # Schema SQL
│   └── functions/         # Edge Functions
├── README.md
└── package.json
```

## Observação sobre o ZIP anterior

O arquivo `clivus-source-completo.zip` continha HTML de documentação (não código-fonte) e foi removido. O projeto completo está versionado diretamente no repositório.

## Validação local

```bash
npm install
npm run format
npm run lint
npm run typecheck
npm run build
npm test
```

## Pendências externas

- Migrations não aplicadas sem Docker/Supabase real
- Types Supabase não regenerados sem `SUPABASE_ACCESS_TOKEN`
- Gateways/webhooks/scheduler/MFA runtime dependem de ambiente e credenciais reais
