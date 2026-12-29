import type { Metadata } from "next";
import { Atualiza } from "@/components/atualiza";
import { Ferramentas } from "@/components/ferramentas";
import { Deck } from "@/components/deck/deck";
import { Interruptor } from "@/components/interruptor";
import { lerAbertas } from "@/lib/liberacoes";
import { exigirPerfil } from "@/lib/perfil";

export const metadata: Metadata = { title: "Conceitos | Estratégia na Prática" };

function Decks() {
  return (
    <>
      <h2 className="titulo-deck">SCQ</h2>
      <Deck nome="scq" rotulo="SCQ" />
      <h2 className="titulo-deck">MECE</h2>
      <Deck nome="mece" rotulo="MECE" />
      <Ferramentas />
    </>
  );
}

export default async function Conceitos() {
  const { papel } = await exigirPerfil();
  const aberta = (await lerAbertas()).has("conceitos");
  if (papel === "professor")
    return (
      <>
        <div className="linha-topo"><h1>Conceitos</h1><Interruptor item="conceitos" nome="os Conceitos" aberta={aberta} /></div>
        <Decks />
        <Atualiza />
      </>
    );
  return <><h1>Conceitos</h1>{aberta ? <Decks /> : <div className="vazio"><h2>Fechado</h2></div>}</>;
}
