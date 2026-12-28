"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/** Diálogo nativo: prende o foco e fecha com Esc. */
export function Dialogo({ titulo, aoFechar, children }: { titulo: string; aoFechar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} className="dialogo" aria-labelledby={id} onCancel={(e) => { e.preventDefault(); aoFechar(); }}>
      <h2 id={id}>{titulo}</h2>
      {children}
    </dialog>
  );
}
