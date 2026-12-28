import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TrocarSenha } from "@/components/trocar-senha";
import { lerSessao } from "@/lib/perfil";

export const metadata: Metadata = { title: "Trocar senha | Estratégia na Prática" };

export default async function Senha() {
  const { email, perfil } = await lerSessao();
  if (!email) redirect("/entrar");
  return <TrocarSenha email={email} provisoria={perfil?.senha_provisoria ?? false} />;
}
