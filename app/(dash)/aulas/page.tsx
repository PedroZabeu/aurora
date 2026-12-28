import type { Metadata } from "next";
import Link from "next/link";
import { Atualiza } from "@/components/atualiza";
import { AULAS } from "@/lib/conteudo";
import { lerAbertas } from "@/lib/liberacoes";
import { exigirPerfil } from "@/lib/perfil";

export const metadata: Metadata = { title: "Aulas | Estratégia na Prática" };

export default async function Aulas() {
  const { papel } = await exigirPerfil();
  const abertas = await lerAbertas();
  return (
    <>
      <h1>Aulas</h1>
      <p className="intro">De 4 a 12 de janeiro de 2027, das 9:00 às 12:40, online.</p>
      <ol className="aulas">
        {AULAS.map((a, i) => {
          const linha = <><span>{a.data}</span><b>{a.titulo}</b><p>{a.texto}</p></>;
          const abre = a.href && (papel === "professor" || abertas.has(`aula-${i + 1}`));
          return (
            <li key={a.data}>
              {abre ? <Link className="aula" href={a.href!} prefetch={false}>{linha}<em>Abrir</em></Link> : (
                <div className="aula">
                  {linha}
                  <svg className="cadeado" viewBox="0 0 24 24" role="img" aria-label="Fechada">
                    <rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="nota">
        Prof. Miguel Caldas, em parceria com a VOLIX. A Aurora é uma empresa fictícia, criada para fins didáticos.
      </p>
      <Atualiza />
    </>
  );
}
