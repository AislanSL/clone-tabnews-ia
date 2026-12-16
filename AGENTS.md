# AGENTS.md

## Sobre o projeto

**clone-tabnews-ia** é uma reimplementação do [TabNews](https://tabnews.com.br) feita para o [curso.dev](https://curso.dev), construída com o auxílio de agentes de IA.

## Stack

- Next.js (App Router)
- React
- JavaScript puro (sem TypeScript)
- PostgreSQL 19.0 (local via Docker, credenciais em `.env.development`)

## Comandos

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — servidor de produção
- `npm run lint` — ESLint (flat config em `eslint.config.mjs`)
- `docker compose up -d --wait` — sobe o banco de dados local
- `npm test` — build de produção e testes com Vitest (exige o banco no ar)

## Regras

- Toda rota precisa de um teste E2E, que faz requisições HTTP ao servidor de verdade e usa o banco de dados de verdade, sem mocks. Os testes ficam em `tests/`, espelhando o caminho da rota (ex.: `/api/v1/status` → `tests/api/v1/status.test.js`).
