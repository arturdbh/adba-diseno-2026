import { NextRequest, NextResponse } from "next/server";

const SUBDOMAIN_TO_STATE: Record<string, string> = {
  web: "web",
  marca: "marca",
  uv: "uv",
  textil: "textil",
  impresion: "impresion",
  promos: "promocionales",
  pc: "soporte",
  asesor: "asesor",
};

export function middleware(request: NextRequest) {
  const host = (request.headers.get("host") || "").toLowerCase();
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/images") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const hostname = host.split(":")[0];
  const parts = hostname.split(".");
  if (parts.length >= 3) {
    const sub = parts[0];
    const mappedState = SUBDOMAIN_TO_STATE[sub];
    if (mappedState && pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = `/estados/${mappedState}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
