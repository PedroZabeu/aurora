import Link from "next/link";
import { Logo } from "@/components/logo";

export default function ContaLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="topo-site"><Link href="/" aria-label="Aurora, página inicial"><Logo /></Link></header>
      <main className="conta">{children}</main>
    </>
  );
}
