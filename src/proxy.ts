import { getSessionCookie } from "better-auth/cookies";
import { type NextRequest, NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { isMarketerPath, isOpenWhenLandingOnly, isProtected, landingOnly, MARKETER_SIGN_IN } from "./config/routes";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);
const localized = new RegExp(`^/(${routing.locales.join("|")})(/.*)?$`);

/**
 * 1. Protected pages without a session cookie go to sign-in (?next= brings them back). This is only a fast,
 *    optimistic check: the (app) and marketer layouts ask the API whether the session is real.
 * 0. Landing-only mode: signed-out visitors get the landing page (and team sign-in) only.
 * 2. Everything else: locale prefix (cookie > Accept-Language > id) and hreflang Link headers.
 */
export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const match = pathname.match(localized);
  const path = match?.[2] ?? "";
  if (match && landingOnly && !isOpenWhenLandingOnly(path) && !getSessionCookie(request)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${match[1]}`;
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (match && isProtected(path) && !getSessionCookie(request)) {
    const url = request.nextUrl.clone();
    // Marketers have their own sign-in page, which always lands on the portal.
    const marketer = isMarketerPath(path);
    url.pathname = `/${match[1]}${marketer ? MARKETER_SIGN_IN : "/sign-in"}`;
    url.search = marketer ? "" : `?next=${encodeURIComponent(path + search)}`;
    return NextResponse.redirect(url);
  }
  return intl(request);
}

export const config = {
  // Everything except API calls, Next internals and files with an extension (icon.svg, robots.txt...).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
