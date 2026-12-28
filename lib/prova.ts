export type Prova =
  | { situacao: "fechada" | "aberta" | "encerrada" | "enviada"; total: number }
  | { situacao: "corrigida"; total: number; acertos: number }
  | { situacao: "andamento"; total: number; posicao: number; restam: number; enunciado: string; alternativas: string[] };

export type Resumo = { questoes: number; alunos: number; comecaram: number; terminaram: number; media: number | null };
