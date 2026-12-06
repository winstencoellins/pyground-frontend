import { useTranslations } from "next-intl";
import { HeaderAuth, MenuAuth } from "@/components/header-auth";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { MobileMenu, MenuSettings } from "@/components/mobile-menu";
import { landingOnly } from "@/config/routes";
import { Link } from "@/i18n/navigation";
import { Container } from "./ui";

const anchors = [
  ["why", "#cara"],
  ["curriculum", "#kurikulum"],
  ["pricing", "#harga"],
  ["faq", "#faq"],
] as const;

export function SiteHeader() {
  const t = useTranslations("Header");
  const common = useTranslations("Common");
  const account = useTranslations("Account");
  const authLabels = {
    signIn: t("signIn"),
    start: t("start"),
    signOut: account("signOut"),
    signOutConfirm: common("signOutConfirm"),
    dashboard: account("dashboard"),
  };
  const locale = (
    <LocaleSwitcher
      label={common("language")}
      names={{ id: common("languageNames.id"), en: common("languageNames.en") }}
    />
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
      <header className="group sticky top-0 z-20 bg-background/85 backdrop-blur">
        <Container className="grid h-[72px] grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <Link href="/" className="flex w-fit items-center">
            <Logo className="h-8 w-auto" />
          </Link>
          <nav
            aria-label={t("navLabel")}
            className="hidden gap-7 text-[0.9rem] font-medium text-muted-foreground lg:flex"
          >
            {anchors.map(([key, href]) => (
              <a key={key} href={href} className="hover:text-foreground">
                {t(`nav.${key}`)}
              </a>
            ))}
          </nav>
          {/* Below lg the section links are hidden, so language, theme and the secondary account action move into
            the menu with them; the bar keeps the logo, the main action and the menu button. */}
          <div className="flex items-center justify-end gap-2">
            <div className="flex items-center gap-2 max-lg:hidden">
              {locale}
              {theme}
            </div>
            {!landingOnly && <HeaderAuth labels={authLabels} secondaryClassName="max-lg:hidden" />}
            <MobileMenu
              labels={{ open: common("menu.open"), close: common("menu.close"), title: common("menu.title") }}
              className="lg:hidden"
            >
              <nav aria-label={t("navLabel")} className="grid">
                {anchors.map(([key, href]) => (
                  <a
                    key={key}
                    href={href}
                    className="rounded-xl px-1 py-3 text-[1.05rem] font-semibold outline-none hover:text-primary-text focus-visible:ring-4 focus-visible:ring-ring/50"
                  >
                    {t(`nav.${key}`)}
                  </a>
                ))}
              </nav>
              {!landingOnly && <MenuAuth labels={authLabels} />}
              <MenuSettings
                items={[
                  { label: common("language"), control: locale },
                  { label: common("menu.theme"), control: theme },
                ]}
              />
            </MobileMenu>
          </div>
        </Container>
      </header>
    </>
  );
}
