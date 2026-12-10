import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const PORT = 3001;
const BASE_URL = `http://localhost:${PORT}`;
const STARTUP_TIMEOUT_MS = 30_000;

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

async function waitForServer(server) {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`O servidor encerrou com código ${server.exitCode}`);
    }
    try {
      await fetch(BASE_URL);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  throw new Error(`O servidor não respondeu em ${STARTUP_TIMEOUT_MS / 1000}s`);
}

export default async function setup({ provide }) {
  // Roda o binário do Next direto (sem npm no meio) para que o kill
  // do teardown chegue ao processo que segura a porta.
  const server = spawn(process.execPath, [nextBin, "start", "-p", PORT], {
    stdio: ["ignore", "ignore", "inherit"],
  });

  try {
    await waitForServer(server);
  } catch (error) {
    server.kill();
    throw error;
  }

  provide("baseUrl", BASE_URL);

  return async function teardown() {
    if (server.exitCode !== null) return;
    const exited = new Promise((resolve) => server.once("exit", resolve));
    server.kill();
    await exited;
  };
}
