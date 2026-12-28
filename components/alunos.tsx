"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { traduzErro } from "@/lib/erros";
import { nomeDaTela } from "@/lib/nomes";
import { supabaseNavegador } from "@/lib/supabase/navegador";
import type { Aluno } from "@/lib/turma";
import { Dialogo } from "./dialogo";
import { Opcoes } from "./opcoes";

type Pedido = { tipo: "senha" | "remover"; aluno: Aluno; senha?: string };

export function Alunos({ alunos }: { alunos: Aluno[] }) {
  const router = useRouter();
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const abrir = (tipo: Pedido["tipo"], aluno: Aluno) => { setErro(""); setPedido({ tipo, aluno }); };

  async function confirmar() {
    if (!pedido) return;
    setErro("");
    setOcupado(true);
    try {
      const funcao = pedido.tipo === "senha" ? "gerar_senha_provisoria" : "remover_aluno";
      const { data, error } = await supabaseNavegador().rpc(funcao, { p_aluno: pedido.aluno.id });
      if (error) return setErro(traduzErro(error));
      setPedido(pedido.tipo === "senha" ? { ...pedido, senha: data } : null);
      router.refresh();
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <>
      <div className="tabela alunos">
        <div className="cab"><span>Aluno</span><span>Agora</span><span>Squad</span></div>
        {[...alunos].sort((a, b) => Number(!a.onde) - Number(!b.onde)).map((a) => (
          <div key={a.id}>
            <b>{a.nome}</b>
            <span className={a.onde ? "on" : undefined}>{a.onde ? nomeDaTela(a.onde) : "Offline"}</span>
            <span>{a.squad ?? "–"}</span>
            <Opcoes
              rotulo={`Opções de ${a.nome}`}
              opcoes={[
                { nome: "Senha provisória", aoEscolher: () => abrir("senha", a) },
                { nome: "Remover", perigo: true, aoEscolher: () => abrir("remover", a) },
              ]}
            />
          </div>
        ))}
      </div>
      {pedido && (
        <Dialogo titulo={pedido.tipo === "senha" ? "Senha provisória" : "Remover aluno?"} aoFechar={() => setPedido(null)}>
          <p>{pedido.aluno.nome}</p>
          {pedido.tipo === "senha" && !pedido.senha && <p>A senha atual deixa de funcionar.</p>}
          {pedido.senha && <strong className="codigo">{pedido.senha}</strong>}
          <p className="erro" role="alert">{erro}</p>
          <div className="acoes-tela">
            {pedido.senha ? <button type="button" className="btn" onClick={() => setPedido(null)}>Fechar</button> : (
              <>
                <button type="button" className="sutil" onClick={() => setPedido(null)}>Cancelar</button>
                <button type="button" className="btn" disabled={ocupado} onClick={confirmar}>{pedido.tipo === "senha" ? "Gerar" : "Remover"}</button>
              </>
            )}
          </div>
        </Dialogo>
      )}
    </>
  );
}
