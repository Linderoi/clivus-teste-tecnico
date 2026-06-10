# Relatório de Correções Técnicas

## Correções desta rodada

- Contradições dos relatórios foram removidas.
- `any`, `as any` e `as unknown as` foram removidos dos arquivos listados anteriormente.
- Gateways ganharam estrutura multigateway com métodos, fallback, prioridade e roteamento.
- Transações passaram a registrar forma de pagamento, gateway resolvido, fallback e metadata tipada.
- Loja, Assinatura e Add-ons chamam `resolver_gateway_pagamento`.
- Textos que prometiam ativação imediata foram corrigidos.
- Landing passou a consumir formas de pagamento públicas via função SQL.
- Edge Function `alertas-operacionais` criada para futuro agendamento.
- Testes mínimos de validação brasileira criados em `src/lib/brasil.test.ts`.
- Auditoria de MFA adicionada na tela Conta.
- Script futuro `supabase:types` adicionado ao `package.json`.
- Camada comercial de armazenamento criada como limite, add-on, upsell/order bump estrutural e recurso auditável.
- Testes mínimos de helpers de armazenamento criados em `src/lib/storage.test.ts`.

## Ambiente real verificado

- `pwd`: `/Users/marcosleandro/Documents/Codex/2026-06-02/files-mentioned-by-the-user-clivus/clivus-source`
- `ls`: projeto contém `package.json`, `package-lock.json`, `bun.lockb`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.prettierrc`, `supabase/config.toml` e `src/integrations/supabase/types.ts`.
- `node -v`: `v24.14.0`
- `npm -v`: comando não encontrado.
- `pnpm -v`: comando não encontrado.
- `yarn -v`: comando não encontrado.
- `bun -v`: comando não encontrado.
- `corepack --version`: comando não encontrado.
- `supabase --version`: comando não encontrado.

## Lockfiles

- Existe `package-lock.json`.
- Existe `bun.lockb`.
- Não existe `pnpm-lock.yaml`.
- Não existe `yarn.lock`.

## Arquivos alterados/criados

- `.prettierrc`
- `package.json`
- `src/lib/brasil.ts`
- `src/lib/brasil.test.ts`
- `src/lib/payments.ts`
- `src/lib/storage.ts`
- `src/lib/storage.test.ts`
- `src/lib/i18n.ts`
- `src/components/forms/BrazilianInputs.tsx`
- `src/components/feedback/LoadingButton.tsx`
- `src/components/feedback/EmptyState.tsx`
- `src/components/AddonsSection.tsx`
- `src/pages/Agenda.tsx`
- `src/pages/Assinatura.tsx`
- `src/pages/BI.tsx`
- `src/pages/Conciliacao.tsx`
- `src/pages/Conta.tsx`
- `src/pages/Empresas.tsx`
- `src/pages/FluxoCaixa.tsx`
- `src/pages/Gateways.tsx`
- `src/pages/Investimentos.tsx`
- `src/pages/Landing.tsx`
- `src/pages/Loja.tsx`
- `src/pages/PlanoAddons.tsx`
- `src/pages/Planos.tsx`
- `src/pages/Pessoas.tsx`
- `src/pages/Planejamento.tsx`
- `src/pages/Regras.tsx`
- `src/pages/Usuarios.tsx`
- `src/App.tsx`
- `src/components/AppLayout.tsx`
- `src/integrations/supabase/types.ts`
- `supabase/functions/alertas-operacionais/index.ts`
- `supabase/migrations/20260602120000_commercial_saas_restructure.sql`
- `supabase/migrations/20260602133000_storage_commercial_limits.sql`

## Tipagem

Removidos usos técnicos de:

- `any`;
- `as any`;
- `as unknown as`;
- `@ts-ignore`;
- `@ts-expect-error`.

Resultado do comando `rg "\\bany\\b|as any|as unknown as|@ts-ignore|@ts-expect-error" src/lib src/components src/pages -n`:

- única ocorrência restante: texto de tradução `"You don't have any extras yet."`.

## Supabase types

Status correto:

- [~] atualização manual mínima feita para novas tabelas/enums/funções usadas no frontend.
- [ ] regeneração real via Supabase CLI não executada.

Motivo: `supabase` CLI não está instalada.

Comando futuro criado:

```bash
npm run supabase:types
```

## Migrations

Validação estática feita por inspeção e `rg`.

Pontos verificados:

- novas tabelas usam `empresa_id` quando têm escopo de tenant;
- RLS adicionada nas tabelas novas;
- índices adicionados para roteamento, eventos e tentativas;
- comparações com gateway `manual` usam `provider::text` para reduzir risco de enum recém-adicionado na mesma migration;
- triggers novos usam `DROP TRIGGER IF EXISTS` antes de criar;
- não foi aplicada em banco local/remoto por ausência de Supabase CLI.

## Armazenamento

Criado nesta rodada:

- `storage_arquivos` para metadados de arquivos por tenant;
- `storage_eventos` para auditoria técnica de upload, bloqueio e exclusão;
- campos de armazenamento em `plano_addons`, `upsells` e `order_bumps`;
- RPCs `calcular_uso_armazenamento`, `verificar_limite_armazenamento`, `registrar_uso_armazenamento`, `marcar_arquivo_excluido`, `liberar_armazenamento_extra` e `recalcular_armazenamento_empresa`;
- helpers `formatStorageMB`, `storageResourceLabel`, `storageQuantityLabel`, `isStorageResource` e `isStorageAddonResource`;
- UI em `Planos`, `PlanoAddons`, `AddonsSection`, `Assinatura`, `Loja` e `Landing`;
- metadata de checkout com `produto_tipo = armazenamento`, `quantidade_mb`, `unidade` e `recurso`.
- checagem explícita de permissão/tenant nas RPCs `SECURITY DEFINER` de armazenamento.

Status honesto:

- [~] estrutura criada;
- [~] bloqueio backend preparado por RPC;
- [~] frontend mostra/compra armazenamento;
- [!] migration não aplicada;
- [!] Supabase Storage/buckets reais não configurados;
- [!] liberação automática depende de gateway/webhook real;
- [!] testes não executados por ausência de package manager.

## Validações não executadas

- `npm install` não executável porque `npm` não existe.
- `npm ci` não executável.
- `bun install` não executável.
- `npm run format` não executável.
- `npm run lint` não executável.
- `npm run typecheck` não executável.
- `npm run build` não executável.
- `npm test` não executável.

## Git

`git status` não pôde ser usado porque o ambiente força um worktree interno do Codex:

`fatal: not a git repository: /nix/store/.../worktrees/dev-server`

## Pendências reais

- Instalar gerenciador de pacotes no ambiente.
- Instalar dependências.
- Rodar format/lint/typecheck/build/test.
- Aplicar migrations.
- Configurar Supabase Storage/buckets e conectar uploads reais à RPC `registrar_uso_armazenamento`.
- Regenerar Supabase types via CLI.
- Implementar adapters reais por gateway.
- Implementar handlers/webhooks reais por provedor.
- Deploy e agendamento da Edge Function de alertas.
- Validar runtime do MFA/TOTP no Supabase remoto.

## Atualização 2026-06-03 — Correções Multi-CNPJ

Arquivos técnicos criados ou ajustados:

- `src/lib/multiEmpresa.ts`;
- `src/lib/multiEmpresa.test.ts`;
- `src/lib/commercialResources.ts`;
- `src/components/AppLayout.tsx`;
- `src/pages/Index.tsx`;
- `src/pages/FluxoCaixa.tsx`;
- `src/pages/DRE.tsx`;
- `src/pages/BI.tsx`;
- `src/pages/Lancamentos.tsx`;
- `src/pages/Empresas.tsx`;
- `src/pages/Planos.tsx`;
- `src/pages/PlanoAddons.tsx`;
- `src/components/AddonsSection.tsx`;
- `src/pages/Landing.tsx`;
- `src/lib/payments.ts`;
- `src/integrations/supabase/types.ts`;
- `supabase/migrations/20260603100000_multi_cnpj_commercial_limits.sql`.

Correções aplicadas:

- filtro global multiempresa com seleção múltipla;
- consultas financeiras principais usando `.in('empresa_id', ids)` para escopo selecionado;
- metadata de checkout passa a aceitar `cnpj_extra` e `empresa_extra`;
- cadastro de empresa valida limite antes de inserir;
- duplicidade de CPF/CNPJ no ambiente do usuário é bloqueada no frontend;
- vínculo `usuarios_empresas` é criado após nova empresa;
- warnings `react-hooks/exhaustive-deps` das páginas alteradas foram corrigidos;
- vulnerabilidades npm reduziram de 17 para 3 com `npm audit fix` sem `--force`;
- peer dependency `date-fns`/`react-day-picker` foi saneada alinhando `date-fns` para `^3.6.0`.

Pendências reais:

- 11 warnings `react-refresh/only-export-components` permanecem por exports mistos em componentes/contextos compartilhados;
- 3 vulnerabilidades npm permanecem porque exigem `npm audit fix --force` com upgrades breaking de Vite/Vitest;
- Browserslist não pôde ser atualizado porque a ferramenta tentou usar `bun`, ausente no ambiente;
- migration e RPC de CNPJ extra não foram aplicadas em banco real;
- Supabase types não foram regenerados via CLI.

## Status Final de Aceite

Data: 2026-06-03.

Comandos finais:

- [x] `npm run format` passou;
- [x] `npm run lint` passou sem erros;
- [x] `npm run typecheck` passou;
- [x] `npm run build` passou;
- [x] `npm test` passou.

Correções técnicas aceitas:

- [x] erros de lint anteriores corrigidos;
- [x] erros de typecheck anteriores corrigidos;
- [x] testes de dados brasileiros, armazenamento e multiempresa passando;
- [x] `date-fns` alinhado para versão compatível com `react-day-picker`;
- [~] vulnerabilidades npm reduzidas de 17 para 3.

Permanecem documentados:

- [~] 11 warnings `react-refresh/only-export-components`;
- [~] 3 vulnerabilidades dependentes de upgrade breaking de Vite/Vitest;
- [~] chunk grande no build;
- [~] Browserslist desatualizado;
- [!] migrations não aplicadas por falta de ambiente/credencial;
- [!] Supabase types não regenerados por falta de token;
- [!] runtime/browser não validado com banco real.

Conclusão:

- Nenhum erro técnico local bloqueante permanece nos comandos obrigatórios.
- Pendências restantes são de ambiente, credencial, runtime ou upgrades breaking deliberadamente não forçados.
