import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Questao } from "@/components/questao";
import { exigirPerfil } from "@/lib/perfil";
import type { Prova } from "@/lib/prova";
import { supabaseServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Prova | Estratégia na Prática" };

export default async function PaginaProva({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  if (!/^[1-7]$/.test(n)) notFound();
  const { papel } = await exigirPerfil();
  if (papel === "professor") redirect(`/aulas/${n}`);
  const supabase = await supabaseServidor();
  const { data, error } = await supabase.rpc("ler_prova", { p_aula: Number(n) });
  if (error) throw new Error(error.message);
  const prova = data as Prova;
  if (prova.situacao !== "andamento") redirect(`/aulas/${n}`);
  return <Questao aula={Number(n)} inicial={prova} />;
}
