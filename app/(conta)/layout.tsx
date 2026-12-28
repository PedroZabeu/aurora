import Link from "next/link";
import { Logo } from "@/components/logo";

export default function ContaLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="conta">
      <Link className="conta-inicio" href="/" aria-label="Aurora, página inicial"><Logo curto /></Link>
      <main className="pendurado">
        <div className="cordao" aria-hidden="true" />
        {children}
      </main>
    </div>
  );
}
