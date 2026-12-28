"use client";

import useSWR from "swr";

type Assinatura = { nome: string; criadoEm: string };

async function buscarAssinaturas(url: string): Promise<Assinatura[]> {
  const resposta = await fetch(url);
  if (!resposta.ok) return [];
  const dados = (await resposta.json()) as { assinaturas?: Assinatura[] };
  return Array.isArray(dados.assinaturas) ? dados.assinaturas : [];
}

export function AssinaturasRecentes() {
  const { data } = useSWR("/api/prova-social", buscarAssinaturas);
  const nomes = (data ?? [])
    .map((item) => item.nome)
    .filter(Boolean)
    .slice(0, 5);

  if (!nomes.length) return null;

  const legenda =
    nomes.length === 1
      ? `${nomes[0]} assinou nas últimas 72h`
      : `${nomes[0]} e mais ${nomes.length - 1} assinaram nas últimas 72h`;

  return (
    <div className="flex items-center gap-3">
      <div className="flex" aria-hidden="true">
        {nomes.map((nome, indice) => (
          <span
            key={`${nome}-${indice}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-ink text-xs font-bold text-cream [&:not(:first-child)]:-ml-2"
          >
            {nome.charAt(0).toUpperCase()}
          </span>
        ))}
      </div>
      <p className="max-w-[220px] text-sm font-semibold leading-snug text-ink/70">
        {legenda}
      </p>
    </div>
  );
}
