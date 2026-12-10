# Módulo de Metas de Poupança — Desafio TT-1 (EduMind$)

O módulo lê um arquivo JSON com metas e movimentações financeiras de estudantes, processa o histórico agrupado por estudante e aplica um sistema de conquistas baseado em depósitos, constância semanal e percentual atingido da meta. Ao final, retorna o resultado estruturado em JSON no terminal e, opcionalmente, salvo em arquivo.

## Estrutura do projeto

```text
eduminds-tt1-metas-poupanca/
├── data/
│   └── metas_poupanca.json     # Arquivo JSON de entrada padrão
├── src/
│   ├── calculos.ts             # Cálculo de saldo, depósitos por categoria e percentual da meta
│   ├── conquistas.ts           # Regras de conquistas (Primeiro passo, Constância e Meio caminho)
│   ├── index.ts                # Ponto de entrada (CLI: leitura do JSON e saída em terminal/arquivo)
│   ├── processador.ts          # Agrupamento por estudante e consolidação dos resultados
│   ├── types.ts                # Interfaces e tipos TypeScript do domínio
│   └── utils.ts                # Utilitários de moeda (centavos inteiros) e semanas em UTC
├── tests/
│   ├── calculos.test.ts        # Testes unitários dos cálculos financeiros
│   └── conquistas.test.ts      # Testes unitários e casos de borda das conquistas
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

> A pasta `output/` é criada automaticamente apenas quando um caminho de saída opcional é informado na execução e está listada no `.gitignore`.

## Como instalar e executar

### Pré-requisitos
- Node.js v24+
- npm 11+

### Instalação
```bash
npm install
```

### Execução
Saída no terminal (padrão, lendo `data/metas_poupanca.json`):
```bash
npm start
```

Execução com arquivo de entrada personalizado:
```bash
npm start -- caminho/entrada.json
```

Execução salvando também a saída em arquivo JSON:
```bash
npm start -- data/metas_poupanca.json output/resultado.json
```

### Testes e verificação de tipos
```bash
npm test            # Executa os 21 testes unitários com Vitest
npm run typecheck   # Verifica os tipos do TypeScript sem gerar build
```

## Decisões técnicas e casos de borda

### Precisão financeira
Todos os valores monetários são convertidos para centavos inteiros (`Math.round(valor * 100)`) antes de somas e subtrações, convertendo de volta para reais apenas na saída. Isso elimina erros de precisão de ponto flutuante do JavaScript (como `10.1 + 20.2` no estudante `E08`, que resultaria em `30.300000000000004`).

### Semanas de segunda a domingo em UTC
As datas no formato `YYYY-MM-DD` são interpretadas em UTC e normalizadas para a segunda-feira da respectiva semana. Essa abordagem evita distorções de fuso horário ou horário de verão, trata corretamente movimentações fora de ordem cronológica (`E06`), desconsidera múltiplos depósitos na mesma semana como semanas distintas (`E08`) e reconhece a virada de domingo para segunda como semanas consecutivas (`E05`).

### Casos de borda tratados
- **Estudante com meta e sem movimentações (`E03`):** retorna `saldoPoupado: 0`, `depositosPorCategoria: {}`, `percentualMeta: 0` e `conquistas: []`.
- **Estudante sem meta cadastrada (`E09`):** entra na saída com `descricaoMeta`, `valorMeta` e `percentualMeta` como `null`, mantendo o cálculo de saldo, categorias e conquistas aplicáveis (`Primeiro passo` / `Constância`), sem ganhar `Meio caminho`.
- **Saldo negativo (`E04` e `E07`):** preservado como negativo (inclusive no percentual da meta, que pode ser negativo e é arredondado em 2 casas decimais); retiradas são ignoradas em `depositosPorCategoria` e na regra de `Constância`.
- **Apenas retiradas (`E07`):** não recebe `Primeiro passo`, pois a regra exige ao menos 1 depósito.
- **Depósito seguido de retiradas maiores (`E04`):** mantém `Primeiro passo` por ter realizado ao menos um depósito, mesmo com saldo final negativo.
- **Saldo igual ou acima da meta (`E05` e `E06`):** `Meio caminho` exige `>= 50%` (portanto `50%` exatos em `E05` concedem a conquista) e o percentual não é limitado a `100%` (exibindo `150%` em `E06`).
- **Saída opcional em arquivo:** além de imprimir JSON puro no `stdout`, o CLI aceita um segundo argumento para salvar o resultado em arquivo `.json`.

## Modelagem proposta no Firestore

- **`estudantes/{estudanteId}`**: perfil mínimo (ex.: apelido) e resumo desnormalizado da meta ativa (`descricao`, `valorMetaEmCentavos`, `saldoEmCentavos`, `conquistas[]`, `atualizadoEm`), permitindo carregar a tela inicial em uma única leitura.
- **`estudantes/{estudanteId}/metas/{metaId}`**: histórico de metas do estudante (permite múltiplas metas ou metas concluídas no futuro), com `descricao`, `valorMetaEmCentavos`, `status` e `criadaEm`.
- **`estudantes/{estudanteId}/movimentacoes/{movimentacaoId}`**: extrato individual com `data` (`YYYY-MM-DD`), `tipo` (`deposito` ou `retirada`), `categoria` e `valorEmCentavos`, facilitando paginação e filtros por período sem atingir o limite de 1 MB por documento.
- **Consistência**: valores armazenados em centavos inteiros; a cada nova movimentação, uma transação ou Cloud Function atualiza o saldo e reavalia as conquistas no resumo do estudante.

## Proteção de dados de menores de idade

Por envolver estudantes menores de idade e registros de natureza financeira (que podem expor o perfil socioeconômico da família), a proteção combina **consentimento legal** com **pseudonimização e minimização de dados**, em conformidade com a LGPD (Art. 14):

- **Consentimento verificável dos responsáveis**: a ativação da conta exige autorização prévia dos pais ou responsáveis legais (por exemplo, via termo único aplicado pela escola), com direito de revogação e exclusão dos dados a qualquer momento.
- **Pseudonimização e acesso restrito**: as coleções de metas e movimentações usam apenas um `estudanteId` interno e um apelido na interface, mantendo dados identificáveis (nome completo, e-mail e escola) em coleção separada, protegida por *Firestore Security Rules* para acesso exclusivo do próprio usuário autenticado, responsáveis e perfis autorizados.

## Bônus: limite diário de perguntas ao tutor de IA

- **Controle no backend**: toda pergunta passa por uma API ou Cloud Function intermediária (nunca apenas no front-end), validando o estudante autenticado via token.
- **Contador diário no Firestore**: cada estudante possui um documento por dia em `usoTutor/{estudanteId}_{YYYY-MM-DD}` (usando fuso fixo, como `America/Sao_Paulo`) armazenando `quantidade`.
- **Transação atômica e bloqueio**: antes de chamar o modelo de IA, uma transação verifica se `quantidade < LIMITE_DIARIO`; se válido, incrementa o contador e envia a pergunta. Ao atingir o limite, bloqueia a chamada e retorna HTTP `429 Too Many Requests` informando a renovação às 00h do dia seguinte.

## Declaração de uso de inteligência artificial

Usei IA neste desafio? (X) Sim ( ) Não

| Parte do desafio | Ferramenta de IA (nome e versão) | Para que usei | O que mudei ou conferi depois |
|---|---|---|---|
| cálculos | Google Gemini Neon | explicar um conceito, revisar ou melhorar o código | Implementei os cálculos usando centavos inteiros para evitar erro de ponto flutuante e conferi os resultados de todos os 9 estudantes do `metas_poupanca.json` no terminal. |
| regras de conquistas | Google Gemini Neon | explicar um conceito, revisar ou melhorar o código | Implementei e revisei as três regras (incluindo o recuo para segunda-feira em UTC na regra de Constância) e validei os casos especiais (datas fora de ordem, virada de domingo para segunda e ausência de meta). |
| testes unitários | Google Gemini Neon | gerar código, explicar um conceito, corrigir erro, revisar ou melhorar o código | Usei a estrutura sugerida, escrevi os casos de borda, corrigi asserções (`.toEqual` vs `.toBe` e callbacks nos `it`) e validei os 21 testes com `npm test` e `npm run typecheck`. |
| modelo de dados | Google Gemini Neon | explicar um conceito, escrever texto ou documentação | Revisei a proposta de coleções e subcoleções no Firestore para adequar ao domínio do desafio e conferi o limite de linhas. |
| proteção de dados | Google Gemini Neon | explicar um conceito, escrever texto ou documentação | Discuti o equilíbrio entre consentimento dos responsáveis e minimização/pseudonimização de dados financeiros de menores (LGPD), defini a combinação das medidas e revisei o texto dentro do limite de linhas. |
| README | Google Gemini Neon | escrever texto ou documentação, revisar ou melhorar o código | Escrevi a base inicial do README, revisei as seções alteradas e validei todos os comandos de execução e limites de linhas. |
| bônus | Google Gemini Neon | explicar um conceito, escrever texto ou documentação | Revisei a arquitetura proposta para o limite diário do tutor de IA (controle no backend, transação atômica no Firestore e HTTP 429) e conferi o limite de linhas. |
| outra (configuração, CLI e Git) | Google Gemini Neon | gerar código, corrigir erro, explicar um conceito | Adicionei o suporte opcional para salvar a saída em arquivo JSON no `src/index.ts`, configurei o `.gitignore` para ignorar `output/` e organizei os commits ao longo do desenvolvimento. |

Prompts principais (opcional): Utilizei o Google Gemini como apoio didático ao longo das etapas para estruturar a arquitetura em TypeScript, esclarecer dúvidas sobre datas em UTC, centavos inteiros, `Partial<T>` nos testes com Vitest, revisar os casos de borda implementados, discutir medidas da LGPD para menores e revisar a documentação final do README.