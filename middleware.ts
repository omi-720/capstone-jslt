import { NextResponse, NextRequest } from "next/server";

// Backend sets 'accessToken' (see login response Set-Cookie)
const AUTH_COOKIE = "accessToken";

function isPublic(pathname: string) {
  if (pathname === "/") return true; // root can be public or adjust
  if (pathname.startsWith("/_next")) return true;
  if (pathname.startsWith("/api")) return true; // allow client-side api; adjust if you proxy
  if (pathname.startsWith("/login")) return true;
  return false;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasAuth = req.cookies.get(AUTH_COOKIE);

  if (!isPublic(pathname) && !hasAuth) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If already authenticated and hitting login, redirect to dashboard/home
  if (pathname.startsWith("/login") && hasAuth) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
