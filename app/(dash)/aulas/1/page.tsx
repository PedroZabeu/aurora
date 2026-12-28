import type { Metadata } from "next";
import Link from "next/link";
import { Ferramentas } from "@/components/ferramentas";

export const metadata: Metadata = { title: "Aula 1 | Estratégia na Prática" };

export default function Aula1() {
  return (
    <>
      <Link className="voltar" href="/aulas">Todas as aulas</Link>
      <h1>Definir o problema</h1>
      <p className="data">Aula 1, segunda, 4 de janeiro</p>
      <p className="intro">
        Uma rede de farmácias quer abrir capital, e os investidores questionaram a margem. Antes de entrar no case,
        cinco ferramentas em um exemplo só: a Ana ganha R$ 2.000 por mês e, há três meses, passou a gastar R$ 2.300.
      </p>
      <Ferramentas />
    </>
  );
}
