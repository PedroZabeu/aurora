import { cache } from "react";
import { supabaseServidor } from "./supabase/servidor";

/** "onde" é a tela em que o aluno está agora, ou nulo se ele está offline. */
export type Aluno = { id: string; nome: string; squad: number | null; onde: string | null };
export type Turma = { codigo: string; squads: number | null; confirmada_em: string | null };
export type Colega = { id: string; nome: string; squad: number };

/** Só o professor recebe a turma e a lista. */
export const lerTurma = cache(async () => {
  const supabase = await supabaseServidor();
  const [turma, alunos] = await Promise.all([
    supabase.from("turma").select("codigo, squads, confirmada_em").single<Turma>(),
    supabase.rpc("listar_alunos").returns<Aluno[]>(),
  ]);
  if (turma.error) throw new Error(turma.error.message);
  if (alunos.error) throw new Error(alunos.error.message);
  return { turma: turma.data, alunos: alunos.data as Aluno[] };
});

/** O squad do aluno logado, com ele incluído. Vazio até o professor confirmar o sorteio. */
export const lerMeuSquad = cache(async () => {
  const supabase = await supabaseServidor();
  const { data, error } = await supabase.rpc("meu_squad").returns<Colega[]>();
  if (error) throw new Error(error.message);
  return data as Colega[];
});
