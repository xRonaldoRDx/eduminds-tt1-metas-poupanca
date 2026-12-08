export type TipoMovimentacao = 'deposito' | 'retirada';

export type Conquista = 'Primeiro passo' | 'Constância' | 'Meio caminho';

export interface Meta {
  estudanteId: string;
  descricao: string;
  valorMeta: number;
}

export interface Movimentacao {
  id: string;
  estudanteId: string;
  data: string;
  tipo: TipoMovimentacao;
  categoria: string;
  valor: number;
}

export interface DadosEntrada {
  metas: Meta[];
  movimentacoes: Movimentacao[];
}

export interface ResumoPoupancaEstudante {
  estudanteId: string;
  descricaoMeta: string | null;
  valorMeta: number | null;
  saldoPoupado: number;
  depositosPorCategoria: Record<string, number>;
  percentualMeta: number | null;
  conquistas: Conquista[];
}