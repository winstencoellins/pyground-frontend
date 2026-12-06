import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { ThemeProvider } from "@/components/theme-provider";
import { ConfirmProvider } from "@/components/ui/confirm-dialog";
import { Toaster } from "@/components/ui/toaster";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/seo";
import "../globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
// Logo wordmark only.
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: "700" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : "id",
    namespace: "Metadata",
  });
  return {
    metadataBase: new URL(siteUrl),
    title: { default: t("title"), template: "%s · Pyground" },
    description: t("description"),
    // Canonical + hreflang are set per page (src/lib/seo.ts); the proxy also sends hreflang Link headers.
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale); // keeps these pages statically rendered
  const [common, { ErrorPage }] = await Promise.all([
    getTranslations({ locale, namespace: "Common" }),
    getMessages({ locale }),
  ]);

  return (
    // suppressHydrationWarning: next-themes sets the theme class on <html> before React hydrates.
    <html
      lang={locale}
      className={`${jakarta.variable} ${jetbrains.variable} ${grotesk.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {/* Client components get their strings as props, so only ErrorPage ships: error.tsx gets no props to carry them. */}
          <NextIntlClientProvider messages={{ ErrorPage }}>
            <ConfirmProvider labels={{ confirm: common("dialog.confirm"), cancel: common("dialog.cancel") }}>
              {children}
            </ConfirmProvider>
          </NextIntlClientProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
