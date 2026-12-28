import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Interruptor } from "@/components/interruptor";
import { AULAS } from "@/lib/conteudo";
import { lerAbertas } from "@/lib/liberacoes";
import { exigirPerfil } from "@/lib/perfil";

export const metadata: Metadata = { title: "Controle | Estratégia na Prática" };

export default async function Controle() {
  const { papel } = await exigirPerfil();
  if (papel !== "professor") redirect("/aulas");
  const abertas = await lerAbertas();
  return (
    <>
      <h1>Controle</h1>
      <p className="intro">Escolha o que os alunos podem abrir. A tela deles muda em cerca de 10 segundos.</p>
      <ul className="aulas controle">
        {AULAS.map((a, i) => (
          <li key={a.data}>
            <span>{a.data}</span>
            <b>{a.titulo}</b>
            <Interruptor
              item={`aula-${i + 1}`} nome={`a aula ${i + 1}`} aberta={abertas.has(`aula-${i + 1}`)}
              indisponivel={a.href ? undefined : "Sem conteúdo ainda"}
            />
          </li>
        ))}
      </ul>
      <ul className="aulas controle">
        <li>
          <span>10 questões</span>
          <b>Prova</b>
          <Interruptor item="prova" nome="a prova" aberta={abertas.has("prova")} indisponivel="Ainda não disponível" />
        </li>
      </ul>
    </>
  );
}
