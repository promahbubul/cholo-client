import { NextResponse, type NextRequest } from "next/server";

// Layer 1 of protecting private pages. Runs on the server BEFORE the page renders.
// (Next.js 16 renamed "middleware" to "proxy".)
//
// It only checks that a token cookie EXISTS. It cannot know if the token is valid or
// which role the user has: that is checked by the Express API (verifyToken / verifyRole)
// and shown by <RequireAuth>. This quick check stops logged-out visitors from even
// seeing a flash of the dashboard, and works on a full page reload.
export function proxy(request: NextRequest) {
  if (request.cookies.has("token")) return NextResponse.next();

  // Remember the page they wanted, so login can send them back
  const { pathname, search } = request.nextUrl;
  const login = new URL("/login", request.url);
  login.searchParams.set("redirect", pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
