"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const CHAVE = "aurora:squad-visto";

/** Leva o aluno ao squad dele na primeira vez que o vê. Durante a prova, espera ela terminar. */
export function ChegouSquad({ aluno, squad }: { aluno: string; squad: number | null }) {
  const router = useRouter();
  const caminho = usePathname();
  useEffect(() => {
    if (!squad) return localStorage.removeItem(CHAVE);
    const agora = `${aluno}:${squad}`;
    if (localStorage.getItem(CHAVE) === agora || caminho.endsWith("/prova")) return;
    localStorage.setItem(CHAVE, agora);
    if (caminho !== "/squad") router.push("/squad");
  }, [aluno, squad, caminho, router]);
  return null;
}
