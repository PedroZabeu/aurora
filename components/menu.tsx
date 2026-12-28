"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  { href: "/aulas", nome: "Aulas" },
  { href: "/squads", nome: "Squads" },
  { href: "/prova", nome: "Prova" },
];
const CONTROLE = { href: "/controle", nome: "Controle" };

export function Menu({ professor }: { professor: boolean }) {
  const caminho = usePathname();
  return (
    <nav className="menu" aria-label="Principal">
      {(professor ? [...ITENS, CONTROLE] : ITENS).map(({ href, nome }) => (
        <Link
          key={href}
          href={href}
          aria-current={caminho === href ? "page" : caminho.startsWith(`${href}/`) ? "true" : undefined}
        >
          {nome}
        </Link>
      ))}
    </nav>
  );
}
