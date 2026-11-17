import { Suspense } from "react";
import Confetti from "./confetti";

// Revalida o total a cada 60s (ISR) em vez de buscar na API a cada request.
export const revalidate = 60;

const TABNEWS_URL = "https://www.tabnews.com.br";

async function getTotalContents() {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?per_page=1`,
      {
        next: { revalidate },
        // Não deixa uma API lenta segurar a geração da página.
        signal: AbortSignal.timeout(3000),
      },
    );
    if (!response.ok) return null;
    const total = Number(response.headers.get("x-pagination-total-rows"));
    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

// Só este trecho depende da API; o resto da página não espera por ele.
async function TotalContents() {
  const total = await getTotalContents();

  return (
    <p className="total">
      {total === null
        ? "Total de conteúdos indisponível no momento"
        : `${total.toLocaleString("pt-BR")} conteúdos publicados no TabNews`}
    </p>
  );
}

export default function Home() {
  return (
    <main>
      <Confetti />
      <h1>Em construção</h1>
      <p className="frase">
        Estamos neste exato momento resconstruindo o TabNews, um lugar na
        internet para quem trabalha con tecnologia e precisa consumir conteúdos
        com valor concreto
      </p>
      <Suspense
        fallback={<p className="total">Carregando total de conteúdos…</p>}
      >
        <TotalContents />
      </Suspense>
      <a href={TABNEWS_URL} target="_blank" rel="noopener noreferrer">
        Visitar o TabNews oficial
      </a>
    </main>
  );
}
