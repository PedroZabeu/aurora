import type { Metadata } from "next";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/jost/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Estratégia na Prática",
  description: "Sete aulas, um problema real de rentabilidade e uma recomendação para defender diante do board.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
