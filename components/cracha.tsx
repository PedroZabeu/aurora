import type { ReactNode } from "react";

/** A moldura das telas de acesso. */
export function Cracha({ apoio, children }: { apoio: string; children: ReactNode }) {
  return (
    <div className="cracha">
      <div className="cracha-topo">
        <img src="/fgv.png" alt="FGV" width={693} height={125} />
        <span>Verão 2027</span>
      </div>
      <h1>Estratégia na Prática</h1>
      <p className="apoio">{apoio}</p>
      {children}
      <p className="cracha-pe">Acesso só ao site da disciplina. Não use a senha dos sistemas da FGV.</p>
    </div>
  );
}
