import Link from "next/link";
import { Logo } from "@/components/logo";
import { Menu } from "@/components/menu";

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dash">
      <aside className="dash-lateral">
        <Link href="/" aria-label="Aurora, página inicial"><Logo curto /></Link>
        <Menu />
      </aside>
      <main className="dash-tela">{children}</main>
    </div>
  );
}
