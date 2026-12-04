import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyAdminAuth } from "@/lib/admin-auth";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  if (pathname.startsWith("/api/") && isMutation) {
    const origin = request.headers.get("origin");
    if (origin) {
      let expectedOrigin = request.nextUrl.origin;
      try { expectedOrigin = new URL(process.env.PUBLIC_SITE_URL || request.nextUrl.origin).origin; } catch { /* use request origin */ }
      let requestOrigin = "";
      try { requestOrigin = new URL(origin).origin; } catch { return NextResponse.json({ error: "Invalid request origin." }, { status: 403 }); }
      if (requestOrigin !== expectedOrigin) return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }
  }
  if (!pathname.startsWith("/admin") && !pathname.startsWith("/api/admin")) return NextResponse.next();
  if (pathname === "/admin/login" || pathname === "/api/admin/login") return NextResponse.next();
  if (!verifyAdminAuth(request)) {
    if (pathname.startsWith("/api/admin")) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const loginUrl = new URL("/admin/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/api/:path*", "/admin/:path*"] };
