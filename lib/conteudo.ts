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

type Aula = { data: string; titulo: string; texto: string; href?: string };

// Só tem href a aula que já tem página.
export const AULAS: Aula[] = [
  { data: "seg, 4/1", titulo: "Kick-off e estruturação", texto: "Definir o problema e montar a árvore de hipóteses", href: "/aulas/1" },
  { data: "ter, 5/1", titulo: "Análise externa", texto: "Entender o mercado e a posição frente à concorrência" },
  { data: "qua, 6/1", titulo: "Diagnóstico interno", texto: "Abrir a DRE e localizar a diferença de margem" },
  { data: "qui, 7/1", titulo: "Estratégia I: alavancas", texto: "Avaliar preço, mix e canais" },
  { data: "sex, 8/1", titulo: "Estratégia II: impacto", texto: "Simular o resultado e testar as premissas" },
  { data: "seg, 11/1", titulo: "Storyline e steering committee", texto: "Montar a história e testá-la com o cliente" },
  { data: "ter, 12/1", titulo: "Apresentação final ao board", texto: "Recomendar e defender a decisão" },
];
