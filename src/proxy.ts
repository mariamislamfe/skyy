import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic gate for the dashboard: no session cookie → straight to the login page.
 * The real check (session in the database) runs on the server in every admin page and action.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  if (!request.cookies.get("skky_admin")?.value) {
    const url = new URL("/admin/login", request.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
