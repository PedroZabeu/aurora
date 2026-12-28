"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AULAS } from "@/lib/conteudo";
import { Cadeado } from "./cadeado";

/** O cadeado mostra o que está fechado para os alunos. Para eles, uma prova aberta também abre a aula. */
export function Menu({ professor, abertas }: { professor: boolean; abertas: string[] }) {
  const caminho = usePathname();
  const aberto = (item: string) => abertas.includes(item);
  const item = (href: string, nome: string, livre: boolean, titulo?: string) => (
    <Link key={href} href={href} prefetch={false} aria-current={caminho === href ? "page" : caminho.startsWith(`${href}/`) ? "true" : undefined}>
      <span>{nome}{titulo && <small>{titulo}</small>}</span>
      {!livre && <Cadeado />}
    </Link>
  );
  return (
    <nav className="menu" aria-label="Principal">
      {professor && item("/controle", "Controle", true)}
      {professor ? item("/squads", "Squads", true) : item("/squad", "Meu squad", true)}
      {item("/conceitos", "Conceitos", aberto("conceitos"))}
      <hr />
      {AULAS.map((a, i) =>
        item(`/aulas/${i + 1}`, `Aula ${i + 1}`, aberto(`aula-${i + 1}`) || (!professor && aberto(`prova-${i + 1}`)), a.titulo),
      )}
    </nav>
  );
}
