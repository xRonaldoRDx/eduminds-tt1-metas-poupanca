import type { Conquista, Movimentacao } from "./types.js";
import {
  obterInicioDaSemanaUtc,
  paraCentavos,
  UMA_SEMANA_MS,
} from "./utils.js";

export function temPrimeiroPasso(movimentacoes: Movimentacao[]): boolean {
  for (const mov of movimentacoes) {
    if (mov.tipo === "deposito") {
      return true;
    }
  }

  return false;
}

export function temConstancia(movimentacoes: Movimentacao[]): boolean {
  const semanasUnicas = new Set<number>();

  for (const mov of movimentacoes) {
    if (mov.tipo === "deposito") {
      semanasUnicas.add(obterInicioDaSemanaUtc(mov.data));
    }
  }

  if (semanasUnicas.size < 3) {
    return false;
  }

  const semanasOrdenadas = Array.from(semanasUnicas).sort((a, b) => a - b);

  let sequencia = 1;

  for (let i = 1; i < semanasOrdenadas.length; i++) {
    if (semanasOrdenadas[i] - semanasOrdenadas[i - 1] === UMA_SEMANA_MS) {
      sequencia += 1;

      if (sequencia >= 3) {
        return true;
      }
    } else {
      sequencia = 1;
    }
  }

  return false;
}

export function temMeioCaminho(
  saldoPoupado: number,
  valorMeta: number | null,
): boolean {
  if (valorMeta === null || valorMeta <= 0) {
    return false;
  }

  const saldoEmCentavos = paraCentavos(saldoPoupado);
  const metaEmCentavos = paraCentavos(valorMeta);

  return saldoEmCentavos * 2 >= metaEmCentavos;
}

export function avaliarConquistas(
  movimentacoes: Movimentacao[],
  saldoPoupado: number,
  valorMeta: number | null,
): Conquista[] {
  const conquistas: Conquista[] = [];

  if (temPrimeiroPasso(movimentacoes)) {
    conquistas.push("Primeiro passo");
  }

  if (temConstancia(movimentacoes)) {
    conquistas.push("Constância");
  }

  if (temMeioCaminho(saldoPoupado, valorMeta)) {
    conquistas.push("Meio caminho");
  }

  return conquistas;
}