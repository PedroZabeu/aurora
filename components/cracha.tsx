import type { ReactNode } from "react";

/** A moldura das telas de acesso. */
export function Cracha({ children }: { children: ReactNode }) {
  return (
    <div className="cracha">
      <div className="cracha-topo">
        <img src="/fgv.png" alt="FGV" width={693} height={125} />
        <span>Verão 2027</span>
      </div>
      <h1>Estratégia na Prática</h1>
      {children}
      <p className="cracha-pe">Site da disciplina</p>
    </div>
  );
}
