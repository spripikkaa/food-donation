import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  // Let public APIs pass through
  if (
    pathname.startsWith("/api/auth/login") ||
    pathname.startsWith("/api/auth/register") ||
    pathname.startsWith("/api/auth/logout")
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get("token")?.value;

  // Paths that require authenticated users
  if (pathname.startsWith("/dashboard")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const payload = await verifyToken(token);
    if (!payload) {
      // Clear invalid cookie
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.delete("token");
      return response;
    }

    const { role } = payload;

    // Check specific sub-dashboard paths
    if (pathname.startsWith("/dashboard/donor") && role !== "donor") {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, request.url));
    }
    if (pathname.startsWith("/dashboard/receiver") && role !== "receiver") {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, request.url));
    }
    if (pathname.startsWith("/dashboard/volunteer") && role !== "volunteer") {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, request.url));
    }
    if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, request.url));
    }

    return NextResponse.next();
  }

  // Auth pages (login, register) - redirect to dashboard if already logged in
  if (pathname === "/login" || pathname === "/register") {
    if (token) {
      const payload = await verifyToken(token);
      if (payload) {
        return NextResponse.redirect(
          new URL(`/dashboard/${payload.role}`, request.url)
        );
      }
    }
  }

  return NextResponse.next();
}

// Config to run middleware only on dashboards and login/register pages
export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
