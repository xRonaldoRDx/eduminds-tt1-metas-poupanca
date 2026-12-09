import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { processarDados } from "./processador.js";
import type { DadosEntrada } from "./types.js";

function main(): void {
  const caminhoEntrada = process.argv[2] ?? "data/metas_poupanca.json";
  const caminhoSaida = process.argv[3];

  const conteudo = readFileSync(resolve(caminhoEntrada), "utf-8");
  const dados = JSON.parse(conteudo) as DadosEntrada;

  const resultados = processarDados(dados);
  const jsonFormatado = JSON.stringify(resultados, null, 2);

  console.log(jsonFormatado);

  if (caminhoSaida) {
    const destino = resolve(caminhoSaida);
    mkdirSync(dirname(destino), { recursive: true });
    writeFileSync(destino, `${jsonFormatado}\n`, "utf-8");
  }
}

main();