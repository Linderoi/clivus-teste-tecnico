%PDF-1.4
%âãÏÓ
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [6 0 R 8 0 R 10 0 R 12 0 R 14 0 R 16 0 R] /Count 6 >>
endobj
3 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>
endobj
4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>
endobj
5 0 obj
<< /Length 3617 >>
stream
BT /F2 20 Tf 48 781.00 Td (Relatório de Reestruturação Comercial SaaS) Tj ET
BT /F2 15 Tf 48 744.00 Td (Status Correto) Tj ET
BT /F1 10.5 Tf 48 714.00 Td (Este relatório foi revisado para remover contradições. O sistema recebeu estrutura comercial) Tj ET
BT /F1 10.5 Tf 48 699.00 Td (e técnica importante, mas nem tudo está concluído ou validado em produção.) Tj ET
BT /F2 15 Tf 48 662.00 Td (Concluído no código) Tj ET
BT /F1 10.5 Tf 60 635.00 Td (- Validações brasileiras centralizadas em src/lib/brasil.ts.) Tj ET
BT /F1 10.5 Tf 60 620.00 Td (- Inputs reutilizáveis de CPF, CNPJ, CEP e telefone.) Tj ET
BT /F1 10.5 Tf 60 605.00 Td (- Empresas e Pessoas com normalização/validação de dados brasileiros.) Tj ET
BT /F1 10.5 Tf 60 590.00 Td (- Busca de CNPJ e CEP preparada com feedback e fallback manual.) Tj ET
BT /F1 10.5 Tf 60 575.00 Td (- Histórico financeiro real em Pessoas.) Tj ET
BT /F1 10.5 Tf 60 560.00 Td (- Página formal de Fluxo de Caixa com dados reais.) Tj ET
BT /F1 10.5 Tf 60 545.00 Td (- Loja, Assinatura e Add-ons registrando transação pendente, sem liberação falsa.) Tj ET
BT /F1 10.5 Tf 60 530.00 Td (- Landing page consumindo planos, limites e funcionalidades do banco.) Tj ET
BT /F1 10.5 Tf 60 515.00 Td (- Landing page filtrando planos ativos, públicos e exibir_site != false.) Tj ET
BT /F1 10.5 Tf 60 500.00 Td (- Landing page exibindo ciclos somente quando há plano/preço compatível.) Tj ET
BT /F1 10.5 Tf 60 485.00 Td (- Estrutura multigateway em migration.) Tj ET
BT /F1 10.5 Tf 60 470.00 Td (- Tela de Gateways ampliada para métodos suportados, fallback e regras de roteamento.) Tj ET
BT /F1 10.5 Tf 60 455.00 Td (- Função SQL resolver_gateway_pagamento preparada para roteamento.) Tj ET
BT /F1 10.5 Tf 60 440.00 Td (- Edge Function alertas-operacionais criada para execução por cron externo.) Tj ET
BT /F1 10.5 Tf 60 425.00 Td (- Fluxo Supabase MFA/TOTP auditado na tela Conta.) Tj ET
BT /F1 10.5 Tf 60 410.00 Td (- Auditoria adicionada para ativação e remoção de MFA.) Tj ET
BT /F1 10.5 Tf 60 395.00 Td (- Prettier configurado.) Tj ET
BT /F1 10.5 Tf 60 380.00 Td (- Testes mínimos criados para validações brasileiras.) Tj ET
BT /F2 15 Tf 48 343.00 Td (Parcialmente concluído) Tj ET
BT /F1 10.5 Tf 60 316.00 Td (- Checkout: registra transações pendentes com forma de pagamento e gateway resolvido,) Tj ET
BT /F1 10.5 Tf 60 301.00 Td (mas não cria cobrança real no provedor.) Tj ET
BT /F1 10.5 Tf 60 286.00 Td (- Multigateway: estrutura, tela e resolução foram preparadas; processamento real por) Tj ET
BT /F1 10.5 Tf 60 271.00 Td (adapters/webhooks ainda depende de implementação e credenciais.) Tj ET
BT /F1 10.5 Tf 60 256.00 Td (- Webhooks: tabelas e modelo normalizado foram preparados, mas handlers reais por) Tj ET
BT /F1 10.5 Tf 60 241.00 Td (provedor não foram implantados.) Tj ET
BT /F1 10.5 Tf 60 226.00 Td (- Scheduler: Edge Function criada, mas não implantada nem agendada.) Tj ET
BT /F1 10.5 Tf 60 211.00 Td (- Supabase types: atualização manual mínima feita; regeneração real via CLI não) Tj ET
BT /F1 10.5 Tf 60 196.00 Td (executada.) Tj ET
BT /F1 10.5 Tf 60 181.00 Td (- MFA/2FA: tela Supabase TOTP existe e foi auditada, mas não foi validada em execução) Tj ET
BT /F1 10.5 Tf 60 166.00 Td (porque build/testes não rodaram.) Tj ET
BT /F2 15 Tf 48 129.00 Td (Pendente por dependência externa) Tj ET
BT /F1 10.5 Tf 60 102.00 Td (- Credenciais reais de gateways.) Tj ET
BT /F1 10.5 Tf 60 87.00 Td (- Webhook secrets dos provedores.) Tj ET
BT /F1 10.5 Tf 60 72.00 Td (- Deploy de Edge Functions.) Tj ET
BT /F1 10.5 Tf 60 57.00 Td (- Configuração real de cron/scheduler.) Tj ET
endstream
endobj
6 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 5 0 R >>
endobj
7 0 obj
<< /Length 2421 >>
stream
BT /F1 10.5 Tf 60 796.00 Td (- Confirmação de que Supabase MFA está habilitado no projeto remoto.) Tj ET
BT /F1 10.5 Tf 60 781.00 Td (- Aplicação das migrations no Supabase.) Tj ET
BT /F2 15 Tf 48 744.00 Td (Não validado por limitação de ambiente) Tj ET
BT /F1 10.5 Tf 60 717.00 Td (- Instalação de dependências.) Tj ET
BT /F1 10.5 Tf 60 702.00 Td (- npm run format.) Tj ET
BT /F1 10.5 Tf 60 687.00 Td (- npm run lint.) Tj ET
BT /F1 10.5 Tf 60 672.00 Td (- npm run typecheck.) Tj ET
BT /F1 10.5 Tf 60 657.00 Td (- npm run build.) Tj ET
BT /F1 10.5 Tf 60 642.00 Td (- npm test.) Tj ET
BT /F1 10.5 Tf 60 627.00 Td (- Regeneração real de Supabase types.) Tj ET
BT /F1 10.5 Tf 48 597.00 Td (Motivo: há Node disponível, mas não há npm, pnpm, yarn, bun, corepack nem Supabase CLI no) Tj ET
BT /F1 10.5 Tf 48 582.00 Td (ambiente.) Tj ET
BT /F2 15 Tf 48 545.00 Td (Gateway e checkout) Tj ET
BT /F1 10.5 Tf 48 515.00 Td (O checkout não é "real completo". O estado correto é:) Tj ET
BT /F1 10.5 Tf 60 488.00 Td (- [x] registra solicitação/transação pendente;) Tj ET
BT /F1 10.5 Tf 60 473.00 Td (- [x] não libera recurso sem confirmação;) Tj ET
BT /F1 10.5 Tf 60 458.00 Td (- [x] grava forma de pagamento;) Tj ET
BT /F1 10.5 Tf 60 443.00 Td (- [x] resolve gateway por regra quando migrations estiverem aplicadas;) Tj ET
BT /F1 10.5 Tf 60 428.00 Td (- [~] suporta fallback em estrutura;) Tj ET
BT /F1 10.5 Tf 60 413.00 Td (- [ ] cria cobrança real no gateway;) Tj ET
BT /F1 10.5 Tf 60 398.00 Td (- [ ] recebe webhook real;) Tj ET
BT /F1 10.5 Tf 60 383.00 Td (- [ ] ativa plano/add-on/upsell/order bump após webhook confirmado.) Tj ET
BT /F2 15 Tf 48 346.00 Td (Ordem de roteamento multigateway) Tj ET
BT /F1 10.5 Tf 48 316.00 Td (A função resolver_gateway_pagamento segue esta ordem:) Tj ET
BT /F1 10.5 Tf 48 286.00 Td (1. tenant;) Tj ET
BT /F1 10.5 Tf 48 268.00 Td (2. plano;) Tj ET
BT /F1 10.5 Tf 48 250.00 Td (3. ciclo;) Tj ET
BT /F1 10.5 Tf 48 232.00 Td (4. produto;) Tj ET
BT /F1 10.5 Tf 48 214.00 Td (5. forma de pagamento;) Tj ET
BT /F1 10.5 Tf 48 196.00 Td (6. regra global;) Tj ET
BT /F1 10.5 Tf 48 178.00 Td (7. fallback.) Tj ET
BT /F2 15 Tf 48 141.00 Td (Scheduler de alertas) Tj ET
BT /F1 10.5 Tf 48 111.00 Td (Existe função SQL gerar_alertas_operacionais e Edge Function alertas-operacionais. O) Tj ET
BT /F1 10.5 Tf 48 96.00 Td (scheduler real ainda não está configurado.) Tj ET
BT /F2 15 Tf 48 59.00 Td (MFA/2FA) Tj ET
endstream
endobj
8 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 7 0 R >>
endobj
9 0 obj
<< /Length 3188 >>
stream
BT /F1 10.5 Tf 48 796.00 Td (O projeto usa Supabase Auth. A tela Conta contém fluxo TOTP real \(enroll, challenge, verify,) Tj ET
BT /F1 10.5 Tf 48 781.00 Td (unenroll\) e agora registra auditoria. Status: implementado no código, não validado em) Tj ET
BT /F1 10.5 Tf 48 766.00 Td (runtime.) Tj ET
BT /F2 15 Tf 48 729.00 Td (any) Tj ET
BT /F1 10.5 Tf 48 699.00 Td (Não há mais any, as any, as unknown as, @ts-ignore ou @ts-expect-error técnico em src/lib,) Tj ET
BT /F1 10.5 Tf 48 684.00 Td (src/components e src/pages. A única ocorrência textual de any é uma frase de tradução em) Tj ET
BT /F1 10.5 Tf 48 669.00 Td (inglês.) Tj ET
BT /F2 15 Tf 48 632.00 Td (Armazenamento, Limites e Pacotes Extras) Tj ET
BT /F2 12 Tf 48 595.00 Td (Concluído no código/migration) Tj ET
BT /F1 10.5 Tf 60 568.00 Td (- Criada a migration supabase/migrations/20260602133000_storage_commercial_limits.sql.) Tj ET
BT /F1 10.5 Tf 60 553.00 Td (- plano_limites agora comporta limites de armazenamento por chaves comerciais:) Tj ET
BT /F1 10.5 Tf 48 535.00 Td (- storage_total_mb;) Tj ET
BT /F1 10.5 Tf 48 517.00 Td (- storage_documents_mb;) Tj ET
BT /F1 10.5 Tf 48 499.00 Td (- storage_attachments_mb;) Tj ET
BT /F1 10.5 Tf 48 481.00 Td (- storage_reports_mb;) Tj ET
BT /F1 10.5 Tf 48 463.00 Td (- storage_imports_mb;) Tj ET
BT /F1 10.5 Tf 48 445.00 Td (- storage_exports_mb;) Tj ET
BT /F1 10.5 Tf 48 427.00 Td (- storage_backups_mb;) Tj ET
BT /F1 10.5 Tf 48 409.00 Td (- max_file_size_mb;) Tj ET
BT /F1 10.5 Tf 48 391.00 Td (- max_files_count;) Tj ET
BT /F1 10.5 Tf 48 373.00 Td (- monthly_upload_mb.) Tj ET
BT /F1 10.5 Tf 60 358.00 Td (- Criadas tabelas storage_arquivos e storage_eventos.) Tj ET
BT /F1 10.5 Tf 60 343.00 Td (- Criadas RPCs de cálculo, validação, registro, exclusão lógica, liberação manual e) Tj ET
BT /F1 10.5 Tf 60 328.00 Td (recálculo de armazenamento.) Tj ET
BT /F1 10.5 Tf 60 313.00 Td (- RPCs SECURITY DEFINER de armazenamento possuem checagem explícita de) Tj ET
BT /F1 10.5 Tf 60 298.00 Td (permissão/tenant.) Tj ET
BT /F1 10.5 Tf 60 283.00 Td (- plano_addons, upsells e order_bumps receberam campos para armazenamento.) Tj ET
BT /F1 10.5 Tf 60 268.00 Td (- Telas Planos, PlanoAddons, Assinatura, Loja, Landing e AddonsSection foram ajustadas) Tj ET
BT /F1 10.5 Tf 60 253.00 Td (para exibir ou vender armazenamento extra.) Tj ET
BT /F1 10.5 Tf 60 238.00 Td (- Checkout/multigateway aceita produto_tipo = armazenamento com quantidade_mb, unidade) Tj ET
BT /F1 10.5 Tf 60 223.00 Td (e recurso.) Tj ET
BT /F1 10.5 Tf 60 208.00 Td (- Criado teste unitário de helpers em src/lib/storage.test.ts.) Tj ET
BT /F2 12 Tf 48 171.00 Td (Parcial) Tj ET
BT /F1 10.5 Tf 60 144.00 Td (- A validação real de upload existe como RPC, mas depende da migration aplicada e de) Tj ET
BT /F1 10.5 Tf 60 129.00 Td (os fluxos de upload chamarem registrar_uso_armazenamento.) Tj ET
BT /F1 10.5 Tf 60 114.00 Td (- "Meu Plano" lê o uso por verificar_limite_armazenamento, mas não foi validado em) Tj ET
BT /F1 10.5 Tf 60 99.00 Td (runtime.) Tj ET
BT /F1 10.5 Tf 60 84.00 Td (- Landing exibe armazenamento de plano_limites sem preço/quantidade hardcoded.) Tj ET
BT /F2 12 Tf 48 47.00 Td (Pendente/bloqueado) Tj ET
endstream
endobj
10 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 9 0 R >>
endobj
11 0 obj
<< /Length 3977 >>
stream
BT /F1 10.5 Tf 60 796.00 Td (- Migration não aplicada neste ambiente.) Tj ET
BT /F1 10.5 Tf 60 781.00 Td (- Supabase Storage/buckets reais não configurados/validados.) Tj ET
BT /F1 10.5 Tf 60 766.00 Td (- Liberação automática de pacote comprado depende de gateway/webhook real ou aprovação) Tj ET
BT /F1 10.5 Tf 60 751.00 Td (administrativa.) Tj ET
BT /F1 10.5 Tf 60 736.00 Td (- Testes, typecheck e build não executados por ausência de package manager.) Tj ET
BT /F2 15 Tf 48 699.00 Td (Checklist Final Honesto) Tj ET
BT /F1 10.5 Tf 60 672.00 Td (- [ ] Gateway real conectado.) Tj ET
BT /F1 10.5 Tf 60 657.00 Td (- [~] Estrutura multigateway criada.) Tj ET
BT /F1 10.5 Tf 60 642.00 Td (- [~] Gateways múltiplos configuráveis.) Tj ET
BT /F1 10.5 Tf 60 627.00 Td (- [~] Gateway por PIX configurável.) Tj ET
BT /F1 10.5 Tf 60 612.00 Td (- [~] Gateway por cartão configurável.) Tj ET
BT /F1 10.5 Tf 60 597.00 Td (- [~] Gateway por boleto configurável.) Tj ET
BT /F1 10.5 Tf 60 582.00 Td (- [~] Gateway por recorrência configurável.) Tj ET
BT /F1 10.5 Tf 60 567.00 Td (- [~] Gateway por pagamento vitalício configurável.) Tj ET
BT /F1 10.5 Tf 60 552.00 Td (- [~] Gateway por plano configurável.) Tj ET
BT /F1 10.5 Tf 60 537.00 Td (- [~] Gateway por ciclo configurável.) Tj ET
BT /F1 10.5 Tf 60 522.00 Td (- [~] Gateway por tenant configurável.) Tj ET
BT /F1 10.5 Tf 60 507.00 Td (- [~] Gateway fallback configurável.) Tj ET
BT /F1 10.5 Tf 60 492.00 Td (- [ ] Webhook de pagamento funcionando.) Tj ET
BT /F1 10.5 Tf 60 477.00 Td (- [~] Webhooks normalizados por gateway.) Tj ET
BT /F1 10.5 Tf 60 462.00 Td (- [x] Checkout sem simulação enganosa.) Tj ET
BT /F1 10.5 Tf 60 447.00 Td (- [~] Checkout escolhendo gateway conforme forma de pagamento.) Tj ET
BT /F1 10.5 Tf 60 432.00 Td (- [x] PIX não libera antes da confirmação.) Tj ET
BT /F1 10.5 Tf 60 417.00 Td (- [x] Cartão não libera antes da aprovação.) Tj ET
BT /F1 10.5 Tf 60 402.00 Td (- [x] Boleto não libera antes da compensação.) Tj ET
BT /F1 10.5 Tf 60 387.00 Td (- [ ] Scheduler real configurado.) Tj ET
BT /F1 10.5 Tf 60 372.00 Td (- [~] Alertas automáticos preparados, mas não agendados.) Tj ET
BT /F1 10.5 Tf 60 357.00 Td (- [~] MFA/2FA implementado no código, não validado em runtime.) Tj ET
BT /F1 10.5 Tf 60 342.00 Td (- [!] Supabase types atualizados manualmente; regeneração real bloqueada por ausência) Tj ET
BT /F1 10.5 Tf 60 327.00 Td (da CLI.) Tj ET
BT /F1 10.5 Tf 60 312.00 Td (- [!] npm/pnpm/yarn/bun indisponível.) Tj ET
BT /F1 10.5 Tf 60 297.00 Td (- [!] Dependências não instaladas.) Tj ET
BT /F1 10.5 Tf 60 282.00 Td (- [!] npm run format não executado.) Tj ET
BT /F1 10.5 Tf 60 267.00 Td (- [!] npm run lint não executado.) Tj ET
BT /F1 10.5 Tf 60 252.00 Td (- [!] npm run typecheck não executado.) Tj ET
BT /F1 10.5 Tf 60 237.00 Td (- [!] npm run build não executado.) Tj ET
BT /F1 10.5 Tf 60 222.00 Td (- [x] any indevidos removidos dos arquivos de aplicação auditados.) Tj ET
BT /F1 10.5 Tf 60 207.00 Td (- [~] Site de vendas dinâmico ajustado, não validado por build.) Tj ET
BT /F1 10.5 Tf 60 192.00 Td (- [~] Planos mensal/trimestral/semestral/anual/vitalício refletidos por dados, não) Tj ET
BT /F1 10.5 Tf 60 177.00 Td (validado por build.) Tj ET
BT /F1 10.5 Tf 60 162.00 Td (- [~] Checkout recebendo plano/ciclo/preço exibido, não validado por build.) Tj ET
BT /F1 10.5 Tf 60 147.00 Td (- [~] Planos possuem limite de armazenamento configurável.) Tj ET
BT /F1 10.5 Tf 60 132.00 Td (- [~] Módulos/funcionalidades possuem limite de armazenamento representável por) Tj ET
BT /F1 10.5 Tf 60 117.00 Td (recurso.) Tj ET
BT /F1 10.5 Tf 60 102.00 Td (- [~] Armazenamento é tratado como recurso quantificável.) Tj ET
BT /F1 10.5 Tf 60 87.00 Td (- [~] Backend valida limite de armazenamento por RPC antes de registrar arquivo, não) Tj ET
BT /F1 10.5 Tf 60 72.00 Td (validado em banco.) Tj ET
BT /F1 10.5 Tf 60 57.00 Td (- [~] Frontend exibe uso atual de armazenamento em "Meu Plano", não validado em) Tj ET
endstream
endobj
12 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 11 0 R >>
endobj
13 0 obj
<< /Length 4200 >>
stream
BT /F1 10.5 Tf 60 796.00 Td (runtime.) Tj ET
BT /F1 10.5 Tf 60 781.00 Td (- [~] Cliente consegue solicitar contratação de armazenamento extra como transação) Tj ET
BT /F1 10.5 Tf 60 766.00 Td (pendente.) Tj ET
BT /F1 10.5 Tf 60 751.00 Td (- [~] Armazenamento extra pode ser mensal/trimestral/semestral/anual/vitalício no) Tj ET
BT /F1 10.5 Tf 60 736.00 Td (cadastro.) Tj ET
BT /F1 10.5 Tf 60 721.00 Td (- [~] Armazenamento extra pode ser vendido como add-on/upsell/order bump) Tj ET
BT /F1 10.5 Tf 60 706.00 Td (estruturalmente.) Tj ET
BT /F1 10.5 Tf 60 691.00 Td (- [~] Site de vendas reflete armazenamento configurado em plano_limites.) Tj ET
BT /F1 10.5 Tf 60 676.00 Td (- [~] Checkout recebe armazenamento extra com metadata tipada, não validado por build.) Tj ET
BT /F1 10.5 Tf 60 661.00 Td (- [~] Sistema alerta visualmente proximidade de limite em "Meu Plano".) Tj ET
BT /F1 10.5 Tf 60 646.00 Td (- [~] Sistema bloqueia registro de arquivo por limite via RPC, pendente de migration) Tj ET
BT /F1 10.5 Tf 60 631.00 Td (aplicada.) Tj ET
BT /F1 10.5 Tf 60 616.00 Td (- [~] Auditoria registra eventos de armazenamento via storage_eventos/logs, pendente) Tj ET
BT /F1 10.5 Tf 60 601.00 Td (de migration aplicada.) Tj ET
BT /F1 10.5 Tf 60 586.00 Td (- [~] CPF/CNPJ/telefone/e-mail/CEP validados no frontend e preparados no backend via) Tj ET
BT /F1 10.5 Tf 60 571.00 Td (migration/schemas.) Tj ET
BT /F1 10.5 Tf 60 556.00 Td (- [~] Busca CNPJ preparada; depende de disponibilidade BrasilAPI em runtime.) Tj ET
BT /F1 10.5 Tf 60 541.00 Td (- [~] Busca CEP preparada; depende de disponibilidade ViaCEP em runtime.) Tj ET
BT /F1 10.5 Tf 60 526.00 Td (- [~] SuperAdmin configura planos/módulos/funcionalidades/limites/anúncios/upsells e) Tj ET
BT /F1 10.5 Tf 60 511.00 Td (gateways parcialmente por telas existentes.) Tj ET
BT /F1 10.5 Tf 60 496.00 Td (- [~] Tenant visualiza Meu Plano parcialmente.) Tj ET
BT /F1 10.5 Tf 60 481.00 Td (- [~] Auditoria funciona para parte dos eventos comerciais e MFA; webhooks reais) Tj ET
BT /F1 10.5 Tf 60 466.00 Td (pendentes.) Tj ET
BT /F2 15 Tf 48 429.00 Td (Atualização 2026-06-03 - Multi-CNPJ e CNPJ Extra) Tj ET
BT /F1 10.5 Tf 48 399.00 Td (Implementado nesta rodada incremental:) Tj ET
BT /F1 10.5 Tf 60 372.00 Td (- filtro global multiempresa/multi-CNPJ na sidebar com seleção múltipla;) Tj ET
BT /F1 10.5 Tf 60 357.00 Td (- helper tipado src/lib/multiEmpresa.ts;) Tj ET
BT /F1 10.5 Tf 60 342.00 Td (- testes src/lib/multiEmpresa.test.ts;) Tj ET
BT /F1 10.5 Tf 60 327.00 Td (- recursos comerciais empresas, cnpjs, empresa_extra e cnpj_extra;) Tj ET
BT /F1 10.5 Tf 60 312.00 Td (- rótulos comerciais centralizados em src/lib/commercialResources.ts;) Tj ET
BT /F1 10.5 Tf 60 297.00 Td (- Dashboard consultando múltiplas empresas e exibindo consolidado por CNPJ;) Tj ET
BT /F1 10.5 Tf 60 282.00 Td (- Fluxo de Caixa consultando múltiplas empresas e exportando o escopo usado;) Tj ET
BT /F1 10.5 Tf 60 267.00 Td (- DRE consolidando múltiplas empresas pela RPC existente calcular_dre;) Tj ET
BT /F1 10.5 Tf 60 252.00 Td (- BI consultando lançamentos e dimensões por múltiplas empresas;) Tj ET
BT /F1 10.5 Tf 60 237.00 Td (- seleção explícita de empresa/CNPJ no modal de novo lançamento;) Tj ET
BT /F1 10.5 Tf 60 222.00 Td (- cadastro de empresas com validação de limite via RPC verificar_limite_cnpjs;) Tj ET
BT /F1 10.5 Tf 60 207.00 Td (- transação de CNPJ extra com metadata tipada e status pendente;) Tj ET
BT /F1 10.5 Tf 60 192.00 Td (- migration 20260603100000_multi_cnpj_commercial_limits.sql.) Tj ET
BT /F1 10.5 Tf 48 162.00 Td (Status honesto:) Tj ET
BT /F1 10.5 Tf 60 135.00 Td (- [~] multi-CNPJ consolidado validado em código por lint/typecheck/build/test;) Tj ET
BT /F1 10.5 Tf 60 120.00 Td (- [~] CNPJ extra configurável como limite/add-on/metadata de checkout;) Tj ET
BT /F1 10.5 Tf 60 105.00 Td (- [ ] liberação automática de CNPJ extra por webhook real;) Tj ET
BT /F1 10.5 Tf 60 90.00 Td (- [!] migration não aplicada por falta de Docker/Supabase token;) Tj ET
BT /F1 10.5 Tf 60 75.00 Td (- [!] Supabase types não regenerados por falta de SUPABASE_ACCESS_TOKEN;) Tj ET
BT /F1 10.5 Tf 60 60.00 Td (- [!] validação visual/browser não executada.) Tj ET
endstream
endobj
14 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 13 0 R >>
endobj
15 0 obj
<< /Length 2250 >>
stream
BT /F2 15 Tf 48 796.00 Td (Status Final de Aceite) Tj ET
BT /F1 10.5 Tf 48 766.00 Td (Data: 2026-06-03.) Tj ET
BT /F1 10.5 Tf 48 736.00 Td (Concluído e validado por comandos locais:) Tj ET
BT /F1 10.5 Tf 60 709.00 Td (- [x] formatação;) Tj ET
BT /F1 10.5 Tf 60 694.00 Td (- [x] lint sem erros;) Tj ET
BT /F1 10.5 Tf 60 679.00 Td (- [x] typecheck;) Tj ET
BT /F1 10.5 Tf 60 664.00 Td (- [x] build;) Tj ET
BT /F1 10.5 Tf 60 649.00 Td (- [x] testes automatizados.) Tj ET
BT /F1 10.5 Tf 48 619.00 Td (Validado por código/build/test:) Tj ET
BT /F1 10.5 Tf 60 592.00 Td (- [~] reestruturação comercial SaaS;) Tj ET
BT /F1 10.5 Tf 60 577.00 Td (- [~] checkout pendente e honesto;) Tj ET
BT /F1 10.5 Tf 60 562.00 Td (- [~] multigateway estrutural;) Tj ET
BT /F1 10.5 Tf 60 547.00 Td (- [~] armazenamento comercial;) Tj ET
BT /F1 10.5 Tf 60 532.00 Td (- [~] multi-CNPJ e filtro multiempresa;) Tj ET
BT /F1 10.5 Tf 60 517.00 Td (- [~] CNPJ extra comercial;) Tj ET
BT /F1 10.5 Tf 60 502.00 Td (- [~] site/landing consumindo dados configuráveis no código.) Tj ET
BT /F1 10.5 Tf 48 472.00 Td (Não validado em banco/browser:) Tj ET
BT /F1 10.5 Tf 60 445.00 Td (- [ ] migrations comerciais/storage/multi-CNPJ;) Tj ET
BT /F1 10.5 Tf 60 430.00 Td (- [ ] RPCs comerciais em Supabase real;) Tj ET
BT /F1 10.5 Tf 60 415.00 Td (- [ ] RLS/backend real por CNPJ em banco aplicado;) Tj ET
BT /F1 10.5 Tf 60 400.00 Td (- [ ] validação visual/browser com dados reais.) Tj ET
BT /F1 10.5 Tf 48 370.00 Td (Bloqueios externos:) Tj ET
BT /F1 10.5 Tf 60 343.00 Td (- [!] Docker ausente;) Tj ET
BT /F1 10.5 Tf 60 328.00 Td (- [!] SUPABASE_ACCESS_TOKEN ausente;) Tj ET
BT /F1 10.5 Tf 60 313.00 Td (- [!] gateways/webhooks sem credenciais reais;) Tj ET
BT /F1 10.5 Tf 60 298.00 Td (- [!] scheduler não implantado;) Tj ET
BT /F1 10.5 Tf 60 283.00 Td (- [!] MFA/TOTP não validado em runtime;) Tj ET
BT /F1 10.5 Tf 60 268.00 Td (- [!] Supabase Storage/buckets não configurados.) Tj ET
BT /F1 10.5 Tf 48 238.00 Td (Aceite final:) Tj ET
BT /F1 10.5 Tf 60 211.00 Td (- A entrega está tecnicamente aprovada para código local.) Tj ET
BT /F1 10.5 Tf 60 196.00 Td (- O aceite de produção depende de ambiente Supabase/gateways reais e validação) Tj ET
BT /F1 10.5 Tf 60 181.00 Td (runtime.) Tj ET
endstream
endobj
16 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents 15 0 R >>
endobj
xref
0 17
0000000000 65535 f 
0000000015 00000 n 
0000000064 00000 n 
0000000155 00000 n 
0000000252 00000 n 
0000000354 00000 n 
0000004023 00000 n 
0000004159 00000 n 
0000006632 00000 n 
0000006768 00000 n 
0000010008 00000 n 
0000010145 00000 n 
0000014175 00000 n 
0000014313 00000 n 
0000018566 00000 n 
0000018704 00000 n 
0000021007 00000 n 
trailer
<< /Size 17 /Root 1 0 R >>
startxref
21145
%%EOF
