import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtDecode } from "jwt-decode";

const PUBLIC_ROUTES = [
  "/",
  "/cars",
  "/about",
  "/contact",
  "/auth/login",
  "/auth/register",
];
const ADMIN_ROUTES = ["/admin"];
const CLIENT_ROUTES = ["/dashboard"];

export function middleware(req: NextRequest) {
  const token = req.cookies.get("access_token")?.value;
  const path = req.nextUrl.pathname;

  const isPublic = PUBLIC_ROUTES.some(
    (r) => path === r || path.startsWith("/cars/"),
  );

  if (!token) {
    if (!isPublic) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }
    return NextResponse.next();
  }

  try {
    const decoded: any = jwtDecode(token);
    const role = decoded.role;

    // CLIENT essaie d'accéder à /admin
    if (ADMIN_ROUTES.some((r) => path.startsWith(r)) && role === "CLIENT") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }
}

export const config = {
  matcher: ["/admin/:path*", "/dashboard/:path*", "/auth/:path*"],
};

// import { NextResponse } from "next/server";
// import type { NextRequest } from "next/server";

// export function middleware(req: NextRequest) {
//   // Middleware désactivé
//   return NextResponse.next();
// }

// export const config = {
//   matcher: [], // Matcher vide = aucun chemin ne déclenche le middleware
// };
