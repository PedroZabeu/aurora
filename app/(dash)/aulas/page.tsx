import type { Metadata } from "next";
import Link from "next/link";
import { AULAS } from "@/lib/conteudo";
import { exigirPerfil } from "@/lib/perfil";

export const metadata: Metadata = { title: "Aulas | Estratégia na Prática" };

export default async function Aulas() {
  await exigirPerfil();
  return (
    <>
      <h1>Aulas</h1>
      <p className="intro">De 4 a 12 de janeiro de 2027, das 9:00 às 12:40, online.</p>
      <ol className="aulas">
        {AULAS.map((a) => {
          const linha = <><span>{a.data}</span><b>{a.titulo}</b><p>{a.texto}</p></>;
          return (
            <li key={a.data}>
              {a.href ? <Link className="aula" href={a.href}>{linha}<em>Abrir</em></Link> : <div className="aula">{linha}</div>}
            </li>
          );
        })}
      </ol>
      <p className="nota">
        Prof. Miguel Caldas, em parceria com a VOLIX. A Aurora é uma empresa fictícia, criada para fins didáticos.
      </p>
    </>
  );
}
