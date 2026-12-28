import type { Metadata } from "next";
import { exigirPerfil } from "@/lib/perfil";

export const metadata: Metadata = { title: "Prova | Estratégia na Prática" };

export default async function Prova() {
  await exigirPerfil();
  return (
    <>
      <h1>Prova</h1>
      <div className="vazio">
        <h2>A prova ainda não está aberta</h2>
        <p>Serão 10 questões, com 30 segundos para responder a cada uma.</p>
      </div>
    </>
  );
}
