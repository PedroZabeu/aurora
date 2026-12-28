import { iniciais } from "@/lib/nomes";

export function Avatar({ nome, online }: { nome: string; online?: boolean }) {
  return <span className={online ? "avatar on" : "avatar"} aria-hidden="true">{iniciais(nome)}</span>;
}
