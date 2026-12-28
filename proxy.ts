import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Renova a sessão antes de a página carregar. Quem decide o acesso é cada página, com exigirPerfil(). */
export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(novos, headers) {
          novos.forEach(({ name, value }) => request.cookies.set(name, value));
          resposta = NextResponse.next({ request });
          novos.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
          Object.entries(headers).forEach(([nome, valor]) => resposta.headers.set(nome, valor));
        },
      },
    },
  );
  await supabase.auth.getClaims();
  return resposta;
}

// A landing fica de fora: ela não depende de sessão.
export const config = { matcher: ["/aulas/:path*", "/squads/:path*", "/prova/:path*", "/entrar", "/cadastro", "/senha"] };
