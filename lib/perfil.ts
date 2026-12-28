import { redirect } from "next/navigation";
import { cache } from "react";
import { supabaseServidor } from "./supabase/servidor";

export type Perfil = { id: string; nome: string; papel: "aluno" | "professor"; senha_provisoria: boolean };

/** Id e e-mail de quem está logado, ou nulo. */
export const lerConta = cache(async () => {
  const supabase = await supabaseServidor();
  const { data } = await supabase.auth.getClaims();
  return data ? { id: data.claims.sub, email: data.claims.email ?? null } : null;
});

/** Sessão e perfil de quem está acessando. O perfil é nulo enquanto falta o código da turma. */
export const lerSessao = cache(async () => {
  const conta = await lerConta();
  if (!conta) return { logado: false, email: null, perfil: null };
  const supabase = await supabaseServidor();
  const { data: perfil, error } = await supabase
    .from("perfis").select("id, nome, papel, senha_provisoria").eq("id", conta.id).maybeSingle<Perfil>();
  if (error) throw new Error(error.message);
  return { logado: true, email: conta.email, perfil };
});

/** Toda página do dash chama esta função antes de mostrar qualquer coisa. */
export async function exigirPerfil(): Promise<Perfil> {
  const { logado, perfil } = await lerSessao();
  if (!logado) redirect("/entrar");
  if (!perfil) redirect("/cadastro");
  if (perfil.senha_provisoria) redirect("/senha");
  return perfil;
}

export async function exigirProfessor() {
  const perfil = await exigirPerfil();
  if (perfil.papel !== "professor") redirect("/aulas");
  return perfil;
}
