"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type Opcao = { nome: ReactNode; aoEscolher: () => void; perigo?: boolean };

/** Botão de três pontos com menu. Setas navegam, Esc fecha e devolve o foco. */
export function Opcoes({ rotulo, titulo, opcoes, id }: { rotulo: string; titulo?: string; opcoes: Opcao[]; id?: string }) {
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const idMenu = useId();

  useEffect(() => {
    if (!aberto) return;
    const b = botao.current!.getBoundingClientRect();
    const m = menu.current!;
    const cabe = b.bottom + m.offsetHeight + 12 <= innerHeight;
    m.style.left = `${Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, b.right - m.offsetWidth))}px`;
    m.style.top = `${cabe ? b.bottom + 6 : Math.max(8, b.top - m.offsetHeight - 6)}px`;
    m.querySelector("button")?.focus({ preventScroll: true });

    const desde = performance.now();
    const fechar = () => setAberto(false);
    const aoClicar = (e: PointerEvent) => {
      if (!m.contains(e.target as Node) && !botao.current?.contains(e.target as Node)) fechar();
    };
    // Um resto de rolagem logo depois do toque não conta.
    const aoRolar = () => {
      if (performance.now() - desde > 300) fechar();
    };
    document.addEventListener("pointerdown", aoClicar);
    addEventListener("scroll", aoRolar, { passive: true });
    addEventListener("resize", fechar);
    return () => {
      document.removeEventListener("pointerdown", aoClicar);
      removeEventListener("scroll", aoRolar);
      removeEventListener("resize", fechar);
    };
  }, [aberto]);

  const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      setAberto(false);
      botao.current?.focus();
      return;
    }
    const itens = [...menu.current!.querySelectorAll("button")];
    const i = itens.indexOf(document.activeElement as HTMLButtonElement);
    const destino = { ArrowDown: i + 1, ArrowUp: i - 1 + itens.length, Home: 0, End: itens.length - 1 }[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    itens[destino % itens.length].focus();
  };

  return (
    <>
      <button
        ref={botao} id={id} type="button" className="pontos" aria-label={rotulo} aria-haspopup="menu"
        aria-expanded={aberto} aria-controls={aberto ? idMenu : undefined} onClick={() => setAberto(!aberto)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></svg>
      </button>
      {aberto && (
        <div ref={menu} id={idMenu} className="opcoes" role="menu" aria-label={rotulo} onKeyDown={aoTeclar}>
          {titulo && <p>{titulo}</p>}
          {opcoes.map((o, i) => (
            <button
              key={i} type="button" role="menuitem" className={o.perigo ? "perigo" : undefined}
              onClick={() => {
                setAberto(false);
                botao.current?.focus({ preventScroll: true });
                o.aoEscolher();
              }}
            >
              {o.nome}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
