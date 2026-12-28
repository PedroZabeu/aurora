// Textos da landing e do programa.
// O site é público: não incluir a resposta do case, metas ou números da Aurora.

export const PASSOS = [
  { verbo: "Defina", resto: "o objetivo." },
  { verbo: "Desagregue", resto: "o problema em partes." },
  { verbo: "Priorize", resto: "o que tem maior impacto." },
  { verbo: "Planeje", resto: "as análises." },
  { verbo: "Analise", resto: "os dados." },
  { verbo: "Sintetize", resto: "os argumentos." },
  { verbo: "Comunique", resto: "com eficácia." },
] as const;

export const SCQ = [
  { nome: "Situação", texto: "A Ana ganha R$ 2.000 por mês e fechava o mês no zero." },
  { nome: "Complicação", texto: "Há três meses, passou a gastar R$ 2.300." },
  { nome: "Pergunta", texto: "Como eliminar o déficit de R$ 300 por mês em até 3 meses, sem mudar de apartamento?" },
] as const;

type Aula = { data: string; dia: string; titulo: string; objetivos: string[] };

export const AULAS: Aula[] = [
  {
    data: "seg, 4/1", dia: "segunda, 4 de janeiro", titulo: "Kick-off e estruturação",
    objetivos: ["Escrever a situação, a complicação e a pergunta", "Desagregar o problema em uma árvore de hipóteses", "Escolher por onde começar"],
  },
  { data: "ter, 5/1", dia: "terça, 5 de janeiro", titulo: "Análise externa", objetivos: ["Entender o mercado e a posição frente à concorrência"] },
  { data: "qua, 6/1", dia: "quarta, 6 de janeiro", titulo: "Diagnóstico interno", objetivos: ["Abrir a DRE e localizar a diferença de margem"] },
  { data: "qui, 7/1", dia: "quinta, 7 de janeiro", titulo: "Estratégia I: alavancas", objetivos: ["Avaliar preço, mix e canais"] },
  { data: "sex, 8/1", dia: "sexta, 8 de janeiro", titulo: "Estratégia II: impacto", objetivos: ["Simular o resultado e testar as premissas"] },
  { data: "seg, 11/1", dia: "segunda, 11 de janeiro", titulo: "Storyline e steering committee", objetivos: ["Montar a história e testá-la com o cliente"] },
  { data: "ter, 12/1", dia: "terça, 12 de janeiro", titulo: "Apresentação final ao board", objetivos: ["Recomendar e defender a decisão"] },
];
