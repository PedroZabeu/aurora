import type { ReactNode } from "react";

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
