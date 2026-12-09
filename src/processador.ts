import {
  calcularDepositosPorCategoria,
  calcularPercentualMeta,
  calcularSaldoPoupado,
} from "./calculos.js";
import { avaliarConquistas } from "./conquistas.js";
import type {
  DadosEntrada,
  Meta,
  Movimentacao,
  ResumoPoupancaEstudante,
} from "./types.js";

export function processarDados(dados: DadosEntrada): ResumoPoupancaEstudante[] {
  const metasPorEstudante = new Map<string, Meta>();
  const idsEstudantes = new Set<string>();

  for (const meta of dados.metas) {
    metasPorEstudante.set(meta.estudanteId, meta);
    idsEstudantes.add(meta.estudanteId);
  }

  const movimentacoesPorEstudante = new Map<string, Movimentacao[]>();

  for (const mov of dados.movimentacoes) {
    const lista = movimentacoesPorEstudante.get(mov.estudanteId) ?? [];

    lista.push(mov);

    movimentacoesPorEstudante.set(mov.estudanteId, lista);
    idsEstudantes.add(mov.estudanteId);
  }

  const resultados: ResumoPoupancaEstudante[] = [];
  const estudantesOrdenados = Array.from(idsEstudantes).sort();

  for (const estudanteId of estudantesOrdenados) {
    const meta = metasPorEstudante.get(estudanteId);
    const movimentacoes = movimentacoesPorEstudante.get(estudanteId) ?? [];
    const descricaoMeta = meta ? meta.descricao : null;
    const valorMeta = meta ? meta.valorMeta : null;

    const saldoPoupado = calcularSaldoPoupado(movimentacoes);
    const depositosPorCategoria = calcularDepositosPorCategoria(movimentacoes);
    const percentualMeta = calcularPercentualMeta(saldoPoupado, valorMeta);
    const conquistas = avaliarConquistas(
      movimentacoes,
      saldoPoupado,
      valorMeta,
    );

    resultados.push({
      estudanteId,
      descricaoMeta,
      valorMeta,
      saldoPoupado,
      depositosPorCategoria,
      percentualMeta,
      conquistas,
    });
  }

  return resultados;
}