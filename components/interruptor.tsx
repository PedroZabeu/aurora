"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { traduzErro } from "@/lib/erros";
import { supabaseNavegador } from "@/lib/supabase/navegador";

type Props = { item: string; nome: string; aberta: boolean; indisponivel?: string };

export function Interruptor({ item, nome, aberta, indisponivel }: Props) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [salvando, iniciar] = useTransition();

  const mudar = () =>
    iniciar(async () => {
      setErro("");
      try {
        const { error } = await supabaseNavegador().rpc("liberar", { p_item: item, p_aberta: !aberta });
        if (error) setErro(traduzErro(error));
      } catch {
        setErro("Sem conexão. Tente de novo.");
      }
      router.refresh();
    });

  return (
    <div className="interruptor">
      <span className={erro ? "erro" : aberta ? "aberta" : undefined} role="status">
        {erro || indisponivel || (aberta ? "Aberta aos alunos" : "Fechada")}
      </span>
      <button
        type="button" role="switch" aria-checked={aberta} aria-label={`Abrir ${nome} aos alunos`}
        disabled={salvando || Boolean(indisponivel)} onClick={mudar}
      >
        <i />
      </button>
    </div>
  );
}
