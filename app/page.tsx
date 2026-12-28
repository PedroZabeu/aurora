import { Hero } from "@/components/hero";
import { Logo } from "@/components/logo";

export default function Landing() {
  return (
    <>
      <header className="topo-site"><Logo /></header>
      <main>
        <Hero />
      </main>
    </>
  );
}
