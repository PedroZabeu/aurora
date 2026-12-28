import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Atualiza } from "@/components/atualiza";
import { Avatar } from "@/components/avatar";
import { ComecarProva } from "@/components/comecar-prova";
import { Interruptor } from "@/components/interruptor";
import { AULAS } from "@/lib/conteudo";
import { lerAbertas } from "@/lib/liberacoes";
import { exigirPerfil } from "@/lib/perfil";
import type { Prova, Resumo } from "@/lib/prova";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { lerMeuSquad, lerTurma } from "@/lib/turma";

type Props = { params: Promise<{ n: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Aula ${(await params).n} | Estratégia na Prática` };
}

const Numero = ({ nome, valor }: { nome: string; valor: string | number }) => <div><small>{nome}</small><strong>{valor}</strong></div>;

export default async function Aula({ params }: Props) {
  const { n } = await params;
  if (!/^[1-7]$/.test(n)) notFound();
  const numero = Number(n);
  const aula = AULAS[numero - 1];
  const eu = await exigirPerfil();
  const abertas = await lerAbertas();
  const aberta = abertas.has(`aula-${n}`);
  const supabase = await supabaseServidor();

  const objetivo = (
    <section className="bloco">
      <h2>Objetivo</h2>
      <ul>{aula.objetivos.map((o) => <li key={o}>{o}</li>)}</ul>
      {numero === 1 && <Link className="btn" href="/conceitos">Conceitos</Link>}
    </section>
  );
  const data = <p className="data">Aula {n}, {aula.dia}</p>;

  if (eu.papel === "professor") {
    const [{ alunos }, resumo] = await Promise.all([lerTurma(), supabase.rpc("resumir_prova", { p_aula: numero })]);
    if (resumo.error) throw new Error(resumo.error.message);
    const r = resumo.data as Resumo;
    return (
      <>
        <div className="linha-topo"><h1>{aula.titulo}</h1><Interruptor item={`aula-${n}`} nome={`a aula ${n}`} aberta={aberta} /></div>
        {data}
        <div className="duas">
          {objetivo}
          <section className="bloco">
            <h2>Online</h2>
            <div className="numeros"><div><strong>{alunos.filter((a) => a.onde === `aula-${n}`).length} de {alunos.length}</strong></div></div>
          </section>
        </div>
        <section className="bloco">
          <div className="linha-topo">
            <h2>Prova</h2>
            <Interruptor item={`prova-${n}`} nome={`a prova da aula ${n}`} aberta={abertas.has(`prova-${n}`)} vazia={!r.questoes} />
          </div>
          {r.questoes > 0 && (
            <div className="numeros">
              <Numero nome="Questões" valor={r.questoes} />
              <Numero nome="Por questão" valor="30 s" />
              {r.comecaram > 0 && <Numero nome="Terminaram" valor={`${r.terminaram} de ${r.alunos}`} />}
              {r.media !== null && <Numero nome="Média" valor={r.media.toLocaleString("pt-BR", { minimumFractionDigits: 1 })} />}
            </div>
          )}
        </section>
        <Atualiza />
      </>
    );
  }

  const [squad, resposta] = await Promise.all([lerMeuSquad(), supabase.rpc("ler_prova", { p_aula: numero })]);
  if (resposta.error) throw new Error(resposta.error.message);
  const prova = resposta.data as Prova;
  const titulo = <><h1>{aula.titulo}</h1>{data}</>;
  if (!aberta && prova.situacao === "fechada") return <>{titulo}<div className="vazio"><h2>Fechada</h2></div></>;

  const estado = { fechada: "Fechada", aberta: "Aberta", encerrada: "Encerrada", andamento: "Em andamento", enviada: "Enviada", corrigida: "Encerrada" }[prova.situacao];
  const podeFazer = prova.situacao === "aberta" || prova.situacao === "andamento";
  return (
    <>
      {titulo}
      {aberta ? (
        <div className="duas">
          {objetivo}
          <section className="bloco">
            <h2>{squad.length ? `Seu squad: ${squad[0].squad}` : "Seu squad"}</h2>
            {squad.length ? (
              <ul className="colegas">
                {squad.map((c) => <li key={c.id}><Avatar nome={c.nome} /><span>{c.nome}{c.id === eu.id && <small>Você</small>}</span></li>)}
              </ul>
            ) : <p className="rotulo">A sortear</p>}
          </section>
        </div>
      ) : <div className="vazio"><h2>Conteúdo fechado</h2></div>}
      <section className="bloco">
        <div className="linha-topo"><h2>Prova</h2><span className="rotulo">{podeFazer && <i />}{estado}</span></div>
        {podeFazer && (
          <>
            <div className="numeros">
              <Numero nome="Questões" valor={prova.total} />
              <Numero nome="Por questão" valor="30 s" />
              <Numero nome="Pausa" valor="Não" />
            </div>
            <ComecarProva aula={numero} continuar={prova.situacao === "andamento"} />
          </>
        )}
        {prova.situacao === "corrigida" && <div className="numeros"><Numero nome="Nota" valor={`${prova.acertos} de ${prova.total}`} /></div>}
      </section>
    </>
  );
}
