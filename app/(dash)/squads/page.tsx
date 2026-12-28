import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Atualiza } from "@/components/atualiza";
import { Squads } from "@/components/squads";
import { exigirPerfil } from "@/lib/perfil";
import { lerTurma } from "@/lib/turma";

export const metadata: Metadata = { title: "Squads | Estratégia na Prática" };

export default async function PaginaSquads() {
  if ((await exigirPerfil()).papel !== "professor") redirect("/squad");
  const { turma, alunos } = await lerTurma();
  return (
    <>
      <Squads alunos={alunos} squads={turma.squads} confirmada={Boolean(turma.confirmada_em)} />
      <Atualiza />
    </>
  );
}
