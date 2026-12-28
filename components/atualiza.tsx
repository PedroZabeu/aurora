"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Busca os dados de novo a cada 10 s, só com a aba visível. */
export function Atualiza() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 10_000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
