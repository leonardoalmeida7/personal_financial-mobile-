# Personal Financial App (MVP)

Aplicacao mobile-first para controle de financas pessoais com:
- Dashboard de saldo e indicadores.
- CRUD de transacoes.
- CRUD de dividas.
- Planejamento com previsoes.
- Perfil com metas de orcamento.

A persistencia e feita no Supabase (Postgres) e o estado local e gerenciado com Zustand apenas em memoria.
As rotas de negocio sao privadas e exigem autenticacao.

## Requisitos

- Node.js 20+
- Projeto Supabase ativo

## Configuracao do Supabase

1. Crie um projeto no Supabase.
2. No SQL Editor, execute o script [supabase/schema.sql](supabase/schema.sql).
3. Em Authentication > Providers, mantenha Email/Password habilitado.
4. Configure as variaveis em `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon
```

## Rodando localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Scripts

- `npm run dev`: ambiente de desenvolvimento.
- `npm run build`: build de producao.
- `npm run start`: servidor de producao.
- `npm run lint`: analise estatica.

## Rotas

- `/login` publica (entrar)
- `/register` publica (cadastro)
- `/` privada (dashboard)
- `/transacoes` privada (transacoes CRUD)
- `/dividas` privada (dividas CRUD)
- `/planejamento` privada (previsoes e agenda)
- `/perfil` privada (configuracoes de perfil, metas e logout)
