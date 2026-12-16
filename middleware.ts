import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseClient } from "@/lib/supabase/client";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const supabase = getSupabaseClient();

  // Se o cliente Supabase não estiver inicializado, redireciona para o login
  if (!supabase) {
    console.error("Supabase não foi inicializado.");

    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  // Usuário autenticado tentando acessar a página de login: redireciona para o dashboard
  if (session && pathname === "/entrar") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const publicRoutes = ["/", "/entrar", "/assinar"];

  // Rotas públicas: não exigem sessão
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // Rotas protegidas: exigem sessão válida
  if (error || !session) {
    const loginUrl = new URL("/entrar", request.url);
    loginUrl.searchParams.set("redirect", pathname);

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*", "/entrar/:path*"],
};
