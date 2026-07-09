import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@insforge/sdk/ssr/middleware';

// Routes that require a signed-in user. Everything else is public.
const PROTECTED_ROUTES = ['/dashboard', '/profile', '/find-jobs'];

export async function proxy(request: NextRequest) {
  // Initial "pass-through" response. updateSession reads the incoming cookies
  // and, when the short-lived access token is missing or expiring, uses the
  // refresh token to mint a new one — writing the fresh tokens onto BOTH
  // request.cookies (for this render) and response.cookies (Set-Cookie for the
  // browser).
  const response = NextResponse.next({ request });

  const { accessToken } = await updateSession({
    // Next's RequestCookies/ResponseCookies satisfy the SDK's CookieStore shape
    // at runtime; the set() overloads differ only structurally, hence the cast.
    requestCookies: request.cookies as never,
    responseCookies: response.cookies as never,
  });

  const path = request.nextUrl.pathname;
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    path.startsWith(route),
  );

  // Guard on the token updateSession actually resolved (freshly refreshed or
  // still-valid), NOT the stale incoming cookie — otherwise a session that was
  // just refreshed from a valid refresh token gets wrongly bounced to /login.
  if (isProtectedRoute && !accessToken) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Re-issue the pass-through response AFTER the refresh so the updated
  // request.cookies are forwarded to Server Components in THIS request (the
  // first response was snapshotted before the refresh, so it carries the stale
  // cookies). Then copy over the Set-Cookie headers updateSession queued so the
  // browser still receives the refreshed tokens.
  const forwarded = NextResponse.next({ request });
  response.cookies.getAll().forEach((cookie) => forwarded.cookies.set(cookie));
  return forwarded;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - static image assets
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
