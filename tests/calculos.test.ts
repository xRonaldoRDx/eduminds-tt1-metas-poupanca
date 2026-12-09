import { describe, expect, it } from "vitest";
import {
  calcularDepositosPorCategoria,
  calcularPercentualMeta,
  calcularSaldoPoupado,
} from "../src/calculos.js";
import type { Movimentacao } from "../src/types.js";

function criarMovimentacao(
  overrides: Partial<Movimentacao> = {},
): Movimentacao {
  return {
    id: "M1",
    estudanteId: "E01",
    data: "2026-11-02",
    tipo: "deposito",
    categoria: "mesada",
    valor: 10,
    ...overrides,
  };
}

describe("Cálculos financeiros", () => {
  it("soma depósitos e subtrai retiradas sem erro de ponto flutuante", () => {
    const movs = [
      criarMovimentacao({ tipo: "deposito", valor: 20.43 }),
      criarMovimentacao({ tipo: "deposito", valor: 40.71 }),
      criarMovimentacao({ tipo: "retirada", valor: 10.5 }),
    ];
    expect(calcularSaldoPoupado(movs)).toBe(50.64);
  });

  it("retorna saldo negativo quando retiradas superam depósitos", () => {
    const movs = [
      criarMovimentacao({ tipo: "deposito", valor: 20.5 }),
      criarMovimentacao({ tipo: "deposito", valor: 10.7 }),
      criarMovimentacao({ tipo: "retirada", valor: 44.9 }),
    ];
    expect(calcularSaldoPoupado(movs)).toBe(-13.7);
  });

  it("soma apenas depósitos agrupados por categoria (ignora retiradas)", () => {
    const movs = [
      criarMovimentacao({ tipo: "deposito", categoria: "mesada", valor: 20 }),
      criarMovimentacao({ tipo: "retirada", categoria: "lanche", valor: 10 }),
      criarMovimentacao({ tipo: "deposito", categoria: "mesada", valor: 30.5 }),
      criarMovimentacao({ tipo: "deposito", categoria: "trabalho", valor: 15 }),
    ];
    expect(calcularDepositosPorCategoria(movs)).toEqual({
      mesada: 50.5,
      trabalho: 15,
    });
  });

  it("arredonda para 2 casas decimais", () => {
    expect(calcularPercentualMeta(100, 300)).toBe(33.33);
  });

  it("retorna null quando meta é null", () => {
    expect(calcularPercentualMeta(100, null)).toBe(null);
  });
});