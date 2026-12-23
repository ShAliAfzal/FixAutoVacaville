import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  CLIENT_REVIEW_COOKIE,
  CLIENT_REVIEW_COOKIE_MAX_AGE,
  clientReviewAccessKey,
  clientReviewCookieSecure,
  isClientReviewPath,
  keysMatch,
} from "@/lib/clientReviewAccess";

function withPrivateHeaders(response: NextResponse) {
  response.headers.set(
    "X-Robots-Tag",
    "noindex, nofollow, noarchive, nosnippet, noimageindex",
  );
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

function denyClientReview(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return withPrivateHeaders(
      NextResponse.json({ ok: false, error: "Not found." }, { status: 404 }),
    );
  }
  return withPrivateHeaders(new NextResponse("Not found", { status: 404 }));
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  if (isClientReviewPath(pathname)) {
    const expected = clientReviewAccessKey();
    const queryKey = request.nextUrl.searchParams.get("key") || "";
    const cookieKey = request.cookies.get(CLIENT_REVIEW_COOKIE)?.value || "";
    const adminCookie = request.cookies.get("fav_admin_session")?.value || "";

    if (expected && keysMatch(queryKey, expected)) {
      const cleanUrl = request.nextUrl.clone();
      cleanUrl.searchParams.delete("key");
      const response = NextResponse.redirect(cleanUrl);
      response.cookies.set(CLIENT_REVIEW_COOKIE, expected, {
        httpOnly: true,
        secure: clientReviewCookieSecure(),
        sameSite: "lax",
        path: "/",
        maxAge: CLIENT_REVIEW_COOKIE_MAX_AGE,
      });
      return withPrivateHeaders(response);
    }

    if ((expected && keysMatch(cookieKey, expected)) || adminCookie) {
      return withPrivateHeaders(
        NextResponse.next({
          request: { headers: requestHeaders },
        }),
      );
    }

    return denyClientReview(request);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/admin/:path*", "/client-review", "/client-review/:path*", "/api/client-review"],
};
