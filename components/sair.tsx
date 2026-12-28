"use client";

import { supabaseNavegador } from "@/lib/supabase/navegador";

export function Sair() {
  return (
    <button
      type="button"
      onClick={async () => {
        await supabaseNavegador().auth.signOut({ scope: "local" });
        location.assign("/");
      }}
    >
      Sair
    </button>
  );
}
