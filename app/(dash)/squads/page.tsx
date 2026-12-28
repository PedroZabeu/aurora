import type { Metadata } from "next";
import { Atualiza } from "@/components/atualiza";
import { SquadsProfessor } from "@/components/squads-professor";
import { exigirPerfil, type Perfil } from "@/lib/perfil";
import { supabaseServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Squads | Estratégia na Prática" };

export default async function Squads() {
  const eu = await exigirPerfil();
  const supabase = await supabaseServidor();
  const { data, error } = await supabase
    .from("perfis").select("id, nome, papel, squad, senha_provisoria").eq("papel", "aluno").order("nome").returns<Perfil[]>();
  if (error) throw new Error(error.message);

  if (eu.papel === "professor") {
    const { data: turma, error: falha } = await supabase
      .from("turma").select("codigo, squads").single<{ codigo: string; squads: number | null }>();
    if (falha) throw new Error(falha.message);
    return (
      <>
        <h1>Squads</h1>
        <SquadsProfessor alunos={data} codigo={turma.codigo} squads={turma.squads} />
        <Atualiza />
      </>
    );
  }

  const numeros = [...new Set(data.flatMap((a) => a.squad ?? []))].sort((a, b) => a - b);
  if (eu.squad) numeros.sort((a, b) => Number(b === eu.squad) - Number(a === eu.squad));
  return (
    <>
      <h1>{eu.squad ? `Você está no squad ${eu.squad}` : "Squads"}</h1>
      {!eu.squad && (
        <div className="vazio">
          <h2>{numeros.length ? "Você ainda não tem squad" : "Os squads ainda não foram sorteados"}</h2>
          <p>
            {numeros.length
              ? "O sorteio já aconteceu. O professor vai colocar você em um squad."
              : "O sorteio acontece na primeira aula, em 4 de janeiro. O resultado aparece aqui."}
          </p>
        </div>
      )}
      <ul className="squads">
        {numeros.map((n) => (
          <li key={n} className={n === eu.squad ? "meu" : undefined}>
            <h2>Squad {n}</h2>
            <ul>{data.filter((a) => a.squad === n).map((a) => <li key={a.id}>{a.nome}</li>)}</ul>
          </li>
        ))}
      </ul>
      <Atualiza />
    </>
  );
}
