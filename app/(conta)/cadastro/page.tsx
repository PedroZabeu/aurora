import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Conta } from "@/components/conta";
import { lerSessao } from "@/lib/perfil";

export const metadata: Metadata = { title: "Cadastro | Estratégia na Prática" };

export default async function Cadastro() {
  const { logado, perfil } = await lerSessao();
  if (perfil) redirect("/aulas");
  return <Conta modo={logado ? "codigo" : "cadastro"} />;
}
