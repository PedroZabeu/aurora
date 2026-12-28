import { cache } from "react";
import { supabaseServidor } from "./supabase/servidor";

/** Itens abertos aos alunos: "conceitos", "aula-1" a "aula-7" e "prova-1" a "prova-7". */
export const lerAbertas = cache(async () => {
  const supabase = await supabaseServidor();
  const { data, error } = await supabase.from("liberacoes").select("item").eq("aberta", true).returns<{ item: string }[]>();
  if (error) throw new Error(error.message);
  return new Set(data.map((l) => l.item));
});
