import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = ["/login", "/register", "/forgot", "/reset", "/invite", "/privacy", "/terms", "/contact", "/api/contact"];

/** Optimistic check only: pages and API routes verify the session and membership on the server. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has("kmm_session");
  if (!hasSession && pathname !== "/" && !PUBLIC.some((p) => pathname.startsWith(p)) && !pathname.startsWith("/osi-")) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.png|.*\\.(?:png|jpg|svg|ico|css|js|woff2|txt)$).*)"],
};
