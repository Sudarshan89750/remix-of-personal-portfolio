import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = [
  "/dashboard",
  "/work",
  "/talent",
  "/search",
  "/notifications",
  "/subscription",
  "/admin",
  "/profile",
];

export function supabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  );
}

const PUBLIC_SKIP_AUTH = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/upcoming",
  "/business",
  "/loans",
  "/browse",
];

export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Legacy share URLs → public talent profiles (before auth gate)
  const photographerShare = path.match(/^\/photographer\/([^/]+)$/);
  if (photographerShare) {
    const dest = request.nextUrl.clone();
    dest.pathname = `/talent/${photographerShare[1]}`;
    return NextResponse.redirect(dest);
  }

  let response = NextResponse.next({ request });

  /* Fail closed: never leave /admin open when Supabase env is missing */
  if (!supabaseConfigured()) {
    if (path.startsWith("/admin")) {
      const login = request.nextUrl.clone();
      login.pathname = "/login";
      login.searchParams.set("next", "/admin");
      return NextResponse.redirect(login);
    }
    return response;
  }

  // Skip Supabase session work on public auth/marketing pages that do not need a gate.
  const skipAuthWork =
    path === "/" ||
    PUBLIC_SKIP_AUTH.some((p) => path === p || path.startsWith(`${p}/`)) ||
    path === "/robots.txt" ||
    path === "/sitemap.xml" ||
    path === "/llms.txt" ||
    path.startsWith("/api/");
  if (skipAuthWork) return response;

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const { data } = await supabase.auth.getClaims();
    const user = data?.claims;
    // Public talent profile cards: /talent/:id (list /talent stays protected)
    const publicTalentProfile = /^\/talent\/[^/]+$/.test(path);
    const needsAuth =
      !publicTalentProfile &&
      PROTECTED.some((p) => path === p || path.startsWith(`${p}/`));

    if (!user && needsAuth) {
      const login = request.nextUrl.clone();
      login.pathname = "/login";
      login.searchParams.set("next", path);
      return NextResponse.redirect(login);
    }

    if (user && path.startsWith("/admin")) {
      const { data: profile, error: roleError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.sub)
        .maybeSingle();
      if (roleError || profile?.role !== "admin") {
        const dash = request.nextUrl.clone();
        dash.pathname = "/dashboard";
        dash.search = "";
        return NextResponse.redirect(dash);
      }
    }

    return response;
  } catch {
    const publicTalentProfile = /^\/talent\/[^/]+$/.test(path);
    const needsAuth =
      !publicTalentProfile && PROTECTED.some((p) => path === p || path.startsWith(`${p}/`));
    if (needsAuth) {
      const login = request.nextUrl.clone();
      login.pathname = "/login";
      login.searchParams.set("next", path);
      return NextResponse.redirect(login);
    }
    return NextResponse.next({ request });
  }
}
