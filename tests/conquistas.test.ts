import { describe, expect, it } from "vitest";
import {
  avaliarConquistas,
  temConstancia,
  temMeioCaminho,
  temPrimeiroPasso,
} from "../src/conquistas.js";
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

describe("Regra: Primeiro passo", () => {
  it("retorna true quando há pelo menos um depósito", () => {
    const movs = [criarMovimentacao({ tipo: "deposito", valor: 20 })];
    expect(temPrimeiroPasso(movs)).toBe(true);
  });

  it("retorna false quando não há movimentações", () => {
    const movs: Movimentacao[] = [];
    expect(temPrimeiroPasso(movs)).toBe(false);
  });

  it("retorna false quando há apenas retiradas", () => {
    const movs = [criarMovimentacao({ tipo: "retirada", valor: 20 })];
    expect(temPrimeiroPasso(movs)).toBe(false);
  });

  it("retorna true quando há depósito mesmo com retiradas maiores que o depósito", () => {
    const movs = [
      criarMovimentacao({ tipo: "deposito", valor: 100 }),
      criarMovimentacao({ tipo: "retirada", valor: 25 }),
      criarMovimentacao({ tipo: "retirada", valor: 50 }),
      criarMovimentacao({ tipo: "retirada", valor: 75 }),
    ];
    expect(temPrimeiroPasso(movs)).toBe(true);
  });
});

describe("Regra: Constância", () => {
  it("retorna true para depósitos em 3 semanas seguidas (mesmo fora de ordem)", () => {
    const movs = [
      criarMovimentacao({ data: "2026-11-18" }), // semana 3
      criarMovimentacao({ data: "2026-11-03" }), // semana 1
      criarMovimentacao({ data: "2026-11-10" }), // semana 2
    ];
    expect(temConstancia(movs)).toBe(true);
  });

  it("retorna false para 3 depósitos na mesma semana", () => {
    const movs = [
      criarMovimentacao({ data: "2026-11-02" }), // segunda
      criarMovimentacao({ data: "2026-11-04" }), // quarta
      criarMovimentacao({ data: "2026-11-08" }), // domingo
    ];
    expect(temConstancia(movs)).toBe(false);
  });

  it("retorna false para depósitos em 3 semanas não seguidas", () => {
    const movs = [
      criarMovimentacao({ data: "2026-11-02" }), // semana 1
      criarMovimentacao({ data: "2026-11-11" }), // semana 2
      criarMovimentacao({ data: "2026-11-24" }), // semana 4
    ];
    expect(temConstancia(movs)).toBe(false);
  });

  it("retorna true para depósitos em 3 semanas seguidas com datas proximas (domingo e segunda)", () => {
    const movs = [
      criarMovimentacao({ data: "2026-11-15" }), // domingo semana 1
      criarMovimentacao({ data: "2026-11-16" }), // segunda semana 2
      criarMovimentacao({ data: "2026-11-23" }), // semana 3
    ];
    expect(temConstancia(movs)).toBe(true);
  });

  it("retorna false para 2 depósitos com 1 retirada no meio (movimentacao nao é deposito)", () => {
    const movs = [
      criarMovimentacao({ data: "2026-11-02" }), // semana 1, deposito
      criarMovimentacao({ tipo: "retirada", data: "2026-11-09" }), // semana 2, retirada
      criarMovimentacao({ data: "2026-11-16" }), // semana 3, deposito
    ];
    expect(temConstancia(movs)).toBe(false);
  });
});

describe("Regra: Meio caminho", () => {
  it("retorna true quando o saldo atinge exatamente 50% da meta", () => {
    expect(temMeioCaminho(60, 120)).toBe(true);
  });

  it("retorna false quando o saldo está um centavo abaixo de 50% da meta", () => {
    expect(temMeioCaminho(49.99, 100)).toBe(false);
  });

  it("retorna false quando o saldo é negativo", () => {
    expect(temMeioCaminho(-60, 100)).toBe(false);
  });

  it("retorna false quando estudante sem meta", () => {
    expect(temMeioCaminho(100, null)).toBe(false);
  });

  it("retorna false quando meta inválida", () => {
    expect(temMeioCaminho(100, 0)).toBe(false);
  });
});

describe("Integração: avaliarConquistas", () => {
  it("retorna todas as conquistas quando o estudante cumpre as três regras", () => {
    const movs = [
      criarMovimentacao({ data: "2026-11-02" }), // semana 1, deposito
      criarMovimentacao({ data: "2026-11-09" }), // semana 2, deposito
      criarMovimentacao({ data: "2026-11-16" }), // semana 3, deposito
    ];

    expect(avaliarConquistas(movs, 100, 200)).toEqual([
      "Primeiro passo",
      "Constância",
      "Meio caminho",
    ]);
  });

  it("retorna array vazio quando o estudante não tem movimentações", () => {
    expect(avaliarConquistas([], 0, 150)).toEqual([]);
  });
});