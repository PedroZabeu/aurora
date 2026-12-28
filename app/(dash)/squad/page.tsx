import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { CSSProperties } from "react";
import { Avatar } from "@/components/avatar";
import { exigirPerfil } from "@/lib/perfil";
import { lerMeuSquad } from "@/lib/turma";

export const metadata: Metadata = { title: "Meu squad | Estratégia na Prática" };

export default async function MeuSquad() {
  const eu = await exigirPerfil();
  if (eu.papel === "professor") redirect("/squads");
  const squad = await lerMeuSquad();
  if (!squad.length) return <><h1>Meu squad</h1><div className="vazio"><h2>A sortear</h2></div></>;
  const lista = [...squad].sort((a, b) => Number(b.id === eu.id) - Number(a.id === eu.id));
  return (
    <>
      <p className="rotulo">Seu squad</p>
      <h1 className="numero-squad">Squad {squad[0].squad}</h1>
      <ul className="meu-squad">
        {lista.map((c, i) => (
          <li key={c.id} className={c.id === eu.id ? "eu" : undefined} style={{ "--i": i } as CSSProperties}>
            <Avatar nome={c.nome} /><span>{c.nome}</span>{c.id === eu.id && <small>Você</small>}
          </li>
        ))}
      </ul>
    </>
  );
}
