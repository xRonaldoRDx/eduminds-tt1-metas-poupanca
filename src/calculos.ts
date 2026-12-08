import type { Movimentacao } from "./types.js";
import { arredondarDuasCasas, deCentavos, paraCentavos } from "./utils.js";

export function calcularSaldoPoupado(movimentacoes: Movimentacao[]): number {
  let saldoEmCentavos = 0;

  for (const mov of movimentacoes) {
    const valorEmCentavos = paraCentavos(mov.valor);

    if (mov.tipo === "deposito") {
      saldoEmCentavos += valorEmCentavos;
    } else {
      saldoEmCentavos -= valorEmCentavos;
    }
  }

  return deCentavos(saldoEmCentavos);
}

export function calcularDepositosPorCategoria(
  movimentacoes: Movimentacao[],
): Record<string, number> {
  const totaisEmCentavos: Record<string, number> = {};

  for (const mov of movimentacoes) {
    if (mov.tipo !== "deposito") {
      continue;
    }

    const acumuladoAtual = totaisEmCentavos[mov.categoria] ?? 0;
    totaisEmCentavos[mov.categoria] = acumuladoAtual + paraCentavos(mov.valor);
  }

  const resultado: Record<string, number> = {};

  for (const [categoria, centavos] of Object.entries(totaisEmCentavos)) {
    resultado[categoria] = deCentavos(centavos);
  }

  return resultado;
}

export function calcularPercentualMeta(
  saldoPoupado: number,
  valorMeta: number | null,
): number | null {
  if (valorMeta === null || valorMeta <= 0) {
    return null;
  }

  return arredondarDuasCasas((saldoPoupado / valorMeta) * 100);
}