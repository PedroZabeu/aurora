"use client";

import "@fontsource-variable/space-grotesk/wght.css";
import { useEffect, useRef } from "react";
import * as MECE from "./mece";
import * as SCQ from "./scq";

const DECKS = { scq: SCQ, mece: MECE };
type Nome = keyof typeof DECKS;

const CHEIA =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';

function montar(nome: Nome, rotulo: string) {
  const { CSS, SETA_DIR, SETA_ESQ, SLIDES } = DECKS[nome];
  const n = SLIDES.length;
  return (
    `<style>${CSS}</style><div class="w">` +
    `<div class="deck" tabindex="0" aria-roledescription="carrossel" aria-label="${rotulo}">` +
    SLIDES.map(
      (s, i) =>
        `<section class="sl ${s.classe}" data-id="${s.id}" aria-label="${s.titulo}" aria-roledescription="slide">` +
        s.html.replace('<span class="n"></span>', `<span class="n">${i + 1} / ${n}</span>`) +
        `</section>`,
    ).join("") +
    `</div><div class="ctl">` +
    `<button type="button" data-ir="-1" aria-label="Slide anterior">${SETA_ESQ}</button>` +
    `<span aria-live="polite">1 / ${n}</span>` +
    `<button type="button" data-ir="1" aria-label="Próximo slide">${SETA_DIR}</button>` +
    `<button type="button" class="cheia" aria-label="Tela cheia">${CHEIA}</button>` +
    `</div></div>`
  );
}

// Com mais de um deck na tela, as setas do teclado movem o mais centralizado.
const ativos = new Set<HTMLElement>();
function maisCentral() {
  const meio = innerHeight / 2;
  let melhor: HTMLElement | null = null;
  let dist = Infinity;
  for (const h of ativos) {
    const r = h.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;
    const d = Math.abs((r.top + r.bottom) / 2 - meio);
    if (d < dist) { dist = d; melhor = h; }
  }
  return melhor;
}

// Cada deck traz o próprio CSS; o shadow DOM o isola do resto do site.
export function Deck({ nome, rotulo }: { nome: Nome; rotulo: string }) {
  const host = useRef<HTMLElement>(null);

  useEffect(() => {
    const h = host.current;
    if (!h) return;
    const raiz = h.shadowRoot ?? h.attachShadow({ mode: "open" });
    raiz.innerHTML = montar(nome, rotulo);
    const deck = raiz.querySelector(".deck") as HTMLElement;
    const sl = [...deck.children] as HTMLElement[];
    const n = sl.length;
    const pos = raiz.querySelector(".ctl span") as HTMLElement;
    const [ant, prox] = [...raiz.querySelectorAll("[data-ir]")] as HTMLButtonElement[];
    let atual = 0;

    const marcar = (i: number) => {
      atual = i;
      pos.textContent = `${i + 1} / ${n}`;
      ant.disabled = i === 0;
      prox.disabled = i === n - 1;
    };
    const ir = (i: number) => {
      const alvo = sl[Math.max(0, Math.min(n - 1, i))];
      const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      deck.scrollTo({ left: alvo.offsetLeft - sl[0].offsetLeft, behavior: suave ? "smooth" : "auto" });
    };
    marcar(0);

    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && marcar(sl.indexOf(e.target as HTMLElement))),
      { root: deck, threshold: 0.6 },
    );
    sl.forEach((s) => io.observe(s));

    const clique = (e: Event) => {
      const b = (e.target as HTMLElement).closest("button");
      if (!b) return;
      if (b.dataset.ir) ir(atual + Number(b.dataset.ir));
      else if (document.fullscreenElement) document.exitFullscreen();
      else h.requestFullscreen?.();
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if ((e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable]")) return;
      const alvo = document.fullscreenElement ?? maisCentral();
      if (alvo !== h) return;
      e.preventDefault();
      ir(atual + (e.key === "ArrowRight" ? 1 : -1));
    };
    ativos.add(h);
    raiz.addEventListener("click", clique);
    addEventListener("keydown", tecla);
    return () => {
      ativos.delete(h);
      io.disconnect();
      raiz.removeEventListener("click", clique);
      removeEventListener("keydown", tecla);
    };
  }, [nome, rotulo]);

  return <section className="deck-app" ref={host} aria-label={rotulo} />;
}
