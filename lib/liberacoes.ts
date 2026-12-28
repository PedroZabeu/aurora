import { redirect } from "next/navigation";
import { cache } from "react";
import { exigirPerfil } from "./perfil";
import { supabaseServidor } from "./supabase/servidor";

/** Itens abertos aos alunos: "aula-1" a "aula-7" e "prova". */
export const lerAbertas = cache(async () => {
  const supabase = await supabaseServidor();
  const { data, error } = await supabase.from("liberacoes").select("item").eq("aberta", true).returns<{ item: string }[]>();
  if (error) throw new Error(error.message);
  return new Set(data.map((l) => l.item));
});

/** Chamar antes de montar o conteúdo: com a aula fechada, o texto nem sai do servidor. O professor sempre vê. */
export async function exigirAula(numero: number) {
  const { papel } = await exigirPerfil();
  const aberta = (await lerAbertas()).has(`aula-${numero}`);
  if (!aberta && papel !== "professor") redirect("/aulas");
  return { aberta, papel };
}
