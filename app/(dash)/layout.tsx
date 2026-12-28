import Link from "next/link";
import { ChegouSquad } from "@/components/chegou-squad";
import { Logo } from "@/components/logo";
import { Menu } from "@/components/menu";
import { Presenca } from "@/components/presenca";
import { Sair } from "@/components/sair";
import { lerAbertas } from "@/lib/liberacoes";
import { exigirPerfil } from "@/lib/perfil";
import { lerMeuSquad } from "@/lib/turma";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const perfil = await exigirPerfil();
  const professor = perfil.papel === "professor";
  const [abertas, squad] = await Promise.all([lerAbertas(), professor ? [] : lerMeuSquad()]);
  return (
    <div className="dash">
      <aside className="dash-lateral">
        <Link href="/" aria-label="Aurora, página inicial"><Logo curto /></Link>
        <Menu professor={professor} abertas={[...abertas]} />
        <div className="quem">
          <span>{perfil.nome}</span>
          <Link href="/senha">Trocar senha</Link>
          <Sair />
        </div>
      </aside>
      <main className="dash-tela">{children}</main>
      {!professor && <><Presenca /><ChegouSquad aluno={perfil.id} squad={squad[0]?.squad ?? null} /></>}
    </div>
  );
}
