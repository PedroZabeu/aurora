"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { traduzErro } from "@/lib/erros";
import { supabaseNavegador } from "@/lib/supabase/navegador";

export function ComecarProva({ aula, continuar }: { aula: number; continuar: boolean }) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function comecar() {
    setErro("");
    setOcupado(true);
    try {
      const { error } = await supabaseNavegador().rpc("comecar_prova", { p_aula: aula });
      if (!error) return router.push(`/aulas/${aula}/prova`);
      setErro(traduzErro(error));
      router.refresh();
    } catch {
      setErro("Sem conexão. Tente de novo.");
    }
    setOcupado(false);
  }

  return (
    <>
      <button type="button" className="btn" disabled={ocupado} onClick={comecar}>{continuar ? "Continuar" : "Começar"}</button>
      <p className="erro" role="alert">{erro}</p>
    </>
  );
}
