import { Ferramentas } from "@/components/ferramentas";
import { Hero } from "@/components/hero";
import { Logo } from "@/components/logo";
import { AULAS } from "@/lib/conteudo";

export default function Landing() {
  return (
    <>
      <header className="topo-site">
        <a href="/" aria-label="Aurora, página inicial"><Logo /></a>
        <nav aria-label="Seções">
          <a href="#aula-1">Aula 1</a>
          <a href="#programa">Programa</a>
        </nav>
      </header>
      <main>
        <Hero />
        <Ferramentas />
        <section className="secao">
          <h2>Uma rede de farmácias quer abrir capital. Os investidores questionaram a margem.</h2>
          <p className="intro">
            A Aurora tem margem EBITDA menor que a de um concorrente relevante. Cada squad trabalha como uma equipe de
            consultoria: define o problema, testa hipóteses com dados e recomenda o que fazer.
          </p>
        </section>
        <section className="secao" id="programa">
          <h2>Sete aulas, do briefing ao board</h2>
          <p className="intro">De 4 a 12 de janeiro de 2027, das 9:00 às 12:40, online.</p>
          <ol className="aulas">
            {AULAS.map((a) => (
              <li key={a.data}><span>{a.data}</span><b>{a.titulo}</b><p>{a.texto}</p></li>
            ))}
          </ol>
        </section>
      </main>
      <footer>
        <span>Aurora é uma empresa fictícia, criada para fins didáticos.</span>
        <span>Prof. Miguel Caldas, em parceria com a VOLIX</span>
      </footer>
    </>
  );
}
