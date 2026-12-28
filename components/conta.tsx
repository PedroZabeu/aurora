"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { traduzErro } from "@/lib/erros";
import { supabaseNavegador } from "@/lib/supabase/navegador";

type Modo = "entrar" | "cadastro" | "codigo";

const TEXTOS = {
  entrar: { titulo: "Entrar", botao: "Entrar" },
  cadastro: { titulo: "Criar cadastro", botao: "Criar cadastro" },
  codigo: { titulo: "Entrar na turma", botao: "Continuar" },
};

/**
 * O login roda no navegador, e não no servidor, porque o Supabase limita tentativas por IP.
 * Pelo servidor, a turma inteira contaria como um só.
 */
export function Conta({ modo: inicial }: { modo: Modo }) {
  const [modo, setModo] = useState(inicial);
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

  if (aviso) return <><h1>Falta um passo</h1><p className="intro">{aviso}</p><Link className="btn" href="/entrar">Entrar</Link></>;

  return (
    <>
      <h1>{TEXTOS[modo].titulo}</h1>
      <form className="form" onSubmit={enviar}>
        {modo !== "entrar" && (
          <label>Nome completo<input name="nome" autoComplete="name" required minLength={3} maxLength={80} /></label>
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
              {modo === "cadastro" && <small>Pelo menos 8 caracteres.</small>}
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
      {modo === "entrar" && <p className="troca">Primeira vez aqui? <Link href="/cadastro">Criar cadastro</Link></p>}
      {modo === "cadastro" && <p className="troca">Já tem cadastro? <Link href="/entrar">Entrar</Link></p>}
    </>
  );
}
