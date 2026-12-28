"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PASSOS, SCQ } from "@/lib/conteudo";
import { Logo } from "./logo";

const tamanho = (i: number) => PASSOS[i].verbo.length + 1 + PASSOS[i].resto.length;

/** Digita e apaga os sete passos em sequência. Começa com o primeiro completo. */
function useTypewriter(pausado: boolean) {
  const [estado, setEstado] = useState({ passo: 0, letras: tamanho(0), apagando: true });

  useEffect(() => {
    if (pausado) return;
    const { passo, letras, apagando } = estado;
    const total = tamanho(passo);
    const proximo = (passo + 1) % PASSOS.length;
    const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let espera: number;
    let novo: typeof estado;
    if (calmo) {
      espera = 4000;
      novo = { passo: proximo, letras: tamanho(proximo), apagando: true };
    } else if (apagando && letras > 0) {
      espera = letras === total ? 2200 : 18;
      novo = { passo, letras: letras - 1, apagando: true };
    } else if (apagando) {
      espera = 260;
      novo = { passo: proximo, letras: 1, apagando: false };
    } else {
      espera = 45 + Math.random() * 45;
      novo = { passo, letras: letras + 1, apagando: letras + 1 === total };
    }
    const t = setTimeout(() => setEstado(novo), espera);
    return () => clearTimeout(t);
  }, [estado, pausado]);

  return estado;
}

export function Hero({ logado }: { logado: boolean }) {
  const [pausado, setPausado] = useState(false);
  const { passo, letras } = useTypewriter(pausado);
  const { verbo, resto } = PASSOS[passo];
  const janela = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A janela fica reta no fim da rolagem, qualquer que seja a altura da tela.
    const aoRolar = () => {
      const curso = Math.min(document.documentElement.scrollHeight - innerHeight, 400);
      janela.current?.style.setProperty("--p", String(curso > 0 ? Math.min(scrollY / curso, 1) : 1));
    };
    aoRolar();
    addEventListener("scroll", aoRolar, { passive: true });
    addEventListener("resize", aoRolar);
    return () => {
      removeEventListener("scroll", aoRolar);
      removeEventListener("resize", aoRolar);
    };
  }, []);

  return (
    <section className="hero">
      <h1>Estratégia na Prática</h1>
      <ol className="so-leitor">
        {PASSOS.map((p) => (
          <li key={p.verbo}>{`${p.verbo} ${p.resto}`}</li>
        ))}
      </ol>
      <button
        type="button"
        className="digita"
        aria-pressed={pausado}
        aria-label="Pausar a animação dos sete passos"
        onClick={() => setPausado(!pausado)}
      >
        {`${verbo} `.slice(0, letras)}
        <b>{resto.slice(0, Math.max(0, letras - verbo.length - 1))}</b>
        <i />
      </button>
      <div className="acoes">
        {logado ? <Link className="btn" href="/aulas">Entrar</Link> : (
          <>
            <Link className="btn" href="/entrar">Login</Link>
            <Link className="btn claro" href="/cadastro">Cadastre-se</Link>
          </>
        )}
      </div>

      <div className="palco" aria-hidden="true">
        <div className="janela" ref={janela}>
          <div className="barra"><i /><i /><i /></div>
          <div className="miolo">
            <div className="lateral">
              <Logo curto />
              <span>Meu squad</span>
              <span>Conceitos</span>
              <span className="ativo">Aula 1</span>
              <span>Aula 2</span>
            </div>
            <div className="tela">
              <strong>Definir o problema</strong>
              <p>Aula 1, segunda, 4 de janeiro</p>
              <div className="trilha">
                {PASSOS.map((p, i) => (
                  <span key={p.verbo} className={i === passo ? "ativo" : undefined}>{p.verbo}</span>
                ))}
              </div>
              <div className="previa">
                {SCQ.map((s) => (
                  <div key={s.nome}><b>{s.nome}</b>{s.texto}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
