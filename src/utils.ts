const UM_DIA_MS = 24 * 60 * 60 * 1000;
export const UMA_SEMANA_MS = 7 * UM_DIA_MS;

function normalizarZeroNegativo(valor: number): number {
  if (valor === 0) {
    return 0;
  }
  return valor;
}

export function paraCentavos(valor: number): number {
  return Math.round(valor * 100);
}

export function deCentavos(centavos: number): number {
  return normalizarZeroNegativo(centavos / 100);
}

export function arredondarDuasCasas(valor: number): number {
  return normalizarZeroNegativo(Math.round(valor * 100) / 100);
}

export function obterInicioDaSemanaUtc(dataIso: string): number {
  const formatoValido = /^\d{4}-\d{2}-\d{2}$/.test(dataIso);
  if (!formatoValido) {
    throw new Error(`Data inválida (esperado YYYY-MM-DD): ${dataIso}`);
  }

  const [ano, mes, dia] = dataIso.split('-').map(Number);
  const dataUtc = new Date(Date.UTC(ano, mes - 1, dia));

  const dataCorresponde =
    dataUtc.getUTCFullYear() === ano &&
    dataUtc.getUTCMonth() === mes - 1 &&
    dataUtc.getUTCDate() === dia;

  if (!dataCorresponde) {
    throw new Error(`Data inexistente no calendário: ${dataIso}`);
  }

  const diaDaSemana = dataUtc.getUTCDay(); // 0 = domingo, 1 = segunda, ..., 6 = sábado
  const diasDesdeSegunda = diaDaSemana === 0 ? 6 : diaDaSemana - 1;

  return dataUtc.getTime() - diasDesdeSegunda * UM_DIA_MS;
}