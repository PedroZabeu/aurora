"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { traduzErro } from "@/lib/erros";
import { supabaseNavegador } from "@/lib/supabase/navegador";
import { Cracha } from "./cracha";
import { Sair } from "./sair";

/** Com a senha provisória, a troca é obrigatória e não pede a senha atual, que acabou de ser digitada. */
export function TrocarSenha({ email, provisoria }: { email: string; provisoria: boolean }) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const campo = new FormData(e.currentTarget);
    const nova = String(campo.get("nova"));
    if (nova !== campo.get("repetida")) return setErro("As duas senhas novas estão diferentes.");
    setErro("");
    setEnviando(true);
    try {
      const { auth } = supabaseNavegador();
      if (!provisoria) {
        const { error } = await auth.signInWithPassword({ email, password: String(campo.get("atual")) });
        if (error) return setErro(error.code === "invalid_credentials" ? "A senha atual está incorreta." : traduzErro(error));
      }
      const { error } = await auth.updateUser({ password: nova });
      if (error) return setErro(traduzErro(error));
      location.assign("/aulas");
    } catch {
      setErro("Sem conexão. Tente de novo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Cracha apoio={provisoria ? "Crie sua nova senha para continuar." : "Troque sua senha."}>
      <form className="form" onSubmit={enviar}>
        <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
        {!provisoria && <label>Senha atual<input name="atual" type="password" autoComplete="current-password" required /></label>}
        <label>
          Senha nova
          <input name="nova" type="password" autoComplete="new-password" required minLength={8} />
          <small>Com 8 caracteres ou mais.</small>
        </label>
        <label>Repita a senha nova<input name="repetida" type="password" autoComplete="new-password" required minLength={8} /></label>
        <p className="erro" role="alert">{erro}</p>
        <button className="btn" disabled={enviando}>{enviando ? "Aguarde" : "Salvar senha"}</button>
      </form>
      <p className="troca">{provisoria ? <>Não é você? <Sair /></> : <Link href="/aulas">Voltar sem trocar</Link>}</p>
    </Cracha>
  );
}
