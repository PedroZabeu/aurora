import { Hero } from "@/components/hero";
import { Logo } from "@/components/logo";
import { lerConta } from "@/lib/perfil";

export default async function Landing() {
  const logado = Boolean(await lerConta());
  return (
    <>
      <header className="topo-site"><Logo /></header>
      <main>
        <Hero logado={logado} />
      </main>
    </>
  );
}
