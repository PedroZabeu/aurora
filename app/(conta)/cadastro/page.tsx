import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Conta } from "@/components/conta";
import { Sair } from "@/components/sair";
import { lerSessao } from "@/lib/perfil";

export const metadata: Metadata = { title: "Cadastro | Estratégia na Prática" };

export default async function Cadastro() {
  const { logado, perfil } = await lerSessao();
  if (perfil) redirect("/aulas");
  if (!logado) return <Conta modo="cadastro" />;
  return <><Conta modo="codigo" /><p className="troca">Não é você? <Sair /></p></>;
}
