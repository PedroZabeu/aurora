import Link from "next/link";
import { Logo } from "@/components/logo";
import { Menu } from "@/components/menu";
import { Sair } from "@/components/sair";
import { exigirPerfil } from "@/lib/perfil";

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const perfil = await exigirPerfil();
  return (
    <div className="dash">
      <aside className="dash-lateral">
        <Link href="/" aria-label="Aurora, página inicial"><Logo curto /></Link>
        <Menu professor={perfil.papel === "professor"} />
        <div className="quem">
          <span>{perfil.nome}</span>
          <Link href="/senha">Trocar senha</Link>
          <Sair />
        </div>
      </aside>
      <main className="dash-tela">{children}</main>
    </div>
  );
}
