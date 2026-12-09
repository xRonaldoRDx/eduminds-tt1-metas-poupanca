import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { processarDados } from "./processador.js";
import type { DadosEntrada } from "./types.js";

function main(): void {
  const caminhoEntrada = process.argv[2] ?? "data/metas_poupanca.json";
  const caminho = resolve(caminhoEntrada);

  const conteudo = readFileSync(caminho, "utf-8");

  const dados = JSON.parse(conteudo) as DadosEntrada;

  const resultados = processarDados(dados);

  console.log(JSON.stringify(resultados, null, 2));
}

main();