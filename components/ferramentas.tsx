import type { ReactNode } from "react";
import { SCQ } from "@/lib/conteudo";

function Ferramenta({ nome, texto, children }: { nome: string; texto: string; children: ReactNode }) {
  return (
    <li>
      <div>
        <h2>{nome}</h2>
        <p>{texto}</p>
      </div>
      <div className="exemplo">{children}</div>
    </li>
  );
}

export function Ferramentas() {
  return (
    <ol className="ferramentas">
      <Ferramenta
        nome="SCQA"
        texto="Organiza o problema em situação, complicação, pergunta e resposta. Na primeira aula, o foco é o SCQ. Uma boa pergunta tem meta, prazo e limite."
      >
        <dl className="scq">
          {SCQ.map((s) => (
            <div key={s.nome}><dt>{s.nome}</dt><dd>{s.texto}</dd></div>
          ))}
          <div className="depois"><dt>Resposta</dt><dd>Só vem no fim do projeto.</dd></div>
        </dl>
      </Ferramenta>

      <Ferramenta nome="MECE" texto="Desagrega o problema em partes sem repetição e sem buraco. O desenho dessa divisão é a issue tree.">
        <div className="dupla">
          <div>
            <h3>Não é MECE</h3>
            <ul className="partes"><li>Comida</li><li>Delivery</li><li>Lazer</li></ul>
            <p>Delivery já é comida, e falta moradia.</p>
          </div>
          <div className="certo">
            <h3>É MECE</h3>
            <ul className="partes"><li>Moradia</li><li>Comida</li><li>Transporte</li><li>Lazer</li><li>Outros</li></ul>
            <p>Cada gasto entra em um só lugar.</p>
          </div>
        </div>
      </Ferramenta>

      <Ferramenta nome="Priorizar a abordagem" texto="Escolhe por onde começar: o que tem mais impacto e dá para mudar. Cada escolha vira uma hipótese a testar.">
        <table className="matriz">
          <thead><tr><th scope="col">Gasto</th><th scope="col">Impacto</th><th scope="col">Dá para mudar?</th><th scope="col">Decisão</th></tr></thead>
          <tbody>
            <tr className="certo"><th scope="row">Delivery</th><td>Alto</td><td>Sim</td><td>Primeiro</td></tr>
            <tr><th scope="row">Streaming</th><td>Baixo</td><td>Sim</td><td>Depois</td></tr>
            <tr><th scope="row">Aluguel</th><td>Alto</td><td>Não</td><td>Fora</td></tr>
          </tbody>
        </table>
        <p className="teste">
          <b>Hipótese:</b> o delivery causou a maior parte do déficit. <b>Teste:</b> somar o delivery pelo extrato, até
          sexta. Se subiu menos de R$ 150, a hipótese cai.
        </p>
      </Ferramenta>

      <Ferramenta
        nome="Indução e dedução"
        texto="São dois caminhos para chegar a uma conclusão. A indução junta fatos parecidos e tira deles uma conclusão provável. A dedução aplica uma regra a um caso."
      >
        <div className="dupla">
          <div>
            <h3>Indução</h3>
            <p>A Ana pediu delivery na segunda, na terça e na quinta.</p>
            <p>Nos três dias, chegou tarde em casa.</p>
            <p className="logo-que">Provavelmente, ela pede delivery quando chega tarde.</p>
          </div>
          <div>
            <h3>Dedução</h3>
            <p>A Ana decidiu cancelar toda assinatura que não usa.</p>
            <p>Ela não usa o streaming.</p>
            <p className="logo-que">Logo, vai cancelar o streaming.</p>
          </div>
        </div>
      </Ferramenta>

      <Ferramenta nome="Pirâmide" texto="Apresenta a conclusão primeiro e os argumentos depois. Quem ouvir só a primeira frase já deve saber a resposta.">
        <div className="piramide">
          <p className="topo">A Ana fecha o mês no zero com dois cortes.</p>
          <div>
            <p><b>Delivery</b>Subiu de R$ 200 para R$ 450. Voltar ao nível anterior poupa R$ 250.</p>
            <p><b>Streaming</b>É novo, custa R$ 50 e ela não usa.</p>
          </div>
        </div>
      </Ferramenta>
    </ol>
  );
}
