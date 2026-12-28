import type { Metadata } from "next";

export const metadata: Metadata = { title: "Squads | Estratégia na Prática" };

export default function Squads() {
  return (
    <>
      <h1>Squads</h1>
      <div className="vazio">
        <h2>Os squads ainda não foram sorteados</h2>
        <p>O sorteio acontece na primeira aula, em 4 de janeiro. Cada squad terá 4 ou 5 alunos.</p>
      </div>
    </>
  );
}
