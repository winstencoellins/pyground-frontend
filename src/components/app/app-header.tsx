import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { HeaderAuth, MenuAuth } from "@/components/header-auth";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { MobileMenu, MenuSettings } from "@/components/mobile-menu";
import { Link } from "@/i18n/navigation";
import { AppNav, NavLinks } from "./app-nav";

// Links share the row's width (all four fit from 360px); narrower phones scroll it sideways.
const phoneNav =
  "-mx-4 overflow-x-auto px-4 text-[0.85rem] [scrollbar-width:none] [&>a]:flex-auto [&>a]:px-1.5 [&>a]:text-center";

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
  const authLabels = {
    signIn: header("signIn"),
    start: header("start"),
    signOut: account("signOut"),
    signOutConfirm: common("signOutConfirm"),
    dashboard: account("dashboard"),
    profile: t("nav.profile"),
  };
  // Reads the current path; on per-request pages (lessons) that resolves after the static shell.
  const locale = (
    <Suspense fallback={<div className="h-9 w-[76px] rounded-full border" />}>
      <LocaleSwitcher
        label={common("language")}
        names={{ id: common("languageNames.id"), en: common("languageNames.en") }}
      />
    </Suspense>
  );
  const theme = <ThemeToggle label={common("themeToggle")} />;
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
            <Link href="/dashboard" className="flex items-center">
              <Logo className="h-7 w-auto" />
            </Link>
            <Suspense fallback={<NavLinks label={t("navLabel")} items={items} className="hidden lg:flex" />}>
              <AppNav label={t("navLabel")} items={items} className="hidden lg:flex" />
            </Suspense>
          </div>
          {/* Phones: language, theme and the secondary account action move into the menu; the bar keeps the
            logo, the profile (or "Start free") and the menu button. */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 max-lg:hidden">
              {locale}
              {theme}
            </div>
            <HeaderAuth labels={authLabels} inApp secondaryClassName="max-lg:hidden" />
            <MobileMenu
              labels={{ open: common("menu.open"), close: common("menu.close"), title: common("menu.title") }}
              className="lg:hidden"
            >
              <MenuAuth labels={authLabels} />
              <MenuSettings
                items={[
                  { label: common("language"), control: locale },
                  { label: common("menu.theme"), control: theme },
                ]}
              />
            </MobileMenu>
          </div>
        </div>
      </header>
      {/* Phones: the nav gets its own row so the top bar never overflows. It sits outside the sticky header, so
        only the 64px top bar stays on screen while reading. */}
      <div className="border-b px-4 py-1.5 lg:hidden">
        {/* Scrolls sideways when the links don't fit (narrow phones, longer translations). */}
        <Suspense fallback={<NavLinks label={t("navLabel")} items={items} className={phoneNav} />}>
          <AppNav label={t("navLabel")} items={items} className={phoneNav} />
        </Suspense>
      </div>
    </>
  );
}
