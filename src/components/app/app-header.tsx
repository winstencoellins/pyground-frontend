import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { HeaderAuth } from "@/components/header-auth";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { brand } from "@/config/brand";
import { Link } from "@/i18n/navigation";
import { AppNav, NavLinks } from "./app-nav";

const phoneNav = "-mx-4 overflow-x-auto px-4 [scrollbar-width:none]";

export function AppHeader() {
  const t = useTranslations("App");
  const header = useTranslations("Header");
  const common = useTranslations("Common");
  const account = useTranslations("Account");
  // auth: hidden from signed-out visitors (the public lesson pages share this header).
  const items = [
    { href: "/dashboard", label: t("nav.dashboard"), auth: true },
    { href: "/lessons", label: t("nav.curriculum") },
    { href: "/roadmap", label: t("nav.roadmap") },
    { href: "/billing", label: t("nav.billing"), auth: true },
  ];
  return (
    <>
      <a
        href="#main"
        className="sr-only z-30 rounded-full bg-foreground text-[0.9rem] font-semibold text-background focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
      >
        {common("skipToContent")}
      </a>
      <header className="group sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2.5 text-[1.05rem] font-semibold tracking-tight">
              <span className="grid size-8 place-items-center rounded-full bg-foreground font-mono text-[0.72rem] font-semibold text-background">
                py
              </span>
              <span className="sr-only sm:not-sr-only">{brand.name}</span>
            </Link>
            <Suspense fallback={<NavLinks label={t("navLabel")} items={items} className="hidden md:flex" />}>
              <AppNav label={t("navLabel")} items={items} className="hidden md:flex" />
            </Suspense>
          </div>
          <div className="flex items-center gap-2">
            {/* Reads the current path; on per-request pages (lessons) that resolves after the static shell. */}
            <Suspense fallback={<div className="h-9 w-[76px] rounded-full border" />}>
              <LocaleSwitcher
                label={common("language")}
                names={{ id: common("languageNames.id"), en: common("languageNames.en") }}
              />
            </Suspense>
            {/* Phones, signed out: make room for "Masuk". */}
            <div className="max-sm:group-has-data-signed-out:hidden">
              <ThemeToggle label={common("themeToggle")} />
            </div>
            <HeaderAuth
              labels={{
                signIn: header("signIn"),
                start: header("start"),
                signOut: account("signOut"),
                dashboard: account("dashboard"),
                profile: t("nav.profile"),
              }}
              inApp
            />
          </div>
        </div>
      </header>
      {/* Phones: the nav gets its own row so the top bar never overflows. It sits outside the sticky header, so
        only the 64px top bar stays on screen while reading. */}
      <div className="border-b px-4 py-1.5 md:hidden">
        {/* Scrolls sideways when the links don't fit (narrow phones, longer translations). */}
        <Suspense fallback={<NavLinks label={t("navLabel")} items={items} className={phoneNav} />}>
          <AppNav label={t("navLabel")} items={items} className={phoneNav} />
        </Suspense>
      </div>
    </>
  );
}
