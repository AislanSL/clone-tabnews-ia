import { defineConfig } from "vitest/config";

// `next start` roda em produção e não lê o .env.development. Carregado aqui, ele
// chega ao servidor e aos testes. Variáveis já definidas têm prioridade.
process.loadEnvFile(new URL(".env.development", import.meta.url));

export default defineConfig({
  test: {
    include: ["tests/**/*.test.js"],
    // Sobe o servidor de produção uma vez antes dos testes e o desliga no fim.
    globalSetup: ["./tests/global-setup.js"],
  },
});
