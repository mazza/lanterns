import type { Dictionary } from "./types.ts";

export const ptBR: Dictionary = {
  metaTitle: "Lanternas — Treinando Lógica",
  metaDescription:
    "Um quebra-cabeça lógico calmo. Toque uma lanterna para inverter ela e as vizinhas ortogonais. Apague todas. Todo tabuleiro tem solução.",
  name: "Lanternas",
  subtitle: "Treinando Lógica",
  source: "Código",
  language: "Idioma",
  localeShort: { en: "EN", "pt-BR": "PT" },
  localeName: { en: "English", "pt-BR": "Português" },
  rule: "Toque uma lanterna para inverter ela e as que estão em cima, embaixo, à esquerda e à direita. As diagonais não mudam. Apague todas.",
  ruleWrap: "Neste tabuleiro as bordas se encontram: uma lanterna na borda também inverte a do lado oposto.",
  keys: "As setas mudam de lanterna. Enter ou Espaço pressiona.",
  levelsLabel: "Níveis",
  levelName: {
    patterns: "Padrões",
    symmetry: "Simetrias",
    classic: "Clássico",
    wrap: "Envolvente",
  },
  levelSize: {
    patterns: "3×3",
    symmetry: "4×4",
    classic: "5×5",
    wrap: "5×5",
  },
  howTitle: "O que treina",
  trainsLabel: "O que treina.",
  practiceLabel: "Como praticar.",
  trains: {
    patterns:
      "O efeito em cruz. Um toque inverte aquela lanterna e as vizinhas ortogonais — nunca as diagonais. A ideia é enxergar essa pegada, menor na borda e no canto.",
    symmetry:
      "Cancelamento e simetria. A ordem não muda o resultado, e tocar duas vezes a mesma lanterna é o mesmo que não tocar. Alguns desenhos são espelho de si mesmos.",
    classic:
      "Perseguir as luzes de cima para baixo e ler a última linha. Este é o tamanho tradicional: o sistema é singular, então um desenho aleatório muitas vezes não tem solução. Cada partida daqui foi montada com toques de verdade, então sempre existe uma. O par é o conjunto mais curto — pode ser menor do que a primeira perseguição que você achar.",
    wrap:
      "A mesma paridade num toro. A esquerda encontra a direita, o topo encontra a base. Uma perseguição que ignora o envolvimento mente.",
  },
  practice: {
    patterns:
      "Toque uma lanterna e diga quais casas mudaram. Planeje um conjunto, não uma sequência. Se uma tentativa atrapalhar, toque de novo as mesmas lanternas — isso anula a tentativa.",
    symmetry:
      "Se o desenho for simétrico, experimente um conjunto simétrico. Observe pares que se desfazem: dois toques na mesma lanterna saem do plano. O par é o tamanho do menor conjunto, não o número de experimentos.",
    classic:
      "Persiga para baixo. Para cada lanterna acesa, toque a que está exatamente embaixo, linha por linha, até só a última linha poder continuar acesa. Esse desenho de baixo é um código: diz quais lanternas da primeira linha tocar antes de perseguir de novo. Marque essas, persiga desde o topo outra vez, e o tabuleiro apaga. Vários códigos da primeira linha podem ser equivalentes; a dica marca uma lanterna de um conjunto mínimo para a posição atual.",
    wrap:
      "Dá para perseguir, mas um toque na última linha também inverte a primeira, e um toque na lateral inverte o lado oposto. Não confie no roteiro do tabuleiro aberto. Peça uma dica quando quiser uma lanterna que pertence a uma solução mínima da posição de agora — ela muda depois de cada toque.",
  },
  moves: "Toques",
  par: "Par",
  parHelp: "O par é o número mínimo real de toques desde o início desta partida.",
  abovePar: "Acima do par — ainda dá para apagar, mas já não fica perfeito.",
  undo: "Desfazer",
  restart: "Reiniciar",
  hint: "Dica",
  newPuzzle: "Nova",
  mute: "Silenciar",
  unmute: "Ativar som",
  wins: "Vitórias",
  atPar: "No par",
  solvedTitle: "Tudo apagado",
  solvedBody: "{moves} toques · par {par}",
  solvedPerfect: "Perfeito — você fez o par.",
  solvedOver: "Resolvido acima do par. Reinicie se quiser o conjunto curto.",
  lit: "acesa",
  dark: "apagada",
  lanternLabel: "Linha {row}, coluna {col}, {state}",
  boardLabel: "Tabuleiro de lanternas",
  hintWhere: "Dica: linha {row}, coluna {col}. Essa lanterna está numa solução mínima.",
  solvedLive: "Tudo apagado. {moves} toques. Par {par}.",
  skip: "Ir para as lanternas",
};
