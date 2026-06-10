# CLIVUS — Documentação do Usuário

## 1. Visão Geral

O CLIVUS é uma plataforma SaaS de gestão financeira, operacional e comercial para controlar múltiplos CNPJs/empresas em um único ambiente, com visão consolidada e separada por empresa.

Promessa central do sistema:

> Múltiplos CNPJs. Um financeiro integrado.

O sistema permite:

- cadastrar empresas/CNPJs e também estruturas PF quando configuradas;
- registrar receitas, despesas, transferências, parcelas e recorrências;
- controlar contas bancárias por CNPJ;
- consultar Dashboard consolidado e por empresa;
- visualizar Fluxo de Caixa, DRE e BI;
- gerenciar pessoas, produtos, projetos, tarefas, funcionários e CRM;
- configurar alertas, regras automáticas e relatórios;
- contratar add-ons, upsells, order bumps e recursos extras;
- acompanhar plano, uso de armazenamento e limites contratados.

## 2. Acesso ao Sistema

1. Acesse a URL configurada para o CLIVUS.
2. Faça login com e-mail e senha.
3. Se houver MFA/TOTP habilitado no ambiente, siga a verificação de segurança.
4. Após entrar, selecione a empresa ativa ou use o filtro global multiempresa.

Observação: a validação runtime de MFA depende de Supabase Auth configurado em ambiente real.

## 3. Empresas, CNPJs e Pessoa Física

No menu **Empresas**, o usuário autorizado pode cadastrar e gerenciar empresas/CNPJs.

Cada empresa possui:

- nome;
- tipo: PJ ou PF;
- documento: CNPJ ou CPF;
- vínculo com usuários autorizados;
- dados financeiros próprios.

Regras importantes:

- CNPJ e CPF são validados antes de salvar.
- O sistema bloqueia documento duplicado no ambiente do usuário.
- Quando a migration estiver aplicada, o cadastro respeita a RPC `verificar_limite_cnpjs`.
- Se o plano atingir o limite de CNPJs, o cadastro deve ser bloqueado e a compra de CNPJ extra deve ser oferecida.

## 4. Filtro Global Multiempresa

Na sidebar existe o filtro de visão financeira.

Ele permite:

- visualizar todas as empresas permitidas;
- visualizar apenas uma empresa;
- visualizar múltiplas empresas selecionadas;
- remover empresas da seleção sem limpar as demais;
- retornar à visão consolidada.

O filtro afeta:

- Dashboard;
- Fluxo de Caixa;
- DRE;
- BI;
- exportação do Fluxo de Caixa.

Quando nenhuma empresa específica é escolhida, a visão considera todas as empresas permitidas ao usuário.

## 5. Dashboard

O Dashboard mostra:

- receitas;
- despesas;
- margem;
- ticket médio;
- contas a pagar;
- contas a receber;
- fluxo mensal;
- evolução de saldo;
- top categorias;
- comparação PF/PJ;
- consolidado por empresa/CNPJ quando há múltiplas empresas no escopo.

O Dashboard respeita o filtro multiempresa.

## 6. Lançamentos Financeiros

No módulo de Lançamentos, o usuário pode criar:

- receitas;
- despesas;
- transferências;
- lançamentos parcelados;
- lançamentos vinculados a contas, pessoas, centros de custo e projetos.

Quando houver mais de uma empresa/CNPJ disponível, o formulário permite escolher explicitamente a empresa/CNPJ do lançamento.

Cada lançamento salva `empresa_id`, garantindo separação financeira por CNPJ.

## 7. Contas a Pagar e a Receber

As telas de contas a pagar e receber usam lançamentos financeiros filtrados por tipo.

Permitem:

- acompanhar status;
- registrar pagamentos;
- controlar vencimentos;
- visualizar parcelas;
- navegar por dados da empresa ativa.

## 8. Fluxo de Caixa

O Fluxo de Caixa exibe:

- entradas previstas;
- saídas previstas;
- entradas realizadas;
- saídas realizadas;
- saldo previsto;
- saldo realizado;
- contas vencidas;
- agrupamentos por dia, semana e mês;
- tabela analítica;
- exportação CSV.

O Fluxo de Caixa respeita o filtro multiempresa e inclui o escopo selecionado na exportação.

## 9. DRE

A DRE mostra a demonstração de resultado por:

- competência;
- caixa;
- período;
- empresas selecionadas.

Quando múltiplas empresas são selecionadas, o sistema consolida o resultado chamando a RPC `calcular_dre` por empresa e somando as linhas por conta.

## 10. BI Personalizável

O BI permite montar painéis com:

- dimensão por mês;
- tipo;
- conta contábil;
- centro de custo;
- projeto;
- pessoa;
- métrica por valor total ou quantidade;
- gráficos de barra, linha ou pizza.

O BI respeita o filtro multiempresa global.

## 11. Pessoas, CRM e Aniversariantes

O sistema permite cadastrar e acompanhar:

- clientes;
- fornecedores;
- leads;
- aniversariantes;
- histórico financeiro por pessoa quando os dados estiverem vinculados.

## 12. Produtos, Projetos, Tarefas e Funcionários

Módulos operacionais disponíveis:

- produtos;
- projetos;
- tarefas;
- funcionários;
- precificação;
- planejamento;
- agenda.

Todos os registros usam `empresa_id` quando possuem escopo financeiro/operacional por empresa.

## 13. Conciliação Bancária

O sistema possui módulo de conciliação e importação de extratos.

Regras esperadas:

- conta financeira pertence a uma empresa/CNPJ;
- conciliação respeita a empresa da conta;
- lançamentos conciliados mantêm vínculo por `empresa_id`.

Validação completa em banco real depende das migrations aplicadas e dados reais.

## 14. Meu Plano, Add-ons e Recursos Extras

Na área de assinatura, o usuário pode consultar:

- plano atual;
- add-ons ativos;
- limites;
- uso de armazenamento;
- compra de recursos extras;
- transações pendentes.

Recursos extras incluem:

- armazenamento adicional;
- CNPJ extra;
- usuários adicionais;
- outros limites configurados pelo SuperAdmin.

Compras são registradas como pendentes. O sistema não libera recurso antes de pagamento confirmado por webhook real ou aprovação administrativa auditada.

## 15. Armazenamento

O armazenamento é tratado como recurso comercial.

Pode possuir:

- limite total;
- limite por documentos;
- limite por anexos;
- limite por relatórios;
- limite por importações/exportações;
- tamanho máximo por arquivo;
- pacotes extras.

O bloqueio real depende da migration de storage aplicada e integração com Supabase Storage/buckets.

## 16. Alertas e Regras Automáticas

O sistema possui:

- alertas inteligentes;
- botão de análise manual;
- funções preparadas para alertas operacionais;
- motor de regras para classificação automática.

O scheduler real depende de cron/Edge Function/deploy configurado.

## 17. Segurança

O sistema possui estrutura de:

- autenticação;
- permissões;
- vínculos usuário-empresa;
- MFA/TOTP no código;
- auditoria para ações sensíveis.

MFA/TOTP em runtime depende de Supabase Auth configurado e validado em ambiente real.

## 18. Limitações e Status Real

Validado localmente:

- format;
- lint sem erros;
- typecheck;
- build;
- testes automatizados.

Bloqueado por ambiente/credenciais:

- migrations não aplicadas sem Docker/Supabase real;
- Supabase types não regenerados sem `SUPABASE_ACCESS_TOKEN`;
- gateway/webhook reais não validados sem credenciais;
- scheduler real não validado sem deploy/cron;
- browser/runtime com banco real não validado.

## 19. Boas Práticas de Uso

- Cadastre primeiro as empresas/CNPJs.
- Configure contas financeiras por empresa.
- Use o filtro multiempresa para alternar entre visão consolidada e individual.
- Ao lançar receita/despesa, confirme a empresa/CNPJ do lançamento.
- Use Fluxo de Caixa e DRE para visão gerencial.
- Consulte Meu Plano para acompanhar limites e extras.
- Não considere compra pendente como recurso liberado até confirmação real.

