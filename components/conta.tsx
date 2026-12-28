"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { traduzErro } from "@/lib/erros";
import { Sair } from "./sair";
import { supabaseNavegador } from "@/lib/supabase/navegador";

type Modo = "entrar" | "cadastro" | "codigo";

const TEXTOS = {
  entrar: { apoio: "Entre com seu e-mail e sua senha.", botao: "Entrar" },
  cadastro: { apoio: "Preencha seu crachá da turma.", botao: "Criar cadastro" },
  codigo: { apoio: "Falta o código da turma para liberar seu crachá.", botao: "Continuar" },
};

const iniciais = (nome: string) => {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  const pontas = partes.length > 1 ? [partes[0], partes[partes.length - 1]] : partes;
  return pontas.map((p) => p[0].toUpperCase()).join("");
};

/**
 * O login roda no navegador, e não no servidor, porque o Supabase limita tentativas por IP.
 * Pelo servidor, a turma inteira contaria como um só.
 */
export function Conta({ modo: inicial }: { modo: Modo }) {
  const [modo, setModo] = useState(inicial);
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const campo = new FormData(e.currentTarget);
    const texto = (nome: string) => String(campo.get(nome) ?? "");
    const conta = { email: texto("email").trim(), password: texto("senha") };
    setErro("");
    setEnviando(true);
    try {
      const supabase = supabaseNavegador();
      if (modo === "entrar") {
        const { error } = await supabase.auth.signInWithPassword(conta);
        if (error) return setErro(traduzErro(error));
      }
      if (modo === "cadastro") {
        const { data, error } = await supabase.auth.signUp(conta);
        if (error) return setErro(traduzErro(error));
        if (!data.session) return setAviso("Enviamos um link para o seu e-mail. Confirme por lá e depois entre.");
      }
      if (modo !== "entrar") {
        const { error } = await supabase.rpc("entrar_na_turma", { p_nome: texto("nome"), p_codigo: texto("codigo") });
        if (error) {
          // A conta já existe: daqui em diante só faltam o nome e o código.
          setModo("codigo");
          return setErro(traduzErro(error));
        }
      }
      // Recarrega tudo para o servidor ler a sessão nova.
      location.assign("/aulas");
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="cracha">
      <div className="cracha-topo">
        <img src="/fgv.png" alt="FGV" width={693} height={125} />
        <span>Verão 2027</span>
      </div>
      <h1>Estratégia na Prática</h1>
      <p className="apoio">{aviso || TEXTOS[modo].apoio}</p>
      {aviso ? <Link className="btn" href="/entrar">Entrar</Link> : (
        <form className="form" onSubmit={enviar}>
          {modo !== "entrar" && (
            <div className="titular">
              <span className="foto" aria-hidden="true">
                {iniciais(nome) || <svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>}
              </span>
              <label>
                Nome completo
                <input name="nome" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" required minLength={3} maxLength={80} />
              </label>
            </div>
          )}
          {modo !== "codigo" && (
            <>
              <label>E-mail<input name="email" type="email" autoComplete="email" required /></label>
              <label>
                Senha
                <input
                  name="senha" type="password" required minLength={modo === "cadastro" ? 8 : undefined}
                  autoComplete={modo === "cadastro" ? "new-password" : "current-password"}
                />
                {modo === "cadastro" && <small>Senha nova, com 8 caracteres ou mais.</small>}
              </label>
            </>
          )}
          {modo !== "entrar" && (
            <label>
              Código da turma
              <input name="codigo" className="codigo" autoComplete="off" autoCapitalize="characters" spellCheck={false} required maxLength={20} />
              <small>O professor passa o código na aula.</small>
            </label>
          )}
          <p className="erro" role="alert">{erro}</p>
          <button className="btn" disabled={enviando}>{enviando ? "Aguarde" : TEXTOS[modo].botao}</button>
        </form>
      )}
      {modo === "entrar" && <p className="troca">Primeira vez aqui? <Link href="/cadastro">Criar cadastro</Link></p>}
      {modo === "cadastro" && !aviso && <p className="troca">Já tem cadastro? <Link href="/entrar">Entrar</Link></p>}
      {modo === "codigo" && <p className="troca">Não é você? <Sair /></p>}
      <p className="cracha-pe">Acesso só ao site da disciplina. Não use a senha dos sistemas da FGV.</p>
    </div>
  );
}
