# Stitch Finance MVP

## 1. Descricao do MVP
O Stitch Finance MVP e um painel mobile-first para controle de financas pessoais, com foco em:
- Registro de entradas de capital e saidas.
- Controle de dividas fixas e parceladas.
- Calculo automatico de saldo, compromissos e indicadores mensais.
- Projecao financeira para os proximos meses.
- Sessao de usuario para configurar renda mensal, custos fixos e metas.

A interface foi inspirada nas referencias visuais fornecidas e usa a paleta:
- #F24171
- #212E40
- #16F275
- #12A652
- #13261B

## 2. Funcionalidades implementadas

### Dashboard
- Visao geral de saldo total.
- Card com entradas do mes e dividas em aberto.
- Grafico de gastos semanais.
- Lista de transacoes recentes.
- Atalhos rapidos para transacoes, dividas e planejamento.

### CRUD de entradas e saidas (Transacoes)
- Criar entradas de capital e saidas.
- Ler historico completo.
- Atualizar transacoes existentes.
- Excluir transacoes.
- Campos:
  - tipo (entrada/saida)
  - titulo
  - categoria
  - valor
  - data
  - descricao
  - recorrencia mensal

### CRUD de dividas
- Criar divida fixa ou parcelada.
- Ler lista de dividas ativas.
- Atualizar dividas.
- Excluir dividas.
- Campos obrigatorios de divida:
  - titulo
  - categoria
  - valor
  - quantidade de parcelas (quando parcelada)
  - tipo (fixa ou parcelada)
  - data de vencimento
  - descricao

### Planejamento e previsoes
- Resumo de entrada esperada e contas totais.
- Saude de orcamento por categoria com barras de progresso.
- Grafico de previsao de saldo para 6 meses.
- Agenda de vencimentos futuros baseada nas dividas cadastradas.

### Sessao de usuario
- Edicao de dados do usuario:
  - nome
  - email
  - renda mensal
  - custos fixos mensais
  - meta de reserva mensal
- Edicao de limites de orcamento por categoria.
- Acao para restaurar dados de exemplo.
- Acao para encerrar sessao.

### Autenticacao e privacidade
- Tela de login com email e senha.
- Tela de cadastro com nome, email e senha.
- Rotas de negocio protegidas por sessao autenticada.
- Dados persistidos por usuario autenticado no Supabase.

## 3. Persistencia e preparacao para backend
- Os dados sao persistidos no Supabase (Postgres) via cliente `@supabase/supabase-js`.
- O frontend foi estruturado por dominio, com separacao entre:
  - tipos (`src/types`)
  - regras de negocio e calculos (`src/lib`)
  - estado global (`src/store`)
  - componentes de UI e paginas (`src/components`, `src/app`)
- Essa organizacao permite evoluir para autenticacao e multitenancy sem quebrar a interface.
- Policies de RLS usam `auth.uid()` para restringir leitura e escrita ao dono dos dados.

## 4. Tecnologias utilizadas
- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Zustand (estado global em memoria)
- Supabase (persistencia e banco Postgres)
- React Hook Form + Zod (formularios e validacao)
- Recharts (graficos)
- Lucide React (icones)
- date-fns (datas)

## 5. Como executar
1. Abra a pasta `frontend`.
2. Instale dependencias:
   - `npm install`
3. Rode em desenvolvimento:
   - `npm run dev`
4. Build de producao:
   - `npm run build`
5. Servir build:
   - `npm run start`

## 6. Como utilizar
1. Acesse Home para ver saldo, cards e transacoes recentes.
2. Em Transacoes, cadastre entradas/saidas e use editar/excluir.
3. Em Dividas, registre dividas fixas ou parceladas com todos os campos obrigatorios.
4. Em Planejamento, acompanhe previsoes e vencimentos futuros.
5. Em Perfil, configure renda mensal, custos fixos e limites de categoria.

## 7. Estrutura de rotas
- `/` Dashboard
- `/login` autenticacao publica
- `/register` cadastro publico
- `/transacoes` CRUD de entradas e saidas (privada)
- `/dividas` CRUD de dividas (privada)
- `/planejamento` previsoes e agenda (privada)
- `/perfil` sessao do usuario (privada)

## 8. Proximos passos sugeridos
- Adicionar recuperacao de senha e confirmacao de email customizada.
- Adicionar filtro por periodo e exportacao CSV/PDF.
- Criar testes unitarios para calculos financeiros e testes E2E de formularios.
