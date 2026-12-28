"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { supabaseNavegador } from "@/lib/supabase/navegador";

function telaDe(caminho: string) {
  const aula = caminho.match(/^\/aulas\/([1-7])/);
  if (aula) return `aula-${aula[1]}`;
  return caminho === "/conceitos" || caminho === "/squad" ? caminho.slice(1) : null;
}

/**
 * Avisa a cada 5 s em que tela o aluno está. A resposta é uma versão do que ele vê:
 * quando muda, a página busca os dados de novo.
 */
export function Presenca() {
  const router = useRouter();
  const onde = telaDe(usePathname());
  const versao = useRef<string | null>(null);

  useEffect(() => {
    if (!onde) return;
    let ativo = true;
    let token: string | undefined;
    const supabase = supabaseNavegador();

    const avisar = async () => {
      const { data: sessao } = await supabase.auth.getSession();
      token = sessao.session?.access_token;
      const { data } = await supabase.rpc("marcar_presenca", { p_onde: onde });
      if (!ativo || !data) return;
      if (versao.current && versao.current !== data) router.refresh();
      versao.current = data;
    };
    // Ao fechar a aba não dá tempo de esperar nada, por isso o envio direto com keepalive.
    const sair = () => {
      if (!token) return;
      const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
      void fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/sair_da_tela`, {
        method: "POST", keepalive: true, headers: { apikey: chave, Authorization: `Bearer ${token}` },
      });
    };
    const aoVoltar = () => {
      if (document.visibilityState === "visible") void avisar();
    };

    void avisar();
    const t = setInterval(avisar, 5_000);
    addEventListener("pagehide", sair);
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      ativo = false;
      clearInterval(t);
      removeEventListener("pagehide", sair);
      document.removeEventListener("visibilitychange", aoVoltar);
    };
  }, [onde, router]);

  return null;
}
