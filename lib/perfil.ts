import { redirect } from "next/navigation";
import { cache } from "react";
import { supabaseServidor } from "./supabase/servidor";

export type Perfil = { id: string; nome: string; papel: "aluno" | "professor"; squad: number | null; senha_provisoria: boolean };

/** Sessão e perfil de quem está acessando. O perfil é nulo enquanto falta o código da turma. */
export const lerSessao = cache(async () => {
  const supabase = await supabaseServidor();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims.sub;
  if (!id) return { logado: false, email: null, perfil: null };
  const { data: perfil, error } = await supabase
    .from("perfis").select("id, nome, papel, squad, senha_provisoria").eq("id", id).maybeSingle<Perfil>();
  if (error) throw new Error(error.message);
  return { logado: true, email: data.claims.email ?? null, perfil };
});

/** Toda página do dash chama esta função antes de mostrar qualquer coisa. */
export async function exigirPerfil(): Promise<Perfil> {
  const { logado, perfil } = await lerSessao();
  if (!logado) redirect("/entrar");
  if (!perfil) redirect("/cadastro");
  if (perfil.senha_provisoria) redirect("/senha");
  return perfil;
}
