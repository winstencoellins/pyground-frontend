import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { AppNav, NavLinks } from "@/components/app/app-nav";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { brand } from "@/config/brand";
import { Link } from "@/i18n/navigation";
import { getMarketer } from "@/lib/marketer";
import { SignOutButton } from "./sign-out-button";

const phoneNav = "-mx-4 overflow-x-auto px-4 [scrollbar-width:none]";

/** The portal's own header: no student nav, no lesson links. */
export function PortalHeader() {
  const t = useTranslations("Marketer");
  const common = useTranslations("Common");
  const items = [
    { href: "/marketer", label: t("nav.overview"), exact: true },
    { href: "/marketer/buyers", label: t("nav.buyers") },
    { href: "/marketer/payouts", label: t("nav.payouts") },
    { href: "/marketer/kit", label: t("nav.kit") },
  ];
  return (
    <>
      <a
        href="#main"
        className="sr-only z-30 rounded-full bg-foreground text-[0.9rem] font-semibold text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
      >
        {common("skipToContent")}
      </a>
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/marketer" className="flex items-center gap-2.5 text-[1.05rem] font-semibold tracking-tight">
              <span className="grid size-8 place-items-center rounded-full bg-foreground font-mono text-[0.72rem] font-semibold text-background">
                py
              </span>
              <span className="sr-only sm:not-sr-only">{brand.name}</span>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[0.78rem] font-semibold text-primary-text">
                {t("brand")}
              </span>
            </Link>
            <Suspense fallback={<NavLinks label={t("navLabel")} items={items} className="hidden md:flex" />}>
              <IfMarketer>
                <Suspense fallback={<NavLinks label={t("navLabel")} items={items} className="hidden md:flex" />}>
                  <AppNav label={t("navLabel")} items={items} className="hidden md:flex" />
                </Suspense>
              </IfMarketer>
            </Suspense>
          </div>
          <div className="flex items-center gap-2">
            <Suspense fallback={<div className="h-9 w-[76px] rounded-full border" />}>
              <LocaleSwitcher
                label={common("language")}
                names={{ id: common("languageNames.id"), en: common("languageNames.en") }}
              />
            </Suspense>
            <ThemeToggle label={common("themeToggle")} />
            <Suspense fallback={<div aria-hidden className="h-10 w-10 sm:w-[9.5rem]" />}>
              <Account signOut={t("signOut")} />
            </Suspense>
          </div>
        </div>
      </header>
      <div className="border-b px-4 py-1.5 md:hidden">
        <Suspense fallback={<NavLinks label={t("navLabel")} items={items} className={phoneNav} />}>
          <IfMarketer>
            <Suspense fallback={<NavLinks label={t("navLabel")} items={items} className={phoneNav} />}>
              <AppNav label={t("navLabel")} items={items} className={phoneNav} />
            </Suspense>
          </IfMarketer>
        </Suspense>
      </div>
    </>
  );
}

/** The portal nav is for marketers only: a student who lands here sees just the "not a partner" page. */
async function IfMarketer({ children }: { children: React.ReactNode }) {
  return (await getMarketer()).data ? children : null;
}

/** Who is signed in, and the way out. Nothing without a session (the page redirects to sign-in). */
async function Account({ signOut }: { signOut: string }) {
  const { data, status } = await getMarketer();
  if (status === 401) return null;
  return (
    <div className="flex items-center gap-2">
      {data && (
        <span className="hidden max-w-[12rem] truncate text-[0.88rem] font-semibold lg:inline" title={data.name}>
          {data.name}
        </span>
      )}
      <SignOutButton label={signOut} />
    </div>
  );
}
