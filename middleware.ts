import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { verifySession } from "./lib/auth"

const protectedRoutes = ["/dashboard", "/clients", "/items", "/settings", "/"]
const publicRoutes = ["/login"]

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  const isProtectedRoute = protectedRoutes.includes(path)
  const isPublicRoute = publicRoutes.includes(path)

  // Verify session
  const user = await verifySession(request)

  // Redirect to login if accessing protected route without session
  if (isProtectedRoute && !user) {
    return NextResponse.redirect(new URL("/login", request.nextUrl))
  }

  // Redirect to dashboard if accessing login with valid session
  if (isPublicRoute && user) {
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl))
  }

  // Redirect root to dashboard if authenticated, login if not
  if (path === "/" && user) {
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}