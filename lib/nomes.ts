export function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  const pontas = partes.length > 1 ? [partes[0], partes[partes.length - 1]] : partes;
  return pontas.map((p) => p[0].toUpperCase()).join("");
}

/** Nome da tela que a presença grava no banco. */
export const nomeDaTela = (onde: string) =>
  ({ conceitos: "Conceitos", squad: "Meu squad" })[onde] ?? `Aula ${onde.slice(5)}`;

export const contar = (n: number) => `${n} ${n === 1 ? "aluno" : "alunos"}`;
