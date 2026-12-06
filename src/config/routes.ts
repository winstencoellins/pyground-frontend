/**
 * Pages that need a signed-in user (paths without the locale prefix). Lessons are not here on purpose:
 * free lessons are public, and the API decides which lessons need a pass.
 */
export const PROTECTED_PREFIXES = [
  "/dashboard",
  "/billing",
  "/checkout",
  "/payment",
  "/account",
  "/admin",
  "/marketer",
] as const;

/** The marketer portal has its own sign-in page, which must stay reachable without a session. */
export const MARKETER_SIGN_IN = "/marketer/sign-in";
export const isMarketerPath = (path: string) => path === "/marketer" || path.startsWith("/marketer/");

export function isProtected(path: string): boolean {
  if (path === MARKETER_SIGN_IN) return false;
  return PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

/**
 * Landing-only mode (NEXT_PUBLIC_LANDING_ONLY=true), e.g. while a payment gateway reviews the business: the
 * landing page shows no sign-in, sign-up or buy buttons, and signed-out visitors get only the landing page.
 * The team still signs in by typing /sign-in; marketer sign-in and referral links keep working.
 */
export const landingOnly = process.env.NEXT_PUBLIC_LANDING_ONLY === "true";
const LANDING_ONLY_OPEN = [
  "",
  "/",
  "/sign-in",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  MARKETER_SIGN_IN,
];

export function isOpenWhenLandingOnly(path: string): boolean {
  return LANDING_ONLY_OPEN.includes(path) || path.startsWith("/r/");
}
