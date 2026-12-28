"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Prova } from "@/lib/prova";
import { supabaseNavegador } from "@/lib/supabase/navegador";

type Andamento = Extract<Prova, { situacao: "andamento" }>;

/** O tempo que vale é o do banco. O daqui só mostra a contagem e envia a resposta quando ela acaba. */
export function Questao({ aula, inicial }: { aula: number; inicial: Andamento }) {
  const router = useRouter();
  const [prova, setProva] = useState(inicial);
  const [escolha, setEscolha] = useState<number | null>(null);
  const [restam, setRestam] = useState(inicial.restam);
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const fim = useRef(0);
  const enviando = useRef(false);

  const enviar = useCallback(async (posicao: number, resposta: number | null) => {
    if (enviando.current) return;
    enviando.current = true;
    setOcupado(true);
    try {
      const { data, error } = await supabaseNavegador().rpc("responder_prova", { p_aula: aula, p_posicao: posicao, p_escolha: resposta });
      if (error) throw error;
      const nova = data as Prova;
      if (nova.situacao !== "andamento") {
        router.replace(`/aulas/${aula}`);
        router.refresh();
        return;
      }
      setErro("");
      setEscolha(null);
      setProva(nova);
    } catch {
      setErro("Sem conexão. Tentando de novo.");
    }
    setOcupado(false);
    enviando.current = false;
  }, [aula, router]);

  useEffect(() => {
    fim.current = performance.now() + prova.restam;
    setRestam(prova.restam);
  }, [prova]);

  useEffect(() => {
    const t = setInterval(() => {
      const falta = Math.max(0, fim.current - performance.now());
      setRestam(falta);
      if (!falta) void enviar(prova.posicao, escolha);
    }, 250);
    return () => clearInterval(t);
  }, [prova, escolha, enviar]);

  const segundos = Math.ceil(restam / 1000);
  return (
    <form className="questao" onSubmit={(e) => { e.preventDefault(); void enviar(prova.posicao, escolha); }}>
      <div className="linha-topo"><span>Questão {prova.posicao} de {prova.total}</span><b role="timer">{segundos}</b></div>
      <div className={segundos <= 10 ? "tempo fim" : "tempo"} aria-hidden="true"><i style={{ width: `${restam / 300}%` }} /></div>
      <h1>{prova.enunciado}</h1>
      <div className="alternativas" role="radiogroup" aria-label="Alternativas" key={prova.posicao}>
        {prova.alternativas.map((texto, i) => (
          <label key={i}>
            <input type="radio" name="escolha" checked={escolha === i + 1} disabled={ocupado} onChange={() => setEscolha(i + 1)} />
            {texto}
          </label>
        ))}
      </div>
      <button className="btn" disabled={escolha === null || ocupado}>Confirmar</button>
      <p className="erro" role="alert">{erro}</p>
    </form>
  );
}
