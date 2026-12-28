import { redirect } from "next/navigation";
import { AULAS } from "@/lib/conteudo";
import { lerAbertas } from "@/lib/liberacoes";
import { exigirPerfil } from "@/lib/perfil";

/** Entrada do dash: o professor cai no Controle, e o aluno, na última aula aberta. */
export default async function Entrada() {
  const { papel } = await exigirPerfil();
  if (papel === "professor") redirect("/controle");
  const abertas = await lerAbertas();
  const ultima = AULAS.findLastIndex((_, i) => abertas.has(`aula-${i + 1}`) || abertas.has(`prova-${i + 1}`));
  redirect(`/aulas/${Math.max(ultima, 0) + 1}`);
}
