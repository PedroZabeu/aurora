import type { Metadata } from "next";
import { Atualiza } from "@/components/atualiza";
import { Ferramentas } from "@/components/ferramentas";
import { DeckScq } from "@/components/scq/deck";
import { Interruptor } from "@/components/interruptor";
import { lerAbertas } from "@/lib/liberacoes";
import { exigirPerfil } from "@/lib/perfil";

export const metadata: Metadata = { title: "Conceitos | Estratégia na Prática" };

export default async function Conceitos() {
  const { papel } = await exigirPerfil();
  const aberta = (await lerAbertas()).has("conceitos");
  if (papel === "professor")
    return (
      <>
        <div className="linha-topo"><h1>Conceitos</h1><Interruptor item="conceitos" nome="os Conceitos" aberta={aberta} /></div>
        <DeckScq />
        <Ferramentas />
        <Atualiza />
      </>
    );
  return <><h1>Conceitos</h1>{aberta ? <><DeckScq /><Ferramentas /></> : <div className="vazio"><h2>Fechado</h2></div>}</>;
}
