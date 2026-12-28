"use client";

import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import { traduzErro } from "@/lib/erros";
import { supabaseNavegador } from "@/lib/supabase/navegador";

type Props = { item: string; nome: string; aberta: boolean; vazia?: boolean };

export function Interruptor({ item, nome, aberta, vazia }: Props) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [vista, setVista] = useOptimistic(aberta);

  const mudar = () =>
    startTransition(async () => {
      setErro("");
      setVista(!aberta);
      try {
        const { error } = await supabaseNavegador().rpc("liberar", { p_item: item, p_aberta: !aberta });
        if (error) setErro(traduzErro(error));
      } catch {
        setErro("Sem conexão. Tente de novo.");
      }
      startTransition(() => router.refresh());
    });

  return (
    <div className="interruptor">
      <button
        type="button" role="switch" aria-checked={vista} aria-label={`Abrir ${nome} aos alunos`}
        disabled={vazia && !aberta} onClick={mudar}
      >
        <i />
      </button>
      <span className={erro ? "erro" : vista ? "aberta" : undefined} role="status">
        {erro || (vista ? "Aberta" : vazia ? "Sem questões" : "Fechada")}
      </span>
    </div>
  );
}
