import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Conta } from "@/components/conta";
import { lerSessao } from "@/lib/perfil";

export const metadata: Metadata = { title: "Entrar | Estratégia na Prática" };

export default async function Entrar() {
  if ((await lerSessao()).logado) redirect("/aulas");
  return <Conta modo="entrar" />;
}
