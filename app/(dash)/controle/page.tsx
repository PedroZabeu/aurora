import type { Metadata } from "next";
import Link from "next/link";
import { Alunos } from "@/components/alunos";
import { Atualiza } from "@/components/atualiza";
import { Interruptor } from "@/components/interruptor";
import { AULAS } from "@/lib/conteudo";
import { lerAbertas } from "@/lib/liberacoes";
import { nomeDaTela } from "@/lib/nomes";
import { exigirProfessor } from "@/lib/perfil";
import { supabaseServidor } from "@/lib/supabase/servidor";
import { lerTurma } from "@/lib/turma";

export const metadata: Metadata = { title: "Controle | Estratégia na Prática" };

export default async function Controle({ searchParams }: { searchParams: Promise<{ aba?: string }> }) {
  await exigirProfessor();
  const verAlunos = (await searchParams).aba === "alunos";
  const supabase = await supabaseServidor();
  const [abertas, { turma, alunos }, provas] = await Promise.all([lerAbertas(), lerTurma(), supabase.rpc("provas_com_questoes")]);
  if (provas.error) throw new Error(provas.error.message);
  const comQuestoes = provas.data as number[];
  const online = alunos.filter((a) => a.onde);
  const telas = [...new Set(online.map((a) => a.onde!))].sort();

  return (
    <>
      <h1>Controle</h1>
      <nav className="abas" aria-label="Controle">
        <Link href="/controle" aria-current={verAlunos ? undefined : "page"}>Liberações</Link>
        <Link href="/controle?aba=alunos" aria-current={verAlunos ? "page" : undefined}>Alunos <span>{online.length} online</span></Link>
      </nav>
      {verAlunos ? (
        <>
          <div className="painel">
            <div><small>Cadastrados</small><strong>{alunos.length}</strong></div>
            <div><small>Online</small><strong>{online.length}</strong></div>
            {telas.map((t) => <div key={t}><small>{nomeDaTela(t)}</small><strong>{online.filter((a) => a.onde === t).length}</strong></div>)}
            <div><small>Código da turma</small><strong className="codigo">{turma.codigo}</strong></div>
          </div>
          {alunos.length > 0 && <Alunos alunos={alunos} />}
        </>
      ) : (
        <div className="tabela">
          <div className="cab"><span>Item</span><span>Aula</span><span>Prova</span></div>
          <div>
            <Link href="/conceitos"><b>Conceitos</b></Link>
            <Interruptor item="conceitos" nome="os Conceitos" aberta={abertas.has("conceitos")} />
          </div>
          {AULAS.map((a, i) => {
            const n = i + 1;
            return (
              <div key={n}>
                <Link href={`/aulas/${n}`}><b>Aula {n}</b><span>{a.data}, {a.titulo}</span></Link>
                <Interruptor item={`aula-${n}`} nome={`a aula ${n}`} aberta={abertas.has(`aula-${n}`)} />
                <Interruptor item={`prova-${n}`} nome={`a prova da aula ${n}`} aberta={abertas.has(`prova-${n}`)} vazia={!comQuestoes.includes(n)} />
              </div>
            );
          })}
        </div>
      )}
      <Atualiza />
    </>
  );
}
