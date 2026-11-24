import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const AUTH_PAGES = ["/login", "/signup"];
// Public pages reachable without a session (the service worker precaches /offline).
const PUBLIC_PAGES = [...AUTH_PAGES, "/offline"];

/**
 * Optimistic auth redirect. It only checks that a session cookie exists (no
 * database call), so it is not a security boundary: real checks happen in
 * requireUser() on the server.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(getSessionCookie(request));
  const isAuthPage = AUTH_PAGES.includes(pathname);

  if (!hasSession && !PUBLIC_PAGES.includes(pathname)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  // Guests have a session cookie too. Sending them away from /signup would
  // block the banner link. Real accounts are redirected in the pages themselves.
  return NextResponse.next();
}

export const config = {
  // Skip the auth API (sign-in callbacks), Next internals and static files.
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
