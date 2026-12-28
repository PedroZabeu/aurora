"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type DragEvent } from "react";
import { traduzErro } from "@/lib/erros";
import { contar } from "@/lib/nomes";
import { supabaseNavegador } from "@/lib/supabase/navegador";
import type { Aluno } from "@/lib/turma";
import { Avatar } from "./avatar";
import { Dialogo } from "./dialogo";
import { Opcoes } from "./opcoes";

const CURVA = "cubic-bezier(.22, 1, .36, 1)";
type Dados = { alunos: Aluno[]; squads: number | null; confirmada: boolean };
type Aviso = { texto: string; desfazer?: () => void };

const calmo = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** As iniciais saem do botão e caem nos squads, uma rodada por vez. Dura 2,3 s com qualquer turma. */
function distribuir(tela: HTMLElement) {
  const botao = tela.querySelector(".topo-tela .btn")?.getBoundingClientRect();
  if (!botao) return;
  const cartoes = [...tela.querySelectorAll(".squad")].map((c) => [...c.querySelectorAll<HTMLElement>(".aluno")]);
  const fila = Array.from({ length: Math.max(...cartoes.map((c) => c.length)) }, (_, i) => cartoes.flatMap((c) => c[i] ?? [])).flat();
  const passo = 1850 / Math.max(1, fila.length - 1);
  fila.forEach((linha, i) => {
    const [avatar, nome] = linha.children;
    const fim = avatar.getBoundingClientRect();
    const x = botao.left + botao.width / 2 - fim.left - fim.width / 2;
    const y = botao.top + botao.height / 2 - fim.top - fim.height / 2;
    const tempo: KeyframeAnimationOptions = { duration: 450, delay: i * passo, fill: "backwards", easing: CURVA };
    linha.classList.add("vem");
    avatar
      .animate([{ opacity: 0, transform: `translate(${x}px, ${y}px) scale(.5)` }, { opacity: 1, offset: 0.15 }, { opacity: 1, transform: "none" }], tempo)
      .finished.then(() => linha.classList.remove("vem"), () => {});
    nome.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], tempo);
  });
}

export function Squads(inicial: Dados) {
  const router = useRouter();
  const [dados, setDados] = useState<Dados>(inicial);
  const [recebido, setRecebido] = useState(inicial.alunos);
  const [ocupado, setOcupado] = useState(false);
  const [refazer, setRefazer] = useState(false);
  const [palavra, setPalavra] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [levando, setLevando] = useState<Aluno | null>(null);
  const [alvo, setAlvo] = useState<number | null>(null);
  const tela = useRef<HTMLDivElement>(null);
  const antes = useRef<Map<string, DOMRect> | "sorteio" | null>(null);

  // O servidor manda a lista a cada 5 s. Enquanto uma mudança é gravada, vale a daqui.
  if (inicial.alunos !== recebido) {
    setRecebido(inicial.alunos);
    if (!ocupado && !levando) setDados(inicial);
  }

  useLayoutEffect(() => {
    const de = antes.current;
    antes.current = null;
    if (!de || !tela.current || calmo()) return;
    if (de === "sorteio") return distribuir(tela.current);
    tela.current.querySelectorAll<HTMLElement>(".aluno").forEach((linha) => {
      const o = de.get(linha.dataset.id!);
      const f = linha.getBoundingClientRect();
      if (o && (o.left !== f.left || o.top !== f.top))
        linha.animate([{ transform: `translate(${o.left - f.left}px, ${o.top - f.top}px)` }, { transform: "none" }], { duration: 380, easing: CURVA });
    });
  }, [dados]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 6000);
    return () => clearTimeout(t);
  }, [aviso]);

  async function gravar(tarefa: () => Promise<{ code?: string; message: string } | null>) {
    setErro("");
    setOcupado(true);
    try {
      const falha = await tarefa();
      if (falha) setErro(traduzErro(falha));
      return !falha;
    } catch {
      setErro("Sem conexão. Tente de novo.");
      return false;
    } finally {
      setOcupado(false);
      router.refresh();
    }
  }

  const sortear = () => {
    setRefazer(false);
    setAviso(null);
    return gravar(async () => {
      const supabase = supabaseNavegador();
      const { error } = await supabase.rpc("sortear_squads", { p_refazer: dados.confirmada });
      if (error) return error;
      const [lista, turma] = await Promise.all([supabase.rpc("listar_alunos"), supabase.from("turma").select("squads").single()]);
      if (lista.error || turma.error) return lista.error ?? turma.error;
      antes.current = "sorteio";
      setDados({ alunos: lista.data, squads: turma.data.squads, confirmada: false });
      scrollTo(0, 0);
      return null;
    });
  };

  const confirmar = () =>
    gravar(async () => {
      const { error } = await supabaseNavegador().rpc("confirmar_squads");
      if (!error) setDados((d) => ({ ...d, confirmada: true }));
      return error;
    });

  const mover = async (aluno: Aluno, para: number | null, desfazendo = false) => {
    const de = aluno.squad;
    if (de === para) return;
    const trocar = (squad: number | null) => {
      antes.current = new Map([...tela.current!.querySelectorAll<HTMLElement>(".aluno")].map((l) => [l.dataset.id!, l.getBoundingClientRect()]));
      setDados((d) => ({ ...d, alunos: d.alunos.map((a) => (a.id === aluno.id ? { ...a, squad } : a)) }));
    };
    trocar(para);
    setAviso(null);
    const deu = await gravar(async () => (await supabaseNavegador().rpc("mover_aluno", { p_aluno: aluno.id, p_squad: para })).error);
    if (!deu) return trocar(de);
    document.getElementById(`mover-${aluno.id}`)?.focus({ preventScroll: true });
    if (!desfazendo)
      setAviso({ texto: `${aluno.nome}: Squad ${para}`, desfazer: () => void mover({ ...aluno, squad: para }, de, true) });
  };

  const { alunos, squads, confirmada } = dados;
  const online = alunos.filter((a) => a.onde).length;
  const tarja = <p className="erro" role="alert">{erro}</p>;

  if (!squads)
    return (
      <div ref={tela}>
        <header className="topo-tela">
          <div>
            <h1>{alunos.length ? `${contar(alunos.length)}, ${Math.ceil(alunos.length / 5)} squads` : "Squads"}</h1>
            <p className="rotulo"><i />{online} online</p>
          </div>
          <button type="button" className="btn" disabled={ocupado || !alunos.length} onClick={sortear}>Sortear squads</button>
        </header>
        {tarja}
        <ul className="chamada">
          {alunos.map((a) => (
            <li key={a.id} className={a.onde ? undefined : "off"}><Avatar nome={a.nome} online={Boolean(a.onde)} /><span>{a.nome}</span></li>
          ))}
        </ul>
      </div>
    );

  const numeros = Array.from({ length: squads }, (_, i) => i + 1);
  const grupo = (n: number | null) => alunos.filter((a) => a.squad === n);
  const sem = grupo(null);

  const linha = (a: Aluno) => (
    <li
      key={a.id} className={levando?.id === a.id ? "aluno indo" : "aluno"} data-id={a.id} draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", a.nome);
        // No quadro seguinte, para a imagem arrastada sair nítida.
        requestAnimationFrame(() => setLevando(a));
      }}
      onDragEnd={() => { setLevando(null); setAlvo(null); }}
    >
      <Avatar nome={a.nome} />
      <span title={a.nome}>{a.nome}</span>
      <Opcoes
        id={`mover-${a.id}`} rotulo={`Mover ${a.nome}`} titulo="Mover para"
        opcoes={numeros.filter((n) => n !== a.squad).map((n) => ({
          nome: <>Squad {n}<small>{contar(grupo(n).length)}</small></>, aoEscolher: () => void mover(a, n),
        }))}
      />
    </li>
  );
  const sobre = (n: number) => (e: DragEvent) => {
    if (!levando || levando.squad === n) return;
    e.preventDefault();
    if (alvo !== n) setAlvo(n);
  };
  const colunas = squads < 5 ? squads : squads < 7 ? 3 : squads < 9 ? 4 : 5;

  return (
    <div ref={tela}>
      <header className="topo-tela">
        <div>
          <h1>Squads</h1>
          <p className="rotulo"><i className={confirmada ? undefined : "cinza"} />{confirmada ? "Confirmados" : "Rascunho"}</p>
        </div>
        {confirmada ? (
          <Opcoes rotulo="Mais opções" opcoes={[{ nome: "Refazer o sorteio", aoEscolher: () => { setPalavra(""); setRefazer(true); } }]} />
        ) : (
          <div className="acoes-tela">
            <button type="button" className="sutil" disabled={ocupado} onClick={sortear}>Sortear de novo</button>
            <button type="button" className="btn" disabled={ocupado} onClick={confirmar}>Confirmar</button>
          </div>
        )}
      </header>
      {tarja}
      {sem.length > 0 && <section className="sem-squad"><h2>Sem squad</h2><ul>{sem.map(linha)}</ul></section>}
      <ul className="squads" style={{ "--c": colunas } as CSSProperties}>
        {numeros.map((n) => {
          const lista = grupo(n);
          return (
            <li
              key={n} className={alvo === n ? "squad alvo" : "squad"} onDragOver={sobre(n)}
              onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setAlvo(null); }}
              onDrop={(e) => {
                e.preventDefault();
                const a = levando;
                setLevando(null);
                setAlvo(null);
                if (a) void mover(a, n);
              }}
            >
              <h2>Squad {n}<small className={lista.length > 5 ? "fora" : undefined}>{contar(lista.length)}</small></h2>
              <ul>{lista.map(linha)}</ul>
            </li>
          );
        })}
      </ul>
      <div className="torrada" role="status">
        {aviso && (
          <div>
            <span>{aviso.texto}</span>
            <button type="button" onClick={() => { setAviso(null); aviso.desfazer?.(); }}>Desfazer</button>
          </div>
        )}
      </div>
      {refazer && (
        <Dialogo titulo="Refazer o sorteio?" aoFechar={() => setRefazer(false)}>
          <form onSubmit={(e) => { e.preventDefault(); void sortear(); }}>
            <p>Os squads atuais serão apagados.</p>
            <label>Digite &quot;refazer&quot;<input value={palavra} onChange={(e) => setPalavra(e.target.value)} autoComplete="off" autoFocus /></label>
            <div className="acoes-tela">
              <button type="button" className="sutil" onClick={() => setRefazer(false)}>Cancelar</button>
              <button className="btn" disabled={palavra.trim().toLowerCase() !== "refazer"}>Refazer</button>
            </div>
          </form>
        </Dialogo>
      )}
    </div>
  );
}
