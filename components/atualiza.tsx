"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Telas do professor: busca os dados de novo a cada 5 s, só com a aba visível. */
export function Atualiza() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 5_000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
