import type { Metadata } from "next";
import Link from "next/link";
import { Atualiza } from "@/components/atualiza";
import { Ferramentas } from "@/components/ferramentas";
import { exigirAula } from "@/lib/liberacoes";

export const metadata: Metadata = { title: "Aula 1 | Estratégia na Prática" };

export default async function Aula1() {
  const { aberta } = await exigirAula(1);
  return (
    <>
      <Link className="voltar" href="/aulas">Todas as aulas</Link>
      {!aberta && <p className="aviso">Só você vê esta aula. Para abrir aos alunos, use o <Link href="/controle">Controle</Link>.</p>}
      <h1>Definir o problema</h1>
      <p className="data">Aula 1, segunda, 4 de janeiro</p>
      <p className="intro">
        Uma rede de farmácias quer abrir capital, e os investidores questionaram a margem. Antes de entrar no case,
        cinco ferramentas em um exemplo só: a Ana ganha R$ 2.000 por mês e, há três meses, passou a gastar R$ 2.300.
      </p>
      <Ferramentas />
      <Atualiza />
    </>
  );
}
