"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { traduzErro } from "@/lib/erros";
import type { Perfil } from "@/lib/perfil";
import { supabaseNavegador } from "@/lib/supabase/navegador";

type Props = { alunos: Perfil[]; codigo: string; squads: number | null };

export function SquadsProfessor({ alunos, codigo, squads }: Props) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [confirma, setConfirma] = useState<string | null>(null); // "sorteio" ou o id do aluno com as opções abertas
  const [provisoria, setProvisoria] = useState<{ nome: string; senha: string } | null>(null);
  const [salvando, iniciar] = useTransition();

  const chamar = (funcao: string, args: Record<string, unknown>) =>
    iniciar(async () => {
      setErro("");
      setConfirma(null);
      const { error } = await supabaseNavegador().rpc(funcao, args);
      if (error) setErro(traduzErro(error));
      router.refresh();
    });

  const gerarSenha = (a: Perfil) =>
    iniciar(async () => {
      setErro("");
      setConfirma(null);
      setProvisoria(null);
      const { data, error } = await supabaseNavegador().rpc("gerar_senha_provisoria", { p_aluno: a.id });
      if (error) setErro(traduzErro(error));
      else setProvisoria({ nome: a.nome, senha: data });
    });

  const numeros = Array.from({ length: squads ?? 0 }, (_, i) => i + 1);
  const semSquad = alunos.filter((a) => !a.squad);

  const linha = (a: Perfil) => (
    <li key={a.id}>
      <span>{a.nome}</span>
      {confirma === a.id ? (
        <span className="confirma">
          <button type="button" disabled={salvando} onClick={() => gerarSenha(a)}>Nova senha</button>
          <button type="button" className="perigo" disabled={salvando} onClick={() => chamar("remover_aluno", { p_aluno: a.id })}>Remover</button>
          <button type="button" onClick={() => setConfirma(null)}>Cancelar</button>
        </span>
      ) : (
        <span className="confirma">
          {squads && (
            <select
              aria-label={`Squad de ${a.nome}`} value={a.squad ?? ""} disabled={salvando}
              onChange={(e) => chamar("mover_aluno", { p_aluno: a.id, p_squad: Number(e.target.value) })}
            >
              {!a.squad && <option value="" disabled>Escolher</option>}
              {numeros.map((n) => <option key={n} value={n}>Squad {n}</option>)}
            </select>
          )}
          <button type="button" className="x" aria-label={`Opções de ${a.nome}`} onClick={() => setConfirma(a.id)}>⋯</button>
        </span>
      )}
    </li>
  );

  return (
    <>
      <div className="painel">
        <div><small>Código da turma</small><strong className="codigo">{codigo}</strong></div>
        <div><small>Cadastrados</small><strong>{alunos.length}</strong></div>
        <div className="painel-acao">
          {confirma === "sorteio" ? (
            <>
              <span>Refazer apaga os squads atuais.</span>
              <button type="button" className="btn" disabled={salvando} onClick={() => chamar("sortear_squads", { p_refazer: true })}>Refazer</button>
              <button type="button" className="btn claro" onClick={() => setConfirma(null)}>Cancelar</button>
            </>
          ) : squads ? (
            <button type="button" className="btn claro" disabled={salvando} onClick={() => setConfirma("sorteio")}>Sortear de novo</button>
          ) : (
            <button type="button" className="btn" disabled={salvando || !alunos.length} onClick={() => chamar("sortear_squads", {})}>Sortear squads</button>
          )}
        </div>
      </div>
      <p className="erro" role="alert">{erro}</p>
      <div role="status">
        {provisoria && (
          <div className="provisoria">
            <p>Senha provisória de <b>{provisoria.nome}</b>. Ela só aparece agora, e será trocada no próximo acesso.</p>
            <strong className="codigo">{provisoria.senha}</strong>
            <button type="button" className="btn claro" onClick={() => setProvisoria(null)}>Fechar</button>
          </div>
        )}
      </div>
      {!alunos.length && (
        <div className="vazio"><h2>Nenhum aluno cadastrado</h2><p>Passe o código à turma. Os nomes aparecem aqui conforme cada um se cadastra.</p></div>
      )}
      <ul className="squads editavel">
        {semSquad.length > 0 && <li><h2>{squads ? "Sem squad" : "Alunos"}</h2><ul>{semSquad.map(linha)}</ul></li>}
        {numeros.map((n) => (
          <li key={n}><h2>Squad {n}</h2><ul>{alunos.filter((a) => a.squad === n).map(linha)}</ul></li>
        ))}
      </ul>
    </>
  );
}
